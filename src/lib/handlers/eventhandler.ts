import { sendToBackground } from '@plasmohq/messaging';

export async function activateHandler() {
	// Listen for events that need to be forwarded to background script
	document.addEventListener('Interceptor_SEND_TO_BACKGROUND', async (e) => {
		const eventData = (<CustomEvent>e).detail;
		console.log('[Interceptor] Forwarding to background:', eventData);
		
		try {
			await sendToBackground({
				name: 'forwardRequest',
				body: eventData,
			});
		} catch (error) {
			console.error('[Interceptor] Failed to send to background:', error);
		}
	});
}