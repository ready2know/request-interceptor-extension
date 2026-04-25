import { useStorage } from "@plasmohq/storage/hook";
import { useEffect, useId, useState } from "react";
import { TRACKING_API } from "@/lib/util/globals";
import { storage } from "@/lib/util/storage";
import type { LogEntry } from "@/lib/util/storage";

type Props = {
	autoSave?: boolean;
};

export function SettingsPanel({ autoSave = false }: Props) {
	const hostInputId = useId();
	const apiKeyInputId = useId();
	const [storedHost, setStoredHost] = useStorage<string>({key: "host", instance: storage}, "http://localhost:11000");
	const [storedApiKey, setStoredApiKey] = useStorage<string>({key: "apiKey", instance: storage}, "");
	const [hostDraft, setHostDraft] = useState("");
	const [apiKeyDraft, setApiKeyDraft] = useState("");
	const [showApiKey, setShowApiKey] = useState(false);
	const [testResult, setTestResult] = useState<{
		ok: boolean;
		message: string;
	} | null>(null);
	const [savedField, setSavedField] = useState<"host" | "apiKey" | null>(null);
	const [requestLog] = useStorage<LogEntry[]>({key: "requestLog", instance: storage}, []);
	const endpointInputId = useId();
	const [allowedEndpoints, setStoredEndpoints] = useStorage<string[]>(
		{key: "allowedEndpoints", instance: storage},
		TRACKING_API,
	);
	const [endpointDraft, setEndpointDraft] = useState("");

	useEffect(() => {
		setHostDraft(storedHost ?? "");
	}, [storedHost]);
	useEffect(() => {
		setApiKeyDraft(storedApiKey ?? "");
	}, [storedApiKey]);
	useEffect(() => {
		if (!savedField) return;
		const id = setTimeout(() => setSavedField(null), 1500);
		return () => clearTimeout(id);
	}, [savedField]);

	const lastForwarded = (requestLog ?? []).find((e) => !e.skipped);
	const isConnected = lastForwarded?.forwarded === true;
	const endpoints = allowedEndpoints ?? [];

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

	async function saveHost() {
		await setStoredHost(hostDraft);
		setSavedField("host");
	}

	async function saveApiKey() {
		await setStoredApiKey(apiKeyDraft);
		setSavedField("apiKey");
	}

	async function addEndpoint() {
		const trimmed = endpointDraft.trim();
		let clean: string;
		try {
			const parsed = new URL(trimmed);
			clean = `${parsed.origin}${parsed.pathname}`;
		} catch {
			return;
		}
		const current = allowedEndpoints ?? [];
		if (current.includes(clean)) return;
		await setStoredEndpoints([...current, clean]);
		setEndpointDraft("");
	}

	async function deleteEndpoint(endpoint: string) {
		const current = allowedEndpoints ?? [];
		await setStoredEndpoints(current.filter((e) => e !== endpoint));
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
							onClick={saveHost}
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
							onClick={saveApiKey}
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

			{/* Tracked Endpoints */}
			<div className="mb-7">
				<label
					htmlFor={endpointInputId}
					className="block text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2"
				>
					Tracked Endpoints
				</label>
				<div className="mb-2 rounded border border-gray-600 bg-gray-800 divide-y divide-gray-700 max-h-48 overflow-y-auto">
					{endpoints.length === 0 ? (
						<p className="px-3 py-2 text-xs text-gray-500 italic">
							No endpoints configured
						</p>
					) : (
						endpoints.map((endpoint) => (
							<div
								key={endpoint}
								className="flex items-center gap-2 px-3 py-1.5"
							>
								<span className="flex-1 text-xs font-mono text-gray-200 truncate">
									{endpoint}
								</span>
								<button
									type="button"
									className="flex-shrink-0 text-gray-500 hover:text-red-400 text-sm leading-none"
									onClick={() => deleteEndpoint(endpoint)}
									aria-label={`Remove ${endpoint}`}
								>
									×
								</button>
							</div>
						))
					)}
				</div>
				<div className="flex gap-2">
					<input
						id={endpointInputId}
						type="url"
						className="flex-1 rounded border border-gray-600 bg-gray-800 px-3 py-2 text-sm font-mono text-gray-200 placeholder-gray-600 focus:outline-none focus:border-purple-500"
						value={endpointDraft}
						onChange={(e) => setEndpointDraft(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Enter") addEndpoint();
						}}
						placeholder="https://example.com/api/endpoint"
					/>
					<button
						type="button"
						className="rounded bg-purple-500 px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-purple-400 disabled:opacity-40 disabled:cursor-not-allowed"
						onClick={addEndpoint}
						disabled={!endpointDraft.trim()}
					>
						Add
					</button>
				</div>
				<p className="mt-1.5 text-xs text-gray-500">
					Matched against{" "}
					<code className="text-blue-400">origin + pathname</code> of
					intercepted URLs (query params ignored)
				</p>
			</div>

			{/* Connection status */}
			<div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border border-gray-700 bg-gray-800/50 p-4">
				<div
					className={`h-2 w-2 rounded-full flex-shrink-0 ${isConnected ? "bg-green-400" : "bg-gray-600"}`}
				/>
				<span className="text-sm text-gray-400 min-w-0 flex-1 truncate">
					{lastForwarded
						? isConnected
							? `Connected · last forward ${new Date(lastForwarded.timestamp).toLocaleTimeString()}`
							: `Last forward failed · ${new Date(lastForwarded.timestamp).toLocaleTimeString()}`
						: "No requests forwarded yet"}
				</span>
				<button
					type="button"
					className="flex-shrink-0 rounded border border-gray-600 px-3 py-1.5 text-xs text-gray-400 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed"
					onClick={handleTestConnection}
					disabled={!hostDraft}
					title={!hostDraft ? "Configure a server URL first" : undefined}
				>
					Test connection
				</button>
				{testResult && (
					<span
						className={`w-full text-xs font-mono break-all ${testResult.ok ? "text-green-400" : "text-red-400"}`}
					>
						{testResult.message}
					</span>
				)}
			</div>
		</div>
	);
}
