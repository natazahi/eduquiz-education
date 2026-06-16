/**
 * middleware/static.js
 * Serve file statis dari folder frontend/
 */

const fs   = require('fs');
const path = require('path');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
};

const FRONTEND_DIR = path.join(__dirname, '../../frontend');

function serveStatic(req, res) {
  // Default ke index.html
  let urlPath = req.url === '/' ? '/index.html' : req.url;

  // Buang query string
  urlPath = urlPath.split('?')[0];

  const filePath = path.join(FRONTEND_DIR, urlPath);
  const ext      = path.extname(filePath);
  const mime     = MIME[ext] || 'text/plain';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      // Fallback ke index.html untuk SPA routing
      const indexPath = path.join(FRONTEND_DIR, 'index.html');
      fs.readFile(indexPath, (err2, indexData) => {
        if (err2) {
          res.writeHead(404, { 'Content-Type': 'text/plain' });
          res.end('404 Not Found');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(indexData);
      });
      return;
    }
    res.writeHead(200, { 'Content-Type': mime });
    res.end(data);
  });
}

module.exports = { serveStatic };
