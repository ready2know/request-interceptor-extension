import {Storage} from "@plasmohq/storage";
import {TRACKING_API} from "@/lib/util/globals";

export type LogEntry = {
	id: string;
	timestamp: number;
	url: string;
	status: number;
	forwarded: boolean;
	skipped: boolean;
	forwardError?: string;
	data?: unknown;
	reason?: string;
};

export const storage = new Storage({area: "local"});

// Serialise concurrent writes to the same key to prevent read-modify-write races
// in the MV3 service worker context.
const pending = new Map<string, Promise<void>>();

function serialise(key: string, fn: () => Promise<void>): Promise<void> {
	const previous = pending.get(key) ?? Promise.resolve();
	const next = previous
		.catch(() => {})
		.then(fn)
		.finally(() => {
			if (pending.get(key) === next) pending.delete(key);
		});
	pending.set(key, next);
	return next;
}

export async function getHost(): Promise<string> {
	return (await storage.get<string>("host")) ?? "http://localhost:11000";
}

export async function getApiKey(): Promise<string> {
	return (await storage.get<string>("apiKey")) ?? "";
}

const MAX_DATA_BYTES = 1000;

export async function appendLogEntry(entry: LogEntry): Promise<void> {
	return serialise("requestLog", async () => {
		let { data, skipped } = entry;
		if (skipped) {
			entry.data = undefined;
			data = entry;
		} else if(data) {
			const json = JSON.stringify(data);
			if (json.length > MAX_DATA_BYTES) {
				data = json.slice(0, MAX_DATA_BYTES);
			}
		}

		console.log("Saving entry:", entry)
		console.log("Saving data:", data)

		const current = (await storage.get<LogEntry[]>("requestLog")) ?? [];
		await storage.set("requestLog", [{ ...entry, data }, ...current].slice(0, 100));
	});
}

export async function clearRequestLog(): Promise<void> {
	return serialise("requestLog", () => storage.set("requestLog", []));
}

export async function getAllowedEndpoints(): Promise<string[]> {
	let result: string[] = TRACKING_API;
	await serialise("allowedEndpoints", async () => {
		const stored = await storage.get<string[]>("allowedEndpoints");
		if (stored === undefined) {
			await storage.set("allowedEndpoints", TRACKING_API);
			result = TRACKING_API;
		} else {
			result = stored;
		}
	});
	return result;
}
