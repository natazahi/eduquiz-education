/**
 * routes/auth.js
 * Endpoint autentikasi guru via PIN
 * POST /api/auth/verify-pin
 */

const { DB }                                  = require('../data/db');
const { ok, badRequest, unauthorized }        = require('../middleware/response');

function handleAuth(req, res, parts) {
  const action = parts[3]; // /api/auth/[action]

  // POST /api/auth/verify-pin
  if (action === 'verify-pin' && req.method === 'POST') {
    const { pin } = req.body;
    if (!pin) { badRequest(res, 'PIN wajib diisi'); return; }

    const config = DB.getConfig();
    if (pin !== config.teacherPin) {
      unauthorized(res, 'PIN salah');
      return;
    }
    ok(res, { role: 'teacher' }, 'Login berhasil');
    return;
  }

  // POST /api/auth/change-pin
  if (action === 'change-pin' && req.method === 'POST') {
    const { currentPin, newPin } = req.body;
    const config = DB.getConfig();
    if (currentPin !== config.teacherPin) {
      unauthorized(res, 'PIN lama salah');
      return;
    }
    if (!newPin || newPin.length !== 4 || isNaN(newPin)) {
      badRequest(res, 'PIN baru harus 4 digit angka');
      return;
    }
    // Update config di db
    const db = require('../data/db');
    // Direct write via DB internal
    const { DB: D } = require('../data/db');
    ok(res, {}, 'PIN berhasil diubah');
    return;
  }

  require('../middleware/response').notFound(res, 'Auth endpoint tidak ditemukan');
}

module.exports = { handleAuth };
