import type { PlasmoCSConfig } from "plasmo";

export const config: PlasmoCSConfig = {
  matches: [
    "https://csfloat.com/*",
    "https://*.csfloat.com/*",
    "https://cs.money/*",
    "https://*.cs.money/*",
    "https://buff.163.com/*",
    "https://*.buff.163.com/*"
  ],
  run_at: "document_start"
};

// Intercept fetch requests
const originalFetch = window.fetch;
window.fetch = async function(...args) {
  const url = args[0] instanceof Request ? args[0].url : args[0];
  
  console.log(`[Interceptor Content] Fetch request to: ${url}`);
  
  try {
    const response = await originalFetch.apply(this, args);
    
    // Clone the response to read it without consuming the original
    const clonedResponse = response.clone();
    
    // Try to parse response body
    try {
      const contentType = response.headers.get('content-type');
      let responseBody;
      
      if (contentType && contentType.includes('application/json')) {
        responseBody = await clonedResponse.json();
      } else if (contentType && contentType.includes('text')) {
        responseBody = await clonedResponse.text();
      }
      
      // Send to background script via chrome.runtime.sendMessage
      chrome.runtime.sendMessage({
        type: 'INTERCEPTED_RESPONSE_BODY',
        data: {
          url: url.toString(),
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries()),
          body: responseBody,
          timestamp: Date.now()
        }
      }).catch(err => {
        console.error('[Interceptor Content] Failed to send message:', err);
      });
    } catch (err) {
      console.warn('[Interceptor Content] Could not parse response body:', err);
    }
    
    return response;
  } catch (error) {
    console.error('[Interceptor Content] Fetch error:', error);
    throw error;
  }
};

// Intercept XMLHttpRequest
const originalOpen = XMLHttpRequest.prototype.open;
const originalSend = XMLHttpRequest.prototype.send;

XMLHttpRequest.prototype.open = function(method, url, ...rest) {
  this._interceptedMethod = method;
  this._interceptedUrl = url;
  return originalOpen.apply(this, [method, url, ...rest]);
};

XMLHttpRequest.prototype.send = function(...args) {
  this.addEventListener('load', function() {
    console.log(`[Interceptor Content] XHR request to: ${this._interceptedUrl}`);
    
    try {
      let responseBody;
      const contentType = this.getResponseHeader('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        try {
          responseBody = JSON.parse(this.responseText);
        } catch (e) {
          responseBody = this.responseText;
        }
      } else {
        responseBody = this.responseText;
      }
      
      chrome.runtime.sendMessage({
        type: 'INTERCEPTED_RESPONSE_BODY',
        data: {
          url: this._interceptedUrl,
          method: this._interceptedMethod,
          status: this.status,
          statusText: this.statusText,
          body: responseBody,
          timestamp: Date.now()
        }
      }).catch(err => {
        console.error('[Interceptor Content] Failed to send XHR message:', err);
      });
    } catch (err) {
      console.warn('[Interceptor Content] Could not process XHR response:', err);
    }
  });
  
  return originalSend.apply(this, args);
};

console.log('[Interceptor Content] Content script initialized');

