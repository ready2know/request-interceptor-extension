import type { PlasmoMessaging } from '@plasmohq/messaging';

export type ForwardRequestBody = {
	type: string;
	data: {
		status: number;
		url: string;
		data: any;
	};
};

export type ForwardRequestResponse = {
	success: boolean;
	error?: string;
};

const ALLOWED_URLS = [
	'csfloat.com/api/v1/listings',
	'cs.money/2.0/market/sell-orders',
];


const handler: PlasmoMessaging.MessageHandler<ForwardRequestBody, ForwardRequestResponse> = async (req, res) => {
	console.log('[Interceptor] Background received request to forward:', req.body);

	if(!ALLOWED_URLS.some((url) => req.body?.data.url.includes(url))) return;

	if (!req.body) {
		res.send({
			success: false,
			error: 'No request body provided',
		});
		return;
	}

	try {
        const PARSING_SERVER = process.env.PLASMO_PUBLIC_PARSING_SERVER;
		// Forward the intercepted request data to localhost:3000
		const response = await fetch(`${PARSING_SERVER}/api/intercepted-request`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(req.body.data),
		});

		if (response.ok) {
			console.log('[Interceptor] Successfully forwarded request to parsing server');
			res.send({
				success: true,
			});
		} else {
			console.error('[Interceptor] Failed to forward request:', response.status, response.statusText);
			res.send({
				success: false,
				error: `HTTP ${response.status}: ${response.statusText}`,
			});
		}
	} catch (error) {
		console.error('[Interceptor] Error forwarding request to parsing server:', error);
		res.send({
			success: false,
			error: error instanceof Error ? error.message : 'Unknown error',
		});
	}
};

export default handler;
