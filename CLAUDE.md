# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev                    # Start dev server (Chrome MV3)
pnpm dev:firefox            # Start dev server (Firefox MV3)
pnpm build                  # Production build (Chrome MV3)
pnpm build:firefox          # Production build (Firefox MV3)
pnpm package                # Zip the extension for store submission
pnpm lint                   # Biome lint check on src/
pnpm format                 # Biome format + fix on src/
```

Load the unpacked extension from `build/chrome-mv3-dev` in Chrome during development.

## Environment Variables

- `PLASMO_PUBLIC_PARSING_SERVER` — URL of the server that receives intercepted request data (e.g. `http://localhost:3000`)

## Architecture

This is a **Plasmo**-based Chrome/Firefox MV3 extension that intercepts network requests on CS2 trading marketplaces and forwards matching responses to an external parsing server.

### Request interception flow

```
Page context (XHR/fetch patched)
  → dispatches SEND_TO_BACKGROUND CustomEvent
  → content script eventHandler.ts listens
  → sends via @plasmohq/messaging to background
  → background/messages/forwardRequest.ts filters by TRACKING_API
  → POSTs to PLASMO_PUBLIC_PARSING_SERVER/api/intercepted-request
```

### Two injection mechanisms

1. **Content script** (`src/contents/default.ts`) — runs at `document_end` on a fixed subset of domains (CSFloat, CS.Money, Buff163, Aim.Market). Calls `activateHandler()` to wire up the `SEND_TO_BACKGROUND` event listener.

2. **Scripting injection** (`src/background/index.ts` + `src/lib/handlers/injectionHandler.ts`) — the background service worker listens for `chrome.tabs.onUpdated`, then uses `chrome.scripting.executeScript` with `world: 'MAIN'` to inject `addScript()` into all `INJECTION_DOMAINS`. This runs the XHR/fetch patching in the page's own JavaScript context so it can intercept before the page's own scripts run.

Both mechanisms are needed: the MAIN world injection patches `window.fetch` / `XMLHttpRequest`, while the content script bridges those patched events back to the background via messaging.

### Key files

| File | Role |
|---|---|
| `src/lib/util/globals.ts` | Central config — `INJECTION_DOMAINS`, `TRACKING_API`, event/message name constants |
| `src/lib/util/requestInterceptor.ts` | `addScript()` — patches XHR and fetch in page context, dispatches custom events |
| `src/lib/handlers/injectionHandler.ts` | Calls `chrome.scripting.executeScript` to inject `addScript` into MAIN world |
| `src/lib/handlers/eventHandler.ts` | Content-script side — listens for custom events and forwards to background |
| `src/background/messages/forwardRequest.ts` | Plasmo message handler — validates URL against `TRACKING_API`, POSTs to parsing server |
| `src/background/index.ts` | Service worker — tab lifecycle management, triggers injection with per-site delays |

### Adding a new marketplace

1. Add the domain to `INJECTION_DOMAINS` in `src/lib/util/globals.ts`
2. Add the specific API path to `TRACKING_API` in the same file
3. Add the domain to `host_permissions` in `package.json` → `manifest`
4. If the site needs a load delay before injection, add a `case` in `src/background/index.ts`
5. If the content script approach is needed (not just scripting injection), add the domain to `config.matches` in `src/contents/default.ts`

### Path aliases

Both `@/*` and `~*` resolve to `./src/*` (configured in `tsconfig.json`). The codebase uses `@/` for imports within `src/` and `~` for Plasmo-specific module imports.

### Tooling

- **Biome** (`@biomejs/biome`) is the linter and formatter — not ESLint/Prettier. Use `pnpm lint` and `pnpm format`.
- **lefthook** runs git hooks (installed via `preinstall` script).
- **Plasmo** handles bundling, manifest generation, and HMR — no custom webpack/vite config needed.