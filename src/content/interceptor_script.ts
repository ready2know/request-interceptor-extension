import { activateHandler } from '@/lib/handlers/eventhandler';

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
	console.time('[Interceptor] init timer');

	if (!INJECTION_DOMAINS.some((domain) => location.hostname.includes(domain))) {
		console.log('[Interceptor] Not a supported domain: %s', location.hostname);
		return;
	}
	
	activateHandler();
}

init();