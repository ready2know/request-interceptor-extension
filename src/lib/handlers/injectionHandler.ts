import { addScript } from '~lib/util/requestInterceptor';
import { logger } from '@/lib/util/logger';
import { INJECTION_DOMAINS } from '@/lib/util/globals';

/**
 * Main injection logic that will be executed in the page context
 * This function is called when the script is injected via chrome.scripting.executeScript
 */
export function executeInjection(tabId: number, url: string) {
   if (!INJECTION_DOMAINS.some((domain) => url.includes(domain))) {
      logger.warn(`Not a supported domain: ${url}`);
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
