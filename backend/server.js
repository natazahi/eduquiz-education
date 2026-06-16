/**
 * server.js — EduQuiz Backend Entry Point
 * Jalankan: node server.js
 * Tidak perlu install dependency apapun (pure Node.js built-in)
 */

const http = require('http');
const path = require('path');
const { router } = require('./routes/index');
const { serveStatic } = require('./middleware/static');
const { logger } = require('./middleware/logger');
const { corsHeaders } = require('./middleware/cors');

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  // 1. CORS
  corsHeaders(req, res);
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  // 2. Log request
  logger(req);

  // 3. Parse body untuk POST/PUT
  let body = '';
  req.on('data', chunk => { body += chunk.toString(); });
  req.on('end', () => {
    try {
      req.body = body ? JSON.parse(body) : {};
    } catch {
      req.body = {};
    }

    // 4. API routes (/api/...)
    if (req.url.startsWith('/api/')) {
      router(req, res);
      return;
    }

    // 5. Static files (frontend)
    serveStatic(req, res);
  });
});

server.listen(PORT, () => {
  console.log('');
  console.log('  ⚡ EduQuiz Server berjalan!');
  console.log(`  🌐 Buka browser: http://localhost:${PORT}`);
  console.log(`  📡 API endpoint: http://localhost:${PORT}/api`);
  console.log('');
  console.log('  PIN Guru default : 4913');
  console.log('  Tekan Ctrl+C untuk berhenti.');
  console.log('');
});
