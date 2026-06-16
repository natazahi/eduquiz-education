/**
 * routes/sessions.js
 * Manajemen sesi kuis (lobby, join, start, polling)
 *
 * POST   /api/sessions                   → guru buka sesi (generate kode)
 * GET    /api/sessions/:code             → polling status sesi
 * POST   /api/sessions/:code/join        → murid gabung sesi
 * POST   /api/sessions/:code/start       → guru mulai kuis
 * POST   /api/sessions/:code/submit      → murid submit hasil
 * DELETE /api/sessions/:code             → guru tutup sesi
 */

const { DB }                                          = require('../data/db');
const { ok, created, badRequest, notFound, serverError } = require('../middleware/response');

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function handleSessions(req, res, parts) {
  const code   = parts[3]; // /api/sessions/[code]
  const action = parts[4]; // /api/sessions/[code]/[action]

  // POST /api/sessions → guru buka sesi
  if (!code && req.method === 'POST') {
    const { quizId } = req.body;
    if (!quizId) { badRequest(res, 'quizId wajib diisi'); return; }

    const quiz = DB.getQuiz(quizId);
    if (!quiz) { notFound(res, 'Kuis tidak ditemukan'); return; }

    // Hapus sesi lama yang mungkin masih ada untuk quiz ini
    const allSessions = DB.getAllSessions();
    Object.keys(allSessions).forEach(c => {
      if (allSessions[c].quizId === quizId) DB.deleteSession(c);
    });

    const newCode = generateCode();
    DB.setSession(newCode, {
      code: newCode,
      quizId,
      quiz,                     // simpan full quiz biar murid bisa akses
      status: 'waiting',        // waiting | started | ended
      participants: [],
      startedAt: null,
      createdAt: new Date().toISOString(),
    });

    created(res, { code: newCode, quiz: { id: quiz.id, title: quiz.title } }, 'Sesi berhasil dibuat');
    return;
  }

  // GET /api/sessions/:code → polling status
  if (code && !action && req.method === 'GET') {
    const session = DB.getSession(code);
    if (!session) { notFound(res, 'Sesi tidak ditemukan atau sudah berakhir'); return; }

    // Kirim data sesi (tanpa soal lengkap kalau masih waiting, dengan soal kalau started)
    const data = {
      code: session.code,
      status: session.status,
      quizTitle: session.quiz.title,
      quizSubject: session.quiz.subject,
      participants: session.participants,
      participantCount: session.participants.length,
    };
    // Kalau sudah started, kirim quiz lengkap ke murid
    if (session.status === 'started') {
      data.quiz = session.quiz;
    }
    ok(res, data);
    return;
  }

  // POST /api/sessions/:code/join → murid gabung
  if (code && action === 'join' && req.method === 'POST') {
    const { name } = req.body;
    if (!name || !name.trim()) { badRequest(res, 'Nama wajib diisi'); return; }

    const session = DB.getSession(code);
    if (!session) { notFound(res, 'Kode kuis tidak valid atau sesi belum dibuka'); return; }
    if (session.status === 'ended') { badRequest(res, 'Sesi ini sudah berakhir'); return; }
    if (session.status === 'started') { badRequest(res, 'Kuis sudah dimulai, tidak bisa bergabung'); return; }

    DB.addParticipant(code, name.trim());

    ok(res, {
      name: name.trim(),
      quizTitle: session.quiz.title,
      status: session.status,
    }, 'Berhasil bergabung ke sesi');
    return;
  }

  // POST /api/sessions/:code/start → guru mulai
  if (code && action === 'start' && req.method === 'POST') {
    const session = DB.getSession(code);
    if (!session) { notFound(res, 'Sesi tidak ditemukan'); return; }
    if (session.participants.length === 0) {
      badRequest(res, 'Belum ada murid yang bergabung');
      return;
    }
    DB.updateSession(code, { status: 'started', startedAt: new Date().toISOString() });
    ok(res, { status: 'started' }, 'Kuis dimulai');
    return;
  }

  // POST /api/sessions/:code/submit → murid kirim hasil
  if (code && action === 'submit' && req.method === 'POST') {
    const { name, score, answers } = req.body;
    if (!name || score === undefined) { badRequest(res, 'name dan score wajib diisi'); return; }

    const session = DB.getSession(code);
    if (!session) { notFound(res, 'Sesi tidak ditemukan'); return; }

    DB.updateParticipant(code, name, { score, answers: answers || [], done: true });

    // Ambil leaderboard terkini
    const updated = DB.getSession(code);
    const leaderboard = [...updated.participants].sort((a,b) => b.score - a.score);

    ok(res, { leaderboard }, 'Hasil berhasil disimpan');
    return;
  }

  // DELETE /api/sessions/:code → guru tutup sesi
  if (code && !action && req.method === 'DELETE') {
    const session = DB.getSession(code);
    if (!session) { notFound(res, 'Sesi tidak ditemukan'); return; }
    DB.updateSession(code, { status: 'ended' });
    setTimeout(() => DB.deleteSession(code), 60000); // hapus setelah 1 menit
    ok(res, {}, 'Sesi ditutup');
    return;
  }

  notFound(res, 'Session endpoint tidak ditemukan');
}

module.exports = { handleSessions };
