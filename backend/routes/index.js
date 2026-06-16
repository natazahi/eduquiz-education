/**
 * routes/index.js
 * Router utama — dispatch request ke handler yang sesuai
 *
 * Pola URL:  /api/[resource]/[id?]/[action?]
 * Contoh:    /api/quizzes
 *            /api/quizzes/q-123
 *            /api/sessions/482910/join
 */

const { handleAuth }     = require('./auth');
const { handleQuizzes }  = require('./quizzes');
const { handleSessions } = require('./sessions');
const { notFound }       = require('../middleware/response');

function router(req, res) {
  // Parse URL: /api/quizzes/abc/start → ['', 'api', 'quizzes', 'abc', 'start']
  const parts = req.url.split('?')[0].split('/');
  const resource = parts[2]; // 'quizzes' | 'sessions' | 'auth'

  switch (resource) {
    case 'auth':     handleAuth(req, res, parts);     break;
    case 'quizzes':  handleQuizzes(req, res, parts);  break;
    case 'sessions': handleSessions(req, res, parts); break;
    default:         notFound(res, `Resource '${resource}' tidak ditemukan`);
  }
}

module.exports = { router };
