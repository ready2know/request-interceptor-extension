import type { 
  InterceptedRequest, 
  InterceptedResponse, 
  InterceptedData 
} from "~src/types/interceptor";
import { detectMarketplace, MARKETPLACE_PATTERNS } from "~src/utils/marketplace-detector";
import { sendToServer } from "~src/utils/server-sender";

// Store pending requests to match with responses
const pendingRequests = new Map<string, InterceptedRequest>();
const responseBodyCache = new Map<string, any>();

// Listen for messages from content scripts (response bodies)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'INTERCEPTED_RESPONSE_BODY') {
    const { data } = message;
    const marketplace = detectMarketplace(data.url);
    
    if (marketplace) {
      console.log(`[Interceptor] Received response body from content script: ${data.url}`);
      // Store response body with URL as key
      responseBodyCache.set(data.url, data.body);
      
      // Clean up old entries after 5 seconds
      setTimeout(() => {
        responseBodyCache.delete(data.url);
      }, 5000);
    }
    
    sendResponse({ success: true });
  }
  return true;
});

// Helper to generate unique request ID
function generateRequestId(details: chrome.webRequest.WebRequestDetails): string {
  return `${details.requestId}-${details.timeStamp}`;
}

// Intercept requests before they are sent
chrome.webRequest.onBeforeRequest.addListener(
  (details) => {
    const marketplace = detectMarketplace(details.url);
    if (!marketplace) return;

    const requestId = generateRequestId(details);
    const interceptedRequest: InterceptedRequest = {
      id: requestId,
      url: details.url,
      method: details.method,
      timestamp: details.timeStamp,
      marketplace,
      requestBody: details.requestBody,
    };

    pendingRequests.set(requestId, interceptedRequest);
    console.log(`[Interceptor] Request intercepted: ${details.method} ${details.url}`);
  },
  { urls: MARKETPLACE_PATTERNS },
  ['requestBody']
);

// Capture request headers
chrome.webRequest.onBeforeSendHeaders.addListener(
  (details) => {
    const requestId = generateRequestId(details);
    const request = pendingRequests.get(requestId);
    
    if (request) {
      request.requestHeaders = details.requestHeaders;
    }
  },
  { urls: MARKETPLACE_PATTERNS },
  ['requestHeaders']
);

// Capture response headers
chrome.webRequest.onHeadersReceived.addListener(
  (details) => {
    const marketplace = detectMarketplace(details.url);
    if (!marketplace) return;

    const requestId = generateRequestId(details);
    const request = pendingRequests.get(requestId);

    if (request) {
      const interceptedResponse: InterceptedResponse = {
        id: requestId,
        url: details.url,
        statusCode: details.statusCode || 0,
        timestamp: details.timeStamp,
        marketplace,
        responseHeaders: details.responseHeaders,
      };

      // Check if we have response body from content script
      const responseBody = responseBodyCache.get(details.url);
      if (responseBody) {
        interceptedResponse.responseBody = responseBody;
        responseBodyCache.delete(details.url);
      }

      const interceptedData: InterceptedData = {
        request,
        response: interceptedResponse,
      };

      // Send to server
      sendToServer(interceptedData);
      
      // Clean up
      pendingRequests.delete(requestId);
    }
  },
  { urls: MARKETPLACE_PATTERNS },
  ['responseHeaders']
);

// Clean up old pending requests (prevent memory leaks)
setInterval(() => {
  const now = Date.now();
  for (const [id, request] of pendingRequests.entries()) {
    // Remove requests older than 1 minute
    if (now - request.timestamp > 60000) {
      pendingRequests.delete(id);
    }
  }
}, 30000); // Run every 30 seconds

console.log('[Interceptor] Background service initialized');

