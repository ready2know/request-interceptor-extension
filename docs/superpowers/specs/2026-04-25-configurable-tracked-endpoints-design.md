# Configurable Tracked Endpoints

**Date:** 2026-04-25
**Status:** Approved

## Problem

The list of API endpoints whose responses are forwarded to the parsing server is hardcoded in `src/lib/util/globals.ts` (`TRACKING_API`). Adding or removing a route requires a code change and extension rebuild. Users cannot configure this at runtime.

## Goal

Allow users to manage the list of tracked endpoints from the Options page (Settings tab) without touching code.

## Design

### Storage

New storage key: `allowedEndpoints: string[]`

Two new functions added to `src/lib/util/storage.ts`:

- `getAllowedEndpoints(): Promise<string[]>` — reads `allowedEndpoints` from storage. If the key is absent (first run), writes `TRACKING_API` from `globals.ts` as the default and returns it.
- `setAllowedEndpoints(list: string[]): Promise<void>` — writes the array to storage.

`TRACKING_API` remains in `globals.ts` as the seed value only. It is no longer used for runtime filtering.

### Matching Logic

`src/background/messages/forwardRequest.ts` replaces:

```ts
TRACKING_API.some((url) => body.data.url.includes(url))
```

with:

```ts
const allowed = await getAllowedEndpoints();
const { origin, pathname } = new URL(body.data.url);
allowed.some((endpoint) => `${origin}${pathname}` === endpoint)
```

- Configured endpoints are stored as full URLs without query params (e.g., `https://csfloat.com/api/v1/listings`).
- Matching strips query params and hash from the intercepted URL and compares `origin + pathname` exactly.
- Intercepted URLs that fail `new URL()` parsing are treated as non-matching and skipped.
- If the list is empty, all requests are skipped — no implicit fallback to the hardcoded list.

### UI — SettingsPanel

A new **"Tracked Endpoints"** section is added below the API Key block in `src/components/SettingsPanel.tsx`.

**List area:**
- Scrollable list of current endpoints.
- Each row: URL in `font-mono` + a small "×" delete button on the right.
- Style matches existing inputs: `bg-gray-800`, `border-gray-600`, rounded.

**Add area (below list):**
- `<input type="url">` + **"Add"** button.
- Pressing Enter also triggers add.
- Input clears after a successful add.
- Add button disabled if input is empty or not a valid URL (`new URL()` check).
- Query params and hash are stripped automatically before saving — stored value is always a clean `origin + pathname`.

**Save behavior:**
- Each add/delete calls `setAllowedEndpoints()` immediately — no separate Save button, no draft state.

## Files Changed

| File | Change |
|---|---|
| `src/lib/util/storage.ts` | Add `getAllowedEndpoints`, `setAllowedEndpoints` |
| `src/background/messages/forwardRequest.ts` | Replace `TRACKING_API` check with `getAllowedEndpoints()` |
| `src/components/SettingsPanel.tsx` | Add Tracked Endpoints section |

`src/lib/util/globals.ts` — no change (TRACKING_API kept as seed constant).
