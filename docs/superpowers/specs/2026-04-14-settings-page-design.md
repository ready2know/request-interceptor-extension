# Settings Page & Request Log — Design Spec

**Date:** 2026-04-14
**Status:** Approved

## Overview

Add an options page to the CS2 Market Tracker extension that lets users configure the remote parsing server URL and API key, and view a persistent log of all intercepted requests that were forwarded (or skipped/failed).

---

## Goals

- Replace the hardcoded `PLASMO_PUBLIC_PARSING_SERVER` env var with a user-configurable host URL stored in extension storage.
- Add an optional API key sent as `Authorization: Bearer <key>` on every forwarded request.
- Log every forward attempt (success, skip, error) persistently, capped at 1000 entries, with a flush button.

---

## Non-Goals

- Per-site host configuration (one global server URL only).
- Log search or filtering.
- Popup UI — this feature lives entirely in the options page.

---

## Architecture

### New files

| File | Purpose |
|---|---|
| `src/options.tsx` | Root options page component; two-tab layout (Settings / Log) |
| `src/lib/util/storage.ts` | Typed `@plasmohq/storage` wrappers for `host`, `apiKey`, `requestLog` |

### Modified files

| File | Change |
|---|---|
| `src/background/messages/forwardRequest.ts` | Read host + API key from storage; append `LogEntry` after each attempt |
| `.gitignore` | Add `.superpowers/` |

---

## Storage Schema

Backed by `@plasmohq/storage` (Chrome `storage.local`).

| Key | Type | Default |
|---|---|---|
| `host` | `string` | `""` |
| `apiKey` | `string` | `""` |
| `requestLog` | `LogEntry[]` | `[]` |

```ts
type LogEntry = {
  id: string          // crypto.randomUUID()
  timestamp: number   // Date.now()
  url: string         // intercepted request URL
  status: number      // HTTP status code of the intercepted response
  forwarded: boolean  // whether a forward to the parsing server was attempted and succeeded
  skipped: boolean    // true when URL not in TRACKING_API, or host not configured
  forwardError?: string // error message if forwarding failed
  data?: unknown      // full response body forwarded to the server
}
```

**Retention:** Before writing, prepend the new entry and slice to `[0, 1000]` (newest-first).

---

## `forwardRequest.ts` Changes

Current behaviour reads `process.env.PLASMO_PUBLIC_PARSING_SERVER` for the host. New behaviour:

1. Read `host` and `apiKey` from storage.
2. If the intercepted URL does not match `TRACKING_API` → set `skipped: true`, write log entry, return early (no forward).
3. If `host` is empty → set `skipped: true` with `forwardError: "No host configured"`, write log entry, return early.
4. Build request: `POST ${host}/api/intercepted-request` with `Content-Type: application/json`.
5. If `apiKey` is non-empty → add `Authorization: Bearer ${apiKey}` header.
6. On HTTP success → `forwarded: true`.
7. On HTTP error or network exception → `forwarded: false`, `forwardError: <message>`.
8. Always write the `LogEntry` regardless of outcome.

---

## Options Page — Settings Tab

- **Parsing Server URL** field: text input, `type="url"`, placeholder `https://my-server.example.com`. Save button stores to `host`.
- **API Key** field: text input masked by default (`type="password"`), with show/hide toggle. Save button stores to `apiKey`. Labelled as optional.
- **Connection status indicator:** small dot + label showing last forward result ("Connected · last forward 2s ago"). Reads from the most recent `requestLog` entry.
- **Test connection button:** POSTs `{"test":true}` to `${host}/api/intercepted-request` (with auth header if set) and displays the response status inline. No log entry is written for test requests.

---

## Options Page — Log Tab

- **Entry count badge** on the tab label (e.g. `Request Log 247`).
- **Flush button** (top-right, destructive styling): clears `requestLog` to `[]`. No confirmation dialog — the button label "Flush all logs" is considered sufficient.
- **Log list** (newest-first):
  - Each row: HTTP status (colour-coded) | URL | badge (`forwarded` / `skipped` / `error`) | timestamp
  - Click to expand: shows full response data as formatted JSON
  - Colour scheme: green = forwarded, muted grey = skipped, red = error
- **Live updates:** use `useStorage` hook so new entries appear without a page refresh.

---

## UI Stack

Reuse existing dependencies — no new packages needed:

- `@radix-ui/react-tabs` — tab navigation
- `@radix-ui/react-label` — form labels
- Tailwind CSS — layout and colour utilities
- `@plasmohq/storage` — `useStorage` hook for reactive reads

---

## Data Flow Diagram

```
Page (XHR/fetch intercepted)
  → SEND_TO_BACKGROUND CustomEvent
  → eventHandler.ts (content script)
  → @plasmohq/messaging → forwardRequest.ts (background)
      ├── read host, apiKey from storage
      ├── filter by TRACKING_API
      ├── POST to ${host}/api/intercepted-request
      │     └── Authorization: Bearer ${apiKey}  (if set)
      └── write LogEntry to requestLog (prepend, cap 1000)

Options page (options.tsx)
  → useStorage("host") / useStorage("apiKey")  → Settings tab form
  → useStorage("requestLog")                   → Log tab list
```

---

## Error Handling

| Scenario | Behaviour |
|---|---|
| `host` not configured | Entry logged as `skipped`, `forwardError: "No host configured"` |
| Network error on forward | Entry logged as `forwarded: false`, error message stored |
| Non-2xx response from server | Entry logged as `forwarded: false`, `forwardError: "HTTP ${status}"` |
| Test connection — no host set | Button disabled, tooltip "Configure a server URL first" |
| Storage write fails | Silent — log entry dropped, forward result unaffected |
