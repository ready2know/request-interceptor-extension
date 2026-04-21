# Popup Configuration — Design Spec

## Overview

Add a browser extension popup (`src/popup.tsx`) that mirrors the options page functionality — Settings and Logs tabs — in a compact, always-accessible form. Settings auto-save on blur; no explicit save button.

## Architecture

**Approach:** Extract shared panel components from `options.tsx` into standalone files, imported by both `popup.tsx` and `options.tsx`. No logic duplication.

### New files

| File | Purpose |
|---|---|
| `src/popup.tsx` | Popup root — tab shell, 420px wide × 640px tall |
| `src/popup.css` | Tailwind base import (mirrors `options.css`) |
| `src/components/SettingsPanel.tsx` | Server URL + API key inputs, connection status strip, Test button |
| `src/components/LogPanel.tsx` | Log entry list, expandable detail, Flush All button |

### Modified files

| File | Change |
|---|---|
| `src/options.tsx` | Replace inline Settings/Log UI with `<SettingsPanel>` and `<LogPanel>` |

## Component Design

### `SettingsPanel`

Props: `autoSave?: boolean` (default `false` — options page keeps explicit save; popup passes `true`)

Behaviour:
- Renders Server URL input and API Key input (password, with show/hide toggle)
- When `autoSave=true`: saves to storage on `onBlur` of each field; shows a brief "Saved" confirmation inline
- When `autoSave=false`: renders Save button per field (existing options page behaviour)
- Connection status strip: coloured dot, "Last forward" timestamp, Test Connection button
- Test Connection hits `{host}/api/intercepted-request` with a HEAD-equivalent probe using current draft values

### `LogPanel`

Props: none (reads directly from `useStorage` hook)

Behaviour:
- Lists `LogEntry[]` from storage, newest first
- Each row: badge (FWD / SKIP / ERR), truncated URL, HTTP status, time
- Click row → toggle expanded detail (response JSON or error message)
- Flush All button clears storage log; confirms inline (button label becomes "Flushed ✓" briefly)

## Popup Shell (`popup.tsx`)

- Fixed size: `width: 420px`, `height: 640px` via inline style on root div
- Two tabs using `@radix-ui/react-tabs` (same dependency already in use)
- Tab labels: "Settings" and "Logs" with entry count badge
- Header strip: extension logo + name + live connection status dot
- Passes `autoSave={true}` to `<SettingsPanel>`

## Storage

No changes to `src/lib/util/storage.ts`. Both popup and options page read/write the same `chrome.storage.sync` keys (`host`, `apiKey`, `requestLog`). Changes in either surface reflect immediately in the other via the `useStorage` reactive hook.

## Styling

- Same Tailwind dark theme as options page
- Popup root sets `min-width: 420px; height: 640px; overflow: hidden`
- Log list uses `overflow-y: auto` within a fixed-height container so it scrolls without growing the popup

## Out of Scope

- No changes to `INJECTION_DOMAINS`, `TRACKING_API`, or request forwarding logic
- No new storage keys
- Options page keeps its existing Save-button flow (no auto-save there)
