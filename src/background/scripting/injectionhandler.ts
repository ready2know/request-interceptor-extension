import { addScript } from '@/lib/util/inject';
import { logger } from '@/lib/util/logger';

/**
 * Trading sites that support Interceptor injection
 * These domains are used by the background script to determine when to inject this script
 */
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

/**
 * Main injection logic that will be executed in the page context
 * This function is called when the script is injected via chrome.scripting.executeScript
 */
export function executeInjection(tabId: number, url: string) {
   if (!INJECTION_DOMAINS.some((domain) => url.includes(domain))) {
      return;
   }

	// Inject the main script immediately
	chrome.scripting.executeScript({
			target: { tabId },
			func: addScript,
			injectImmediately: true,
			world: 'MAIN', // Inject into the main world for better timing
		})
		.catch((error) => {
			logger.error(`Injection error (expected for some pages): ${error}`);
		});
}
