import type { PlasmoMessaging } from '@plasmohq/messaging';
import { logger } from '@/lib/util/logger';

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
	logger.info(`Background received request to forward: ${req.body}`);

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
			logger.info('Successfully forwarded request to parsing server');
			res.send({
				success: true,
			});
		} else {
			logger.error(`Failed to forward request: ${response.status}, ${response.statusText}`);
			res.send({
				success: false,
				error: `HTTP ${response.status}: ${response.statusText}`,
			});
		}
	} catch (error) {
		logger.error(`Error forwarding request to parsing server: ${error}`);
		res.send({
			success: false,
			error: error instanceof Error ? error.message : 'Unknown error',
		});
	}
};

export default handler;
