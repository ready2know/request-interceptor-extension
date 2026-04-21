# Popup Configuration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a browser popup (`src/popup.tsx`) with Settings and Logs tabs, sharing UI components extracted from the existing options page.

**Architecture:** Extract `SettingsPanel` and `LogPanel` from `options.tsx` into `src/components/`, then import them in both `options.tsx` and the new `popup.tsx`. The `SettingsPanel` accepts an `autoSave` prop: `false` in options (keeps Save buttons), `true` in popup (saves on blur).

**Tech Stack:** React 18, Plasmo MV3, `@plasmohq/storage`, `@radix-ui/react-tabs`, Tailwind CSS, Biome

---

### Task 1: Create SettingsPanel component

**Files:**
- Create: `src/components/SettingsPanel.tsx`

- [ ] **Step 1: Create the file with the full component**

```tsx
import { useStorage } from "@plasmohq/storage/hook";
import React, { useEffect, useId, useState } from "react";
import type { LogEntry } from "@/lib/util/storage";

type Props = {
	autoSave?: boolean;
};

export function SettingsPanel({ autoSave = false }: Props) {
	const hostInputId = useId();
	const apiKeyInputId = useId();
	const [storedHost, setStoredHost] = useStorage<string>("host", "");
	const [storedApiKey, setStoredApiKey] = useStorage<string>("apiKey", "");
	const [hostDraft, setHostDraft] = useState("");
	const [apiKeyDraft, setApiKeyDraft] = useState("");
	const [showApiKey, setShowApiKey] = useState(false);
	const [testResult, setTestResult] = useState<{
		ok: boolean;
		message: string;
	} | null>(null);
	const [savedField, setSavedField] = useState<"host" | "apiKey" | null>(null);
	const [requestLog] = useStorage<LogEntry[]>("requestLog", []);

	useEffect(() => {
		setHostDraft(storedHost ?? "");
	}, [storedHost]);
	useEffect(() => {
		setApiKeyDraft(storedApiKey ?? "");
	}, [storedApiKey]);

	const lastForwarded = (requestLog ?? []).find((e) => !e.skipped);
	const isConnected = lastForwarded?.forwarded === true;

	async function handleTestConnection() {
		setTestResult(null);
		const headers: Record<string, string> = {
			"Content-Type": "application/json",
		};
		if (apiKeyDraft) headers.Authorization = `Bearer ${apiKeyDraft}`;
		try {
			const response = await fetch(`${hostDraft}/api/intercepted-request`, {
				method: "POST",
				headers,
				body: JSON.stringify({ test: true }),
			});
			setTestResult({
				ok: response.ok,
				message: `HTTP ${response.status} ${response.statusText}`,
			});
		} catch (e) {
			setTestResult({
				ok: false,
				message: e instanceof Error ? e.message : "Network error",
			});
		}
	}

	function flashSaved(field: "host" | "apiKey") {
		setSavedField(field);
		setTimeout(() => setSavedField(null), 1500);
	}

	async function saveHost() {
		await setStoredHost(hostDraft);
		flashSaved("host");
	}

	async function saveApiKey() {
		await setStoredApiKey(apiKeyDraft);
		flashSaved("apiKey");
	}

	return (
		<div className="p-7 max-w-lg">
			{/* Parsing Server URL */}
			<div className="mb-6">
				<label
					htmlFor={hostInputId}
					className="block text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2"
				>
					Parsing Server URL
				</label>
				<div className="flex gap-2">
					<input
						id={hostInputId}
						type="url"
						className="flex-1 rounded border border-gray-600 bg-gray-800 px-3 py-2 text-sm font-mono text-gray-200 placeholder-gray-600 focus:outline-none focus:border-purple-500"
						value={hostDraft}
						onChange={(e) => setHostDraft(e.target.value)}
						onBlur={autoSave ? saveHost : undefined}
						placeholder="https://my-server.example.com"
					/>
					{!autoSave && (
						<button
							type="button"
							className="rounded bg-purple-500 px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-purple-400"
							onClick={() => setStoredHost(hostDraft)}
						>
							Save
						</button>
					)}
				</div>
				{autoSave && savedField === "host" ? (
					<p className="mt-1 text-xs text-green-400">Saved ✓</p>
				) : !autoSave ? (
					<p className="mt-1.5 text-xs text-gray-500">
						Matching requests are POSTed to{" "}
						<code className="text-blue-400">/api/intercepted-request</code>
					</p>
				) : null}
			</div>

			{/* API Key */}
			<div className="mb-7">
				<label
					htmlFor={apiKeyInputId}
					className="block text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2"
				>
					API Key{" "}
					<span className="normal-case font-normal tracking-normal text-gray-500">
						(optional)
					</span>
				</label>
				<div className="flex gap-2">
					<input
						id={apiKeyInputId}
						type={showApiKey ? "text" : "password"}
						className="flex-1 rounded border border-gray-600 bg-gray-800 px-3 py-2 text-sm font-mono text-gray-200 placeholder-gray-600 focus:outline-none focus:border-purple-500"
						value={apiKeyDraft}
						onChange={(e) => setApiKeyDraft(e.target.value)}
						onBlur={autoSave ? saveApiKey : undefined}
						placeholder="Enter API key"
					/>
					<button
						type="button"
						className="rounded border border-gray-600 bg-gray-700 px-3 py-2 text-sm text-gray-300 hover:bg-gray-600"
						onClick={() => setShowApiKey((v) => !v)}
					>
						{showApiKey ? "Hide" : "Show"}
					</button>
					{!autoSave && (
						<button
							type="button"
							className="rounded bg-purple-500 px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-purple-400"
							onClick={() => setStoredApiKey(apiKeyDraft)}
						>
							Save
						</button>
					)}
				</div>
				{autoSave && savedField === "apiKey" ? (
					<p className="mt-1 text-xs text-green-400">Saved ✓</p>
				) : !autoSave ? (
					<p className="mt-1.5 text-xs text-gray-500">
						Sent as{" "}
						<code className="text-blue-400">
							Authorization: Bearer &lt;key&gt;
						</code>
					</p>
				) : null}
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
					type="button"
					className="ml-auto rounded border border-gray-600 px-3 py-1.5 text-xs text-gray-400 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed"
					onClick={handleTestConnection}
					disabled={!hostDraft}
					title={!hostDraft ? "Configure a server URL first" : undefined}
				>
					Test connection
				</button>
				{testResult && (
					<span
						className={`text-xs font-mono ${testResult.ok ? "text-green-400" : "text-red-400"}`}
					>
						{testResult.message}
					</span>
				)}
			</div>
		</div>
	);
}
```

- [ ] **Step 2: Verify it type-checks**

Run: `pnpm lint`
Expected: no errors in `src/components/SettingsPanel.tsx`

- [ ] **Step 3: Commit**

```bash
git add src/components/SettingsPanel.tsx
git commit -m "feat: extract SettingsPanel component with autoSave prop"
```

---

### Task 2: Create LogPanel component

**Files:**
- Create: `src/components/LogPanel.tsx`

- [ ] **Step 1: Create the file with the full component**

```tsx
import { useStorage } from "@plasmohq/storage/hook";
import React, { useMemo, useState } from "react";
import type { LogEntry } from "@/lib/util/storage";
import { clearRequestLog } from "@/lib/util/storage";

const EntryDetail = React.memo(function EntryDetail({
	entry,
}: {
	entry: LogEntry;
}) {
	// biome-ignore lint/correctness/useExhaustiveDependencies: entry.data is immutable after log creation; keyed on entry.id for stable memoization
	const json = useMemo(() => {
		if (entry.data === undefined) return undefined;
		const s = JSON.stringify(entry.data, null, 2);
		return s.length > 10_000 ? `${s.slice(0, 10_000)}\n… (truncated)` : s;
	}, [entry.id]);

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
				!entry.forwardError && <span className="text-gray-600">No data</span>
			)}
		</div>
	);
});

export function LogPanel() {
	const [requestLog] = useStorage<LogEntry[]>("requestLog", []);
	const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
	const [isFlushing, setIsFlushing] = useState(false);

	function toggleExpand(id: string) {
		setExpandedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}

	const entries = requestLog ?? [];

	return (
		<div className="p-5">
			<div className="flex justify-end mb-3">
				<button
					type="button"
					className="rounded border border-red-500/60 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 disabled:opacity-40 disabled:cursor-not-allowed"
					disabled={isFlushing}
					onClick={async () => {
						setIsFlushing(true);
						try {
							await clearRequestLog();
						} finally {
							setIsFlushing(false);
						}
					}}
				>
					{isFlushing ? "Flushing…" : "Flush all logs"}
				</button>
			</div>

			{entries.length === 0 ? (
				<p className="text-sm text-gray-500 text-center py-12">
					No requests logged yet.
				</p>
			) : (
				<div className="flex flex-col gap-1.5 font-mono text-xs">
					{entries.map((entry) => {
						const isExpanded = expandedIds.has(entry.id);
						const badge = entry.skipped
							? "skipped"
							: entry.forwarded
								? "forwarded"
								: "error";
						const badgeClass = entry.skipped
							? "bg-gray-600/30 text-gray-400"
							: entry.forwarded
								? "bg-green-500/20 text-green-400"
								: "bg-red-500/20 text-red-400";
						const statusClass =
							entry.status === 0 || entry.status >= 400
								? "text-red-400"
								: "text-green-400";

						return (
							<div
								key={entry.id}
								className="rounded border border-gray-700 overflow-hidden"
							>
								<button
									type="button"
									className="w-full flex items-center gap-2.5 px-2.5 py-2 bg-gray-800/60 cursor-pointer hover:bg-gray-800 text-left"
									onClick={() => toggleExpand(entry.id)}
								>
									<span className={`font-bold w-8 ${statusClass}`}>
										{entry.status}
									</span>
									<span className="text-blue-400 flex-1 truncate">
										{entry.url}
									</span>
									<span
										className={`text-[10px] px-1.5 py-0.5 rounded ${badgeClass}`}
									>
										{badge}
									</span>
									<span className="text-gray-500 text-[11px]">
										{new Date(entry.timestamp).toLocaleTimeString()}
									</span>
									<span className="text-purple-400 text-[10px] select-none">
										{isExpanded ? "▼" : "▶"}
									</span>
								</button>
								{isExpanded && <EntryDetail entry={entry} />}
							</div>
						);
					})}
				</div>
			)}
		</div>
	);
}
```

- [ ] **Step 2: Verify it type-checks**

Run: `pnpm lint`
Expected: no errors in `src/components/LogPanel.tsx`

- [ ] **Step 3: Commit**

```bash
git add src/components/LogPanel.tsx
git commit -m "feat: extract LogPanel component"
```

---

### Task 3: Update options.tsx to use shared components

**Files:**
- Modify: `src/options.tsx`

`options.tsx` currently defines `SettingsTab`, `LogTab`, and `EntryDetail` inline. Replace them with imports of the shared components.

- [ ] **Step 1: Replace the entire file content**

```tsx
import "./options.css";

import { useStorage } from "@plasmohq/storage/hook";
import * as Tabs from "@radix-ui/react-tabs";
import type { LogEntry } from "@/lib/util/storage";
import { LogPanel } from "@/components/LogPanel";
import { SettingsPanel } from "@/components/SettingsPanel";

export default function OptionsPage() {
	const [requestLog] = useStorage<LogEntry[]>("requestLog", []);
	const entryCount = (requestLog ?? []).length;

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
					<SettingsPanel />
				</Tabs.Content>
				<Tabs.Content value="log">
					<LogPanel />
				</Tabs.Content>
			</Tabs.Root>
		</div>
	);
}
```

- [ ] **Step 2: Verify lint passes**

Run: `pnpm lint`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add src/options.tsx
git commit -m "refactor: options page uses shared SettingsPanel and LogPanel"
```

---

### Task 4: Create popup CSS and popup entry point

**Files:**
- Create: `src/popup.css`
- Create: `src/popup.tsx`

Plasmo automatically treats `src/popup.tsx` as the extension popup entry point — no manifest changes needed.

- [ ] **Step 1: Create popup.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 2: Create popup.tsx**

```tsx
import "./popup.css";

import { useStorage } from "@plasmohq/storage/hook";
import * as Tabs from "@radix-ui/react-tabs";
import type { LogEntry } from "@/lib/util/storage";
import { LogPanel } from "@/components/LogPanel";
import { SettingsPanel } from "@/components/SettingsPanel";

export default function Popup() {
	const [requestLog] = useStorage<LogEntry[]>("requestLog", []);
	const entryCount = (requestLog ?? []).length;

	return (
		<div
			style={{ width: 420, height: 640, overflow: "hidden" }}
			className="bg-gray-900 text-gray-200 flex flex-col"
		>
			<Tabs.Root defaultValue="settings" className="flex flex-col h-full">
				<Tabs.List className="flex border-b border-gray-700 px-4 flex-shrink-0">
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

				<Tabs.Content value="settings" className="overflow-y-auto flex-1">
					<SettingsPanel autoSave />
				</Tabs.Content>
				<Tabs.Content value="log" className="overflow-y-auto flex-1">
					<LogPanel />
				</Tabs.Content>
			</Tabs.Root>
		</div>
	);
}
```

- [ ] **Step 3: Verify the build succeeds**

Run: `pnpm build`
Expected: build completes without errors; `build/chrome-mv3-prod/` is generated

- [ ] **Step 4: Commit**

```bash
git add src/popup.css src/popup.tsx
git commit -m "feat: add popup with Settings and Logs tabs"
```

---

### Task 5: Manual verification in Chrome

- [ ] **Step 1: Start the dev server**

Run: `pnpm dev`
Expected: Plasmo watches for changes; `build/chrome-mv3-dev/` is updated

- [ ] **Step 2: Load the extension**

In Chrome: go to `chrome://extensions`, enable Developer Mode, click "Load unpacked", select `build/chrome-mv3-dev/`.

- [ ] **Step 3: Verify popup opens**

Click the extension icon in the Chrome toolbar.
Expected: popup appears at 420×640px with two tabs — "Settings" and "Request Log".

- [ ] **Step 4: Verify Settings tab auto-saves**

1. Type a URL into the Server URL field (e.g. `http://localhost:3000`), then click away (blur).
   Expected: "Saved ✓" appears briefly in green below the input.
2. Open the options page (right-click extension icon → Options).
   Expected: the same URL is already populated — confirming shared storage.

- [ ] **Step 5: Verify options page is unchanged**

In the options page Settings tab, change the URL and confirm the Save button still appears and works (no auto-save on options page).

- [ ] **Step 6: Verify Logs tab**

In the popup Logs tab:
- With no intercepted requests: "No requests logged yet." message appears.
- After intercepting requests (visit a tracked trading site): entries appear with FWD/SKIP/ERR badges; clicking a row expands the detail.
- Flush All button clears the log in both popup and options page simultaneously.
