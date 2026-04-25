import { Storage } from "@plasmohq/storage";
import { TRACKING_API } from "@/lib/util/globals";

export type LogEntry = {
	id: string;
	timestamp: number;
	url: string;
	status: number;
	forwarded: boolean;
	skipped: boolean;
	forwardError?: string;
	data?: unknown;
};

const storage = new Storage();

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
	return (await storage.get<string>("host")) ?? "";
}

export async function getApiKey(): Promise<string> {
	return (await storage.get<string>("apiKey")) ?? "";
}

export async function appendLogEntry(entry: LogEntry): Promise<void> {
	return serialise("requestLog", async () => {
		const current = (await storage.get<LogEntry[]>("requestLog")) ?? [];
		await storage.set("requestLog", [entry, ...current].slice(0, 1000));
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

export async function setAllowedEndpoints(list: string[]): Promise<void> {
	return serialise("allowedEndpoints", () => storage.set("allowedEndpoints", list));
}
