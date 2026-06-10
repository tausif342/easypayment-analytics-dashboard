#!/usr/bin/env node
// ─── Easy Payment Analytics Dashboard — Standalone Express Server ───────────
//
// Serves the standalone HTML dashboard so you can quickly preview it
// without embedding it in a React app.
//
// Usage:
//   node standalone/server.js              # → http://localhost:3200
//   PORT=8080 node standalone/server.js     # → http://localhost:8080
//
// ─────────────────────────────────────────────────────────────────────────────

const http = require('http');
const fs   = require('fs');
const path = require('path');

const PORT = parseInt(process.env.PORT || '3200', 10);
const HTML_PATH = path.join(__dirname, 'index.html');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
};

const server = http.createServer((req, res) => {
  // Health check
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', service: 'easypayment-dashboard' }));
    return;
  }

  // Serve index.html for root or any non-file route (SPA fallback)
  let filePath = req.url === '/' ? HTML_PATH : path.join(__dirname, req.url);

  // Security: prevent directory traversal
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      // Fallback to index.html for SPA-like routing
      fs.readFile(HTML_PATH, (err2, html) => {
        if (err2) {
          res.writeHead(500);
          res.end('Internal Server Error');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(html);
      });
      return;
    }

    const ext  = path.extname(filePath).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`\n  🚀 Easy Payment Analytics Dashboard (standalone)`);
  console.log(`  ─────────────────────────────────────────────────`);
  console.log(`  Local:   http://localhost:${PORT}`);
  console.log(`  Health:  http://localhost:${PORT}/health\n`);
});
