/**
 * Example Node.js server to receive intercepted requests
 * 
 * Install dependencies:
 *   npm install express cors
 * 
 * Run:
 *   node server-example.js
 */

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Increase limit for large payloads

// Store intercepted data (in production, use a database)
const interceptedData = [];

// Main endpoint to receive intercepted requests
app.post('/api/intercepted-requests', (req, res) => {
  const { request, response } = req.body;
  
  if (!request || !response) {
    return res.status(400).json({ 
      success: false, 
      error: 'Invalid data format' 
    });
  }
  
  const record = {
    id: request.id,
    marketplace: request.marketplace,
    method: request.method,
    url: request.url,
    requestTimestamp: request.timestamp,
    responseTimestamp: response.timestamp,
    statusCode: response.statusCode,
    requestHeaders: request.requestHeaders,
    requestBody: request.requestBody,
    responseHeaders: response.responseHeaders,
    responseBody: response.responseBody,
    receivedAt: new Date().toISOString()
  };
  
  interceptedData.push(record);
  
  console.log(`[${new Date().toISOString()}] Received intercepted request:`);
  console.log(`  Marketplace: ${record.marketplace}`);
  console.log(`  Method: ${record.method}`);
  console.log(`  URL: ${record.url}`);
  console.log(`  Status: ${record.statusCode}`);
  console.log(`  Response Body Size: ${JSON.stringify(record.responseBody || {}).length} bytes`);
  console.log('---');
  
  res.json({ 
    success: true,
    message: 'Data received successfully',
    recordId: record.id
  });
});

// Get all intercepted data
app.get('/api/intercepted-requests', (req, res) => {
  const { marketplace, limit = 100 } = req.query;
  
  let filtered = interceptedData;
  
  if (marketplace) {
    filtered = filtered.filter(r => r.marketplace === marketplace);
  }
  
  const limited = filtered.slice(-limit);
  
  res.json({
    success: true,
    total: filtered.length,
    returned: limited.length,
    data: limited
  });
});

// Get specific request by ID
app.get('/api/intercepted-requests/:id', (req, res) => {
  const record = interceptedData.find(r => r.id === req.params.id);
  
  if (!record) {
    return res.status(404).json({
      success: false,
      error: 'Record not found'
    });
  }
  
  res.json({
    success: true,
    data: record
  });
});

// Clear all data
app.delete('/api/intercepted-requests', (req, res) => {
  const count = interceptedData.length;
  interceptedData.length = 0;
  
  res.json({
    success: true,
    message: `Cleared ${count} records`
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    timestamp: new Date().toISOString(),
    recordCount: interceptedData.length
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════╗
║   Request Interceptor Server                      ║
║   Running on http://localhost:${PORT}               ║
╚════════════════════════════════════════════════════╝

Endpoints:
  POST   /api/intercepted-requests    - Receive intercepted data
  GET    /api/intercepted-requests    - List all data
  GET    /api/intercepted-requests/:id - Get specific record
  DELETE /api/intercepted-requests    - Clear all data
  GET    /health                      - Health check

Configure your extension popup with:
  Endpoint: http://localhost:${PORT}/api/intercepted-requests
  
Ready to receive intercepted requests...
  `);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  console.log(`Total intercepted requests: ${interceptedData.length}`);
  process.exit(0);
});

