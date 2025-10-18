# Request Interceptor Extension

A Plasmo-based browser extension that intercepts and forwards HTTP requests/responses from specific marketplace websites to a configurable server endpoint.

## Features

- **Multi-site Support**: Monitors requests from:
  - CSFloat (csfloat.com)
  - CS.Money (cs.money)
  - Buff163 (buff.163.com)

- **Complete Request/Response Capture**:
  - Request headers and body
  - Response headers and body
  - Timestamps and metadata
  - Status codes

- **Configurable Server Endpoint**: 
  - Set custom server URL via popup UI
  - Enable/disable interception on the fly
  - Persistent configuration using Plasmo storage

## Architecture

### Background Script (`src/background/index.ts`)
- Uses Chrome WebRequest API to intercept network traffic
- Captures request headers, body, and response headers
- Matches requests with responses via unique IDs
- Forwards complete data to configured server

### Content Script (`src/contents/interceptor.ts`)
- Intercepts Fetch API and XMLHttpRequest
- Captures response bodies (not available in WebRequest API)
- Sends data to background script via message passing
- Runs at `document_start` for early interception

### Popup UI (`src/popup/index.tsx`)
- Configure server endpoint URL
- Toggle interception on/off
- Shows monitored sites list
- Persistent settings storage

## Data Structure

### Intercepted Data Format

```typescript
{
  request: {
    id: string;
    url: string;
    method: string;
    timestamp: number;
    marketplace: 'csfloat' | 'csmoney' | 'buff163';
    requestHeaders?: HttpHeader[];
    requestBody?: any;
  },
  response: {
    id: string;
    url: string;
    statusCode: number;
    timestamp: number;
    marketplace: 'csfloat' | 'csmoney' | 'buff163';
    responseHeaders?: HttpHeader[];
    responseBody?: any;
  }
}
```

## Server Endpoint

Your server should accept POST requests at the configured endpoint:

```javascript
// Express.js example
app.post('/api/intercepted-requests', (req, res) => {
  const { request, response } = req.body;
  
  console.log('Intercepted request:', {
    marketplace: request.marketplace,
    url: request.url,
    method: request.method,
    statusCode: response?.statusCode
  });
  
  // Process the data...
  
  res.json({ success: true });
});
```

## Configuration

### Default Settings
- **Endpoint**: `http://localhost:3000/api/intercepted-requests`
- **Enabled**: `true`

### Changing Configuration
1. Click extension icon to open popup
2. Update server endpoint URL
3. Toggle enable/disable checkbox
4. Click "Save Configuration"

## Development

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build
```

## Permissions

Required manifest permissions:
- `webRequest` - Intercept network requests
- `storage` - Save configuration
- `host_permissions` - Access to marketplace sites

## How It Works

1. **Request Initiated**: User navigates to monitored site
2. **Background Intercept**: WebRequest API captures request metadata
3. **Content Script Intercept**: Fetch/XHR wrapper captures response body
4. **Data Matching**: Background script matches request with response
5. **Server Forward**: Complete data sent to configured endpoint
6. **Cleanup**: Expired requests removed to prevent memory leaks

## Troubleshopermissions

### No data being sent
- Check if interception is enabled in popup
- Verify server endpoint is reachable
- Check browser console for errors

### Missing response bodies
- Ensure content script is loading (`document_start`)
- Check for CSP (Content Security Policy) restrictions
- Verify site is in matched patterns

### Memory issues
- Pending requests auto-cleanup after 1 minute
- Response body cache cleared after 5 seconds
- Consider adjusting timeouts if needed

## Notes

- Response bodies are only captured for JSON and text content types
- Binary responses are not captured
- Request/response pairs are matched using unique IDs
- All console logs are prefixed with `[Interceptor]`

