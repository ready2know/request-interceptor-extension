import { activateHandler } from '@/lib/handlers/eventhandler';
import { logger } from '@/lib/util/logger';

export const INJECTION_DOMAINS = [
	'csfloat.com',
	'skinport.com',
	'skinbid.com',
	'buff.market',
	'cs.money',
	'dmarket.com',
	'skinbaron.de',
	'bitskins.com',
	'shadowpay.com',
	'waxpeer.com',
	'swap.gg',
	'white.market',
	'tradeit.gg',
	'avan.market',
	'skinsmonkey.com',
	'skinout.gg',
	'gamerpay.gg',
	'skin.place',
	'skinswap.com',
	'skinflow.gg',
];

async function init() {
	logger.info('Initializing interceptor script');

	if (!INJECTION_DOMAINS.some((domain) => location.hostname.includes(domain))) {
		logger.warn(`Not a supported domain: ${location.hostname}`);
		return;
	}
	
	activateHandler();
}

init();