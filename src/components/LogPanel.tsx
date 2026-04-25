import { useStorage } from "@plasmohq/storage/hook";
import React, { useMemo, useState } from "react";
import { clearRequestLog, storage, type LogEntry } from "@/lib/util/storage";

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
	const [requestLog] = useStorage<LogEntry[]>({key: "requestLog", instance: storage}, [], );
	const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
	const [isFlushing, setIsFlushing] = useState(false);
	const [hideSkipped, setHideSkipped] = useState(false);

	function toggleExpand(id: string) {
		setExpandedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}

	async function handleFlush() {
		setIsFlushing(true);
		try {
			await clearRequestLog();
		} finally {
			setIsFlushing(false);
		}
	}

	const allEntries = requestLog ?? [];
	const entries = hideSkipped ? allEntries.filter((e) => !e.skipped) : allEntries;

	return (
		<div className="p-5">
			<div className="flex items-center justify-between mb-3">
				<label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer select-none">
					<input
						type="checkbox"
						checked={hideSkipped}
						onChange={(e) => setHideSkipped(e.target.checked)}
						className="accent-purple-500"
					/>
					Forwarded only
				</label>
				<button
					type="button"
					className="rounded border border-red-500/60 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 disabled:opacity-40 disabled:cursor-not-allowed"
					disabled={isFlushing}
					onClick={handleFlush}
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
