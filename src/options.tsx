import React, { useEffect, useMemo, useState } from "react"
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
    if (apiKeyDraft) headers["Authorization"] = `Bearer ${apiKeyDraft}`
    try {
      const response = await fetch(`${hostDraft}/api/intercepted-request`, {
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
          disabled={!hostDraft}
          title={!hostDraft ? "Configure a server URL first" : undefined}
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

const EntryDetail = React.memo(function EntryDetail({ entry }: { entry: LogEntry }) {
  const json = useMemo(() => {
    if (entry.data === undefined) return undefined
    const s = JSON.stringify(entry.data, null, 2)
    return s.length > 10_000 ? s.slice(0, 10_000) + "\n… (truncated)" : s
  }, [entry.data])

  return (
    <div className="px-2.5 py-2.5 pl-11 bg-gray-900 border-t border-gray-700 text-[11px] text-gray-400">
      {entry.forwardError && (
        <div className="text-red-400 mb-1">
          <span className="text-purple-400">error:</span> {entry.forwardError}
        </div>
      )}
      {json !== undefined ? (
        <div>
          <span className="text-purple-400">response:</span>{" "}
          <span className="whitespace-pre-wrap break-all">{json}</span>
        </div>
      ) : (
        !entry.forwardError && (
          <span className="text-gray-600">No data</span>
        )
      )}
    </div>
  )
})

function LogTab() {
  const [requestLog] = useStorage<LogEntry[]>("requestLog", [])
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [isFlushing, setIsFlushing] = useState(false)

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
          className="rounded border border-red-500/60 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 disabled:opacity-40 disabled:cursor-not-allowed"
          disabled={isFlushing}
          onClick={async () => {
            setIsFlushing(true)
            try {
              await clearRequestLog()
            } finally {
              setIsFlushing(false)
            }
          }}
        >
          {isFlushing ? "Flushing…" : "Flush all logs"}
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

                {isExpanded && <EntryDetail entry={entry} />}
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
