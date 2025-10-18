# Quick Start Guide

## 🚀 Getting Started

### 1. Build the Extension

```bash
pnpm install
pnpm build
```

The extension will be built in `build/chrome-mv3-prod/`

### 2. Load Extension in Chrome

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top-right)
3. Click "Load unpacked"
4. Select the `build/chrome-mv3-prod/` directory

### 3. Set Up Server (Optional Example)

If you want to test with the example server:

```bash
# Install server dependencies
npm install express cors

# Run the example server
node server-example.js
```

The server will start at `http://localhost:3000`

### 4. Configure Extension

1. Click the extension icon in Chrome toolbar
2. Configure settings:
   - **Server Endpoint**: `http://localhost:3000/api/intercepted-requests`
   - **Enable interception**: ✅ (checked)
3. Click "Save Configuration"

### 5. Test It

1. Visit one of the monitored sites:
   - https://csfloat.com
   - https://cs.money
   - https://buff.163.com

2. Open Chrome DevTools Console (F12)
3. Look for `[Interceptor]` messages

4. Check your server console for received data

## 📊 What Gets Intercepted

- ✅ Request URL, method, headers, body
- ✅ Response status, headers, body
- ✅ Timestamps and marketplace identification
- ✅ JSON and text responses

## 🔍 Debugging

### Check if extension is working:
```javascript
// Open DevTools Console on any monitored site
// You should see:
[Interceptor Content] Content script initialized
[Interceptor] Background service initialized
```

### Check server connectivity:
```bash
# Test if server is reachable
curl -X POST http://localhost:3000/api/intercepted-requests \
  -H "Content-Type: application/json" \
  -d '{"request":{"id":"test","url":"test","method":"GET","timestamp":123,"marketplace":"csfloat"},"response":{"id":"test","url":"test","statusCode":200,"timestamp":123,"marketplace":"csfloat"}}'
```

## 🛠️ Development Mode

For development with hot-reload:

```bash
pnpm dev
```

Then load `build/chrome-mv3-dev/` in Chrome (same process as above).

## 📝 Configuration

Extension settings are stored using Plasmo Storage API and persist across sessions.

### Default Configuration:
```javascript
{
  endpoint: "http://localhost:3000/api/intercepted-requests",
  enabled: true
}
```

## 🎯 Monitored Sites

| Site | Pattern |
|------|---------|
| CSFloat | `https://csfloat.com/*` and `https://*.csfloat.com/*` |
| CS.Money | `https://cs.money/*` and `https://*.cs.money/*` |
| Buff163 | `https://buff.163.com/*` and `https://*.buff.163.com/*` |

## 📦 Project Structure

```
src/
├── background/
│   ├── index.ts                    # Main background script (WebRequest API)
│   └── messages/
│       └── response-body-handler.ts # Message handler for content script
├── contents/
│   └── interceptor.ts              # Content script (Fetch/XHR interception)
├── popup/
│   └── index.tsx                   # Configuration UI
├── config/
│   └── server.ts                   # Server configuration management
├── types/
│   └── interceptor.ts              # TypeScript interfaces
└── utils/
    ├── marketplace-detector.ts     # Site detection logic
    └── server-sender.ts            # HTTP sender utility
```

## 🔐 Permissions

- `webRequest`: Intercept HTTP requests/responses
- `storage`: Save configuration
- `host_permissions`: Access to monitored sites

## 💡 Tips

1. **Enable console logging**: Keep DevTools open to see interception logs
2. **Server errors**: Check CORS is properly configured on your server
3. **Missing data**: Ensure sites are making requests (refresh page, interact with site)
4. **Response bodies**: Only JSON and text content types are captured

## 🐛 Common Issues

### "Failed to send data to server"
- Check server is running
- Verify endpoint URL is correct
- Check CORS headers on server

### "Content script not loading"
- Refresh the page after loading extension
- Check `chrome://extensions/` for errors
- Verify site URL matches patterns

### No requests being intercepted
- Check "Enable interception" is ON in popup
- Visit exact domains (not subdomain variations)
- Check browser console for errors

---

**Ready to intercept! 🎯**

