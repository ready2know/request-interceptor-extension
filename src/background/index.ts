import type { Extension } from '@/lib/@typings/ExtensionTypes';
import { EVENT_URL_CHANGED, WEBSITE_URL } from '@/lib/util/globals';
import { executeInjection, INJECTION_DOMAINS } from '@/background/scripting/injectionhandler';
import { ExtensionStorage } from '@/lib/util/storage';

// Check whether new version is installed
chrome.runtime.onInstalled.addListener(async (details) => {
	if (details.reason === 'install') {
		console.log('[Interceptor] First install of interceptor, enjoy the extension!');

		// set default settings
	} else if (details.reason === 'update') {
		const thisVersion = chrome.runtime.getManifest().version;
		console.log('[Interceptor] Updated from version ' + details.previousVersion + ' to ' + thisVersion + '!');
	}
});

const urlsToListenFor = ['https://csfloat.com', 'https://skinport.com', 'https://skinbid.com'];

// prevent spamming the same URL
// url -> timestamp
const lastSentMessage: Record<string, number> = {};
const injectedTabs: Record<number, { hostname: string; time: number }> = {};

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
	if (!tab.url) {
		return;
	}
	console.log('[Interceptor] Tab updated:', changeInfo, tab);

	// if (tab.status === 'loading' || !tab.title) {
	// 	return;
	// }

	// Handle script injection for supported trading sites
	if (!tab.url.includes('cdn.swap.gg') && INJECTION_DOMAINS.some((domain) => tab.url!.includes(domain))) {
		const hostname = new URL(tab.url).hostname;
		// if within last 1 second, don't inject
		if (!injectedTabs[tabId] || injectedTabs[tabId].hostname !== hostname || Date.now() - injectedTabs[tabId].time > 1000) {
			injectedTabs[tabId] = { hostname, time: Date.now() };
			const delay = hostname === 'bitskins.com' ? 1000 : 0;
			setTimeout(() => {
				executeInjection(tabId, tab.url!);
			}, delay);
			if (hostname === 'csfloat.com') {
				setTimeout(() => {
					executeInjection(tabId, tab.url!);
				}, 200);
			}
		}
	}

	// Handle URL change messages for specific sites
	if (urlsToListenFor.some((url) => tab.url!.startsWith(url))) {
		if (lastSentMessage[tab.url] && Date.now() - lastSentMessage[tab.url] < 200) {
			console.log('[Interceptor] URL changed to: ', tab.url, ' but not sending message because it was sent less than 200ms ago');
			return;
		}
		const url = new URL(tab.url);
		const state: Extension.URLState = {
			site: url.hostname,
			path: url.pathname,
			search: url.search,
			hash: url.hash,
		};
		console.log('[Interceptor] URL changed to: ', state);

		// retry sending the message if no receiver is found
		const sendMessageWithRetry = async (retryCount = 0) => {
			lastSentMessage[tab.url!] = Date.now();
			try {
				await chrome.tabs.sendMessage(tabId, {
					type: EVENT_URL_CHANGED,
					state,
				});
			} catch (error) {
				// Retry up to 3 times
				if (retryCount < 3) {
					console.log(`[Interceptor] Message send failed, retrying (${retryCount + 1}/3)...`);
					setTimeout(() => sendMessageWithRetry(retryCount + 1), 1000); // Retry after 1 second
				} else {
					console.error('[Interceptor] Failed to send message after 3 retries:', error);
				}
			}
		};

		sendMessageWithRetry();
	}
});

chrome.runtime.onMessageExternal.addListener((request, sender, sendResponse) => {
	console.log('Received message from external extension', request, sender);

	if (sender.origin !== WEBSITE_URL) {
		sendResponse({ success: false, message: 'Invalid origin' });
		return;
	}

	const newSettings = request.newSettings;

	console.log('[Interceptor] Received new settings: ', newSettings);
	for (const key in newSettings) {
		ExtensionStorage.sync.set(key, newSettings[key]);
	}
	sendResponse({ success: true });
});


chrome.tabs.onRemoved.addListener((tabId) => {
	delete injectedTabs[tabId];
});
