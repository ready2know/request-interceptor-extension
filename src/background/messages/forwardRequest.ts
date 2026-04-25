import type {PlasmoMessaging} from "@plasmohq/messaging";
import {logger} from "@/lib/util/logger";
import type {LogEntry} from "@/lib/util/storage";
import {appendLogEntry, getAllowedEndpoints, getApiKey, getHost,} from "@/lib/util/storage";
import {matchesEndpoint} from "@/lib/util/matchesEndpoint";

export type ForwardRequestBody = {
	type: string;
	data: {
		status: number;
		url: string;
		data: unknown;
	};
};

export type ForwardRequestResponse = {
	success: boolean;
	error?: string;
};

const handler: PlasmoMessaging.MessageHandler<
	ForwardRequestBody,
	ForwardRequestResponse
> = async (req, res) => {
	logger.debug(
		`Background received request to forward: ${JSON.stringify(req.body)}`,
	);

	const body = req.body;

	if (!body) {
		res.send({ success: false, error: "No request body provided" });
		return;
	}

	if (!body.data) {
		res.send({ success: false, error: "No request data provided" });
		return;
	}

	const baseEntry: Omit<LogEntry, "forwarded" | "skipped"> = {
		id: crypto.randomUUID(),
		timestamp: Date.now(),
		url: body.data.url,
		status: body.data.status,
		data: body.data.data,
	};

	let interceptedPath: string;
	try {
		const parsed = new URL(body.data.url);
		interceptedPath = `${parsed.origin}${parsed.pathname}`;
	} catch {
		await appendLogEntry({
			...baseEntry,
			forwarded: false,
			skipped: true,
			reason: "failed to parse URL"
		}).catch((err) => logger.error(`appendLogEntry failed: ${err}`));
		res.send({ success: false, error: "Invalid URL" });
		return;
	}

	const allowed = await getAllowedEndpoints();

	if (!allowed.some((endpoint) =>  matchesEndpoint(interceptedPath, endpoint))) {
		await appendLogEntry({
			...baseEntry,
			forwarded: false,
			skipped: true,
			reason: "not in allowed endpoint"
		}).catch((err) => logger.error(`appendLogEntry failed: ${err}`));
		res.send({ success: false, error: "Not an allowed URL" });
		return;
	}

	const host = await getHost();

	if (!host) {
		await appendLogEntry({
			...baseEntry,
			forwarded: false,
			skipped: true,
			reason: "host is not configured"
		}).catch((err) => logger.error(`appendLogEntry failed: ${err}`));
		res.send({ success: false, error: "No host configured" });
		return;
	}

	const apiKey = await getApiKey();
	const headers: Record<string, string> = {
		"Content-Type": "application/json",
	};
	if (apiKey) {
		headers.Authorization = `Bearer ${apiKey}`;
	}

	try {
		logger.info(`Forwarding request to ${host}`);
		const response = await fetch(`${host}/api/intercepted-request`, {
			method: "POST",
			headers,
			body: JSON.stringify(body.data),
		});

		if (response.ok) {
			logger.info("Successfully forwarded request");
			await appendLogEntry({
				...baseEntry,
				forwarded: true,
				skipped: false,
			}).catch((err) => logger.error(`appendLogEntry failed: ${err}`));
			res.send({ success: true });
		} else {
			const errorMsg = `HTTP ${response.status}: ${response.statusText}`;
			logger.error(`Failed to forward: ${errorMsg}`);
			await appendLogEntry({
				...baseEntry,
				forwarded: false,
				skipped: false,
				forwardError: errorMsg,
				reason: `error: ${errorMsg}`,
			}).catch((err) => logger.error(`appendLogEntry failed: ${err}`));
			res.send({ success: false, error: errorMsg });
		}
	} catch (error) {
		const errorMsg = error instanceof Error ? error.message : "Unknown error";
		logger.error(`Error forwarding: ${errorMsg}`);
		await appendLogEntry({
			...baseEntry,
			forwarded: false,
			skipped: false,
			forwardError: errorMsg,
			reason: `error: ${errorMsg}`,
		}).catch((err) => logger.error(`appendLogEntry failed: ${err}`));
		res.send({ success: false, error: errorMsg });
	}
};

export default handler;
