# Settings Page & Request Log Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Plasmo options page with a Settings tab (configurable host URL + API key) and a Log tab (persistent, expandable request history capped at 1000 entries).

**Architecture:** A new `src/lib/util/storage.ts` module owns all typed reads/writes to `@plasmohq/storage`. The background message handler `forwardRequest.ts` is refactored to read host/apiKey from storage and write a `LogEntry` after every attempt. The options page `src/options.tsx` is a React component using Radix Tabs and `useStorage` hooks for live reactivity.

**Tech Stack:** Plasmo (options page auto-registered), `@plasmohq/storage` + `useStorage` hook, `@radix-ui/react-tabs`, Tailwind CSS, TypeScript.

---

### Task 1: Storage module + .gitignore

**Files:**
- Create: `src/lib/util/storage.ts`
- Modify: `.gitignore`

- [ ] **Step 1: Add `.superpowers/` to `.gitignore`**

Open `.gitignore` and append one line:

```
.superpowers/
```

- [ ] **Step 2: Create `src/lib/util/storage.ts`**

```ts
import { Storage } from "@plasmohq/storage"

export type LogEntry = {
  id: string
  timestamp: number
  url: string
  status: number
  forwarded: boolean
  skipped: boolean
  forwardError?: string
  data?: unknown
}

const storage = new Storage()

export async function getHost(): Promise<string> {
  return (await storage.get<string>("host")) ?? ""
}

export async function getApiKey(): Promise<string> {
  return (await storage.get<string>("apiKey")) ?? ""
}

export async function appendLogEntry(entry: LogEntry): Promise<void> {
  const current = (await storage.get<LogEntry[]>("requestLog")) ?? []
  await storage.set("requestLog", [entry, ...current].slice(0, 1000))
}

export async function clearRequestLog(): Promise<void> {
  await storage.set("requestLog", [])
}
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
pnpm build
```

Expected: build completes with no TypeScript errors. (`storage.ts` has no imports that could fail — just verify no red output.)

- [ ] **Step 4: Commit**

```bash
git add src/lib/util/storage.ts .gitignore
git commit -m "feat: add storage module and LogEntry type"
```

---

### Task 2: Rewrite `forwardRequest.ts` to use storage + write log entries

**Files:**
- Modify: `src/background/messages/forwardRequest.ts`

- [ ] **Step 1: Replace the entire file content**

```ts
import { logger } from "@/lib/util/logger"
import { TRACKING_API } from "@/lib/util/globals"
import { getHost, getApiKey, appendLogEntry } from "@/lib/util/storage"
import type { LogEntry } from "@/lib/util/storage"
import type { PlasmoMessaging } from "@plasmohq/messaging"

export type ForwardRequestBody = {
  type: string
  data: {
    status: number
    url: string
    data: unknown
  }
}

export type ForwardRequestResponse = {
  success: boolean
  error?: string
}

const handler: PlasmoMessaging.MessageHandler<
  ForwardRequestBody,
  ForwardRequestResponse
> = async (req, res) => {
  logger.debug(`Background received request to forward: ${JSON.stringify(req.body)}`)

  const body = req.body

  if (!body) {
    res.send({ success: false, error: "No request body provided" })
    return
  }

  const baseEntry: Omit<LogEntry, "forwarded" | "skipped"> = {
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    url: body.data.url,
    status: body.data.status,
    data: body.data.data
  }

  if (!TRACKING_API.some((url) => body.data.url.includes(url))) {
    await appendLogEntry({
      ...baseEntry,
      forwarded: false,
      skipped: true,
      forwardError: "URL not in TRACKING_API"
    }).catch(() => {})
    res.send({ success: false, error: "Not an allowed URL" })
    return
  }

  const host = await getHost()

  if (!host) {
    await appendLogEntry({
      ...baseEntry,
      forwarded: false,
      skipped: true,
      forwardError: "No host configured"
    }).catch(() => {})
    res.send({ success: false, error: "No host configured" })
    return
  }

  const apiKey = await getApiKey()
  const headers: Record<string, string> = { "Content-Type": "application/json" }
  if (apiKey) {
    headers["Authorization"] = `Bearer ${apiKey}`
  }

  try {
    logger.info(`Forwarding request to ${host}`)
    const response = await fetch(`${host}/api/intercepted-request`, {
      method: "POST",
      headers,
      body: JSON.stringify(body.data)
    })

    if (response.ok) {
      logger.debug("Successfully forwarded request")
      await appendLogEntry({ ...baseEntry, forwarded: true, skipped: false }).catch(() => {})
      res.send({ success: true })
    } else {
      const errorMsg = `HTTP ${response.status}: ${response.statusText}`
      logger.error(`Failed to forward: ${errorMsg}`)
      await appendLogEntry({
        ...baseEntry,
        forwarded: false,
        skipped: false,
        forwardError: errorMsg
      }).catch(() => {})
      res.send({ success: false, error: errorMsg })
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Unknown error"
    logger.error(`Error forwarding: ${errorMsg}`)
    await appendLogEntry({
      ...baseEntry,
      forwarded: false,
      skipped: false,
      forwardError: errorMsg
    }).catch(() => {})
    res.send({ success: false, error: errorMsg })
  }
}

export default handler
```

- [ ] **Step 2: Build to verify**

```bash
pnpm build
```

Expected: clean build, no errors.

- [ ] **Step 3: Manual smoke test**

1. Run `pnpm dev`
2. Load `build/chrome-mv3-dev` as an unpacked extension in Chrome
3. Navigate to a site in `INJECTION_DOMAINS` (e.g. `csfloat.com`)
4. Open the background service worker DevTools (Extensions → CS2 Market Tracker → inspect service worker)
5. Confirm log lines like `[Interceptor] Forwarding request to ...` or `[Interceptor] No host configured` appear — no uncaught exceptions

- [ ] **Step 4: Commit**

```bash
git add src/background/messages/forwardRequest.ts
git commit -m "feat: read host/apiKey from storage, write log entry on every forward attempt"
```

---

### Task 3: Create options page (Settings tab + Log tab)

**Files:**
- Create: `src/options.tsx`

Plasmo requires a default export to register an options page, so the full file is written in one step.

- [ ] **Step 1: Create `src/options.tsx`**

```tsx
import { useEffect, useState } from "react"
import { useStorage } from "@plasmohq/storage/hook"
import * as Tabs from "@radix-ui/react-tabs"
import { clearRequestLog } from "@/lib/util/storage"
import type { LogEntry } from "@/lib/util/storage"

// ─── Settings Tab ──────────────────────────────────────────────────────────

function SettingsTab() {
  const [storedHost, setStoredHost] = useStorage<string>("host", "")
  const [storedApiKey, setStoredApiKey] = useStorage<string>("apiKey", "")
  const [hostDraft, setHostDraft] = useState("")
  const [apiKeyDraft, setApiKeyDraft] = useState("")
  const [showApiKey, setShowApiKey] = useState(false)
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null)
  const [requestLog] = useStorage<LogEntry[]>("requestLog", [])

  useEffect(() => { setHostDraft(storedHost ?? "") }, [storedHost])
  useEffect(() => { setApiKeyDraft(storedApiKey ?? "") }, [storedApiKey])

  const lastForwarded = (requestLog ?? []).find((e) => !e.skipped)
  const isConnected = lastForwarded?.forwarded === true

  async function handleTestConnection() {
    setTestResult(null)
    const headers: Record<string, string> = { "Content-Type": "application/json" }
    if (storedApiKey) headers["Authorization"] = `Bearer ${storedApiKey}`
    try {
      const response = await fetch(`${storedHost}/api/intercepted-request`, {
        method: "POST",
        headers,
        body: JSON.stringify({ test: true })
      })
      setTestResult({ ok: response.ok, message: `HTTP ${response.status} ${response.statusText}` })
    } catch (e) {
      setTestResult({ ok: false, message: e instanceof Error ? e.message : "Network error" })
    }
  }

  return (
    <div className="p-7 max-w-lg">
      {/* Parsing Server URL */}
      <div className="mb-6">
        <label className="block text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
          Parsing Server URL
        </label>
        <div className="flex gap-2">
          <input
            type="url"
            className="flex-1 rounded border border-gray-600 bg-gray-800 px-3 py-2 text-sm font-mono text-gray-200 placeholder-gray-600 focus:outline-none focus:border-purple-500"
            value={hostDraft}
            onChange={(e) => setHostDraft(e.target.value)}
            placeholder="https://my-server.example.com"
          />
          <button
            className="rounded bg-purple-500 px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-purple-400"
            onClick={() => setStoredHost(hostDraft)}
          >
            Save
          </button>
        </div>
        <p className="mt-1.5 text-xs text-gray-500">
          Matching requests are POSTed to{" "}
          <code className="text-blue-400">/api/intercepted-request</code>
        </p>
      </div>

      {/* API Key */}
      <div className="mb-7">
        <label className="block text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
          API Key{" "}
          <span className="normal-case font-normal tracking-normal text-gray-500">
            (optional)
          </span>
        </label>
        <div className="flex gap-2">
          <input
            type={showApiKey ? "text" : "password"}
            className="flex-1 rounded border border-gray-600 bg-gray-800 px-3 py-2 text-sm font-mono text-gray-200 placeholder-gray-600 focus:outline-none focus:border-purple-500"
            value={apiKeyDraft}
            onChange={(e) => setApiKeyDraft(e.target.value)}
            placeholder="Enter API key"
          />
          <button
            className="rounded border border-gray-600 bg-gray-700 px-3 py-2 text-sm text-gray-300 hover:bg-gray-600"
            onClick={() => setShowApiKey((v) => !v)}
          >
            {showApiKey ? "Hide" : "Show"}
          </button>
          <button
            className="rounded bg-purple-500 px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-purple-400"
            onClick={() => setStoredApiKey(apiKeyDraft)}
          >
            Save
          </button>
        </div>
        <p className="mt-1.5 text-xs text-gray-500">
          Sent as{" "}
          <code className="text-blue-400">Authorization: Bearer &lt;key&gt;</code>
        </p>
      </div>

      {/* Connection status */}
      <div className="flex items-center gap-3 rounded-lg border border-gray-700 bg-gray-800/50 p-4">
        <div
          className={`h-2 w-2 rounded-full flex-shrink-0 ${isConnected ? "bg-green-400" : "bg-gray-600"}`}
        />
        <span className="text-sm text-gray-400">
          {lastForwarded
            ? isConnected
              ? `Connected · last forward ${new Date(lastForwarded.timestamp).toLocaleTimeString()}`
              : `Last forward failed · ${new Date(lastForwarded.timestamp).toLocaleTimeString()}`
            : "No requests forwarded yet"}
        </span>
        <button
          className="ml-auto rounded border border-gray-600 px-3 py-1.5 text-xs text-gray-400 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={handleTestConnection}
          disabled={!storedHost}
          title={!storedHost ? "Configure a server URL first" : undefined}
        >
          Test connection
        </button>
        {testResult && (
          <span className={`text-xs font-mono ${testResult.ok ? "text-green-400" : "text-red-400"}`}>
            {testResult.message}
          </span>
        )}
      </div>
    </div>
  )
}

// ─── Log Tab ───────────────────────────────────────────────────────────────

function LogTab() {
  const [requestLog] = useStorage<LogEntry[]>("requestLog", [])
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const entries = requestLog ?? []

  return (
    <div className="p-5">
      <div className="flex justify-end mb-3">
        <button
          className="rounded border border-red-500/60 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
          onClick={() => clearRequestLog()}
        >
          Flush all logs
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-12">No requests logged yet.</p>
      ) : (
        <div className="flex flex-col gap-1.5 font-mono text-xs">
          {entries.map((entry) => {
            const isExpanded = expandedIds.has(entry.id)
            const badge = entry.skipped ? "skipped" : entry.forwarded ? "forwarded" : "error"
            const badgeClass = entry.skipped
              ? "bg-gray-600/30 text-gray-400"
              : entry.forwarded
              ? "bg-green-500/20 text-green-400"
              : "bg-red-500/20 text-red-400"
            const statusClass = entry.status >= 400 ? "text-red-400" : "text-green-400"

            return (
              <div key={entry.id} className="rounded border border-gray-700 overflow-hidden">
                <div
                  className="flex items-center gap-2.5 px-2.5 py-2 bg-gray-800/60 cursor-pointer hover:bg-gray-800"
                  onClick={() => toggleExpand(entry.id)}
                >
                  <span className={`font-bold w-8 ${statusClass}`}>{entry.status}</span>
                  <span className="text-blue-400 flex-1 truncate">{entry.url}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${badgeClass}`}>
                    {badge}
                  </span>
                  <span className="text-gray-500 text-[11px]">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </span>
                  <span className="text-purple-400 text-[10px] select-none">
                    {isExpanded ? "▼" : "▶"}
                  </span>
                </div>

                {isExpanded && (
                  <div className="px-2.5 py-2.5 pl-11 bg-gray-900 border-t border-gray-700 text-[11px] text-gray-400">
                    {entry.forwardError && (
                      <div className="text-red-400 mb-1">
                        <span className="text-purple-400">error:</span> {entry.forwardError}
                      </div>
                    )}
                    {entry.data !== undefined ? (
                      <div>
                        <span className="text-purple-400">response:</span>{" "}
                        <span className="whitespace-pre-wrap break-all">
                          {JSON.stringify(entry.data, null, 2)}
                        </span>
                      </div>
                    ) : (
                      !entry.forwardError && (
                        <span className="text-gray-600">No data</span>
                      )
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Root ──────────────────────────────────────────────────────────────────

export default function OptionsPage() {
  const [requestLog] = useStorage<LogEntry[]>("requestLog", [])
  const entryCount = (requestLog ?? []).length

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200">
      <Tabs.Root defaultValue="settings" className="flex flex-col">
        <Tabs.List className="flex border-b border-gray-700 px-6">
          <Tabs.Trigger
            value="settings"
            className="px-5 py-3 text-sm font-medium text-gray-500 data-[state=active]:text-purple-400 data-[state=active]:border-b-2 data-[state=active]:border-purple-400 -mb-px"
          >
            Settings
          </Tabs.Trigger>
          <Tabs.Trigger
            value="log"
            className="px-5 py-3 text-sm font-medium text-gray-500 data-[state=active]:text-purple-400 data-[state=active]:border-b-2 data-[state=active]:border-purple-400 -mb-px flex items-center gap-1.5"
          >
            Request Log
            {entryCount > 0 && (
              <span className="bg-gray-700 text-gray-400 text-[11px] px-1.5 py-0.5 rounded-full">
                {entryCount}
              </span>
            )}
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="settings">
          <SettingsTab />
        </Tabs.Content>
        <Tabs.Content value="log">
          <LogTab />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
```

- [ ] **Step 2: Build to verify**

```bash
pnpm build
```

Expected: clean build, no errors.

- [ ] **Step 3: Load and test the options page**

1. Run `pnpm dev` (or reload the already-running dev build)
2. Go to `chrome://extensions` → CS2 Market Tracker → click **Details** → **Extension options**
3. Verify the Settings tab renders with both fields and the connection status row
4. Enter a URL in the Parsing Server URL field, click Save — reload the page and confirm the value persisted
5. Enter an API key, click Save — confirm it persists and that the Show/Hide toggle masks/reveals it
6. Click "Test connection" with no URL set — confirm the button is disabled
7. Navigate to a site in `INJECTION_DOMAINS`, then return to the options page → Log tab
8. Confirm intercepted requests appear as log entries with correct badge colours
9. Expand an entry — confirm response data shows
10. Click "Flush all logs" — confirm list clears

- [ ] **Step 4: Commit**

```bash
git add src/options.tsx
git commit -m "feat: options page — settings tab, log tab with expandable entries and flush button"
```
