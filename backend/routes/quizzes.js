/**
 * routes/quizzes.js
 * CRUD endpoint untuk kuis
 *
 * GET    /api/quizzes          → semua kuis
 * GET    /api/quizzes/:id      → detail kuis
 * POST   /api/quizzes          → buat kuis baru
 * DELETE /api/quizzes/:id      → hapus kuis
 */

const { DB }                                          = require('../data/db');
const { ok, created, badRequest, notFound, serverError } = require('../middleware/response');

function generateId() {
  return 'q-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
}

function handleQuizzes(req, res, parts) {
  const id = parts[3]; // /api/quizzes/[id]

  // GET /api/quizzes  → list semua
  if (!id && req.method === 'GET') {
    const quizzes = DB.getAllQuizzes().map(q => ({
      id: q.id, title: q.title, subject: q.subject,
      timePerQ: q.timePerQ, questionCount: q.questions.length,
      createdAt: q.createdAt,
    }));
    ok(res, { quizzes }, `${quizzes.length} kuis ditemukan`);
    return;
  }

  // GET /api/quizzes/:id → detail
  if (id && req.method === 'GET') {
    const quiz = DB.getQuiz(id);
    if (!quiz) { notFound(res, 'Kuis tidak ditemukan'); return; }
    ok(res, { quiz });
    return;
  }

  // POST /api/quizzes → buat baru
  if (!id && req.method === 'POST') {
    const { title, subject, timePerQ, questions } = req.body;

    if (!title || !subject || !timePerQ || !questions?.length) {
      badRequest(res, 'Field title, subject, timePerQ, dan questions wajib diisi');
      return;
    }
    // Validasi tiap soal
    for (const q of questions) {
      if (!q.text || !q.options || q.options.length !== 4 || q.correct === undefined) {
        badRequest(res, 'Setiap soal harus memiliki text, 4 options, dan correct index');
        return;
      }
    }

    const quiz = {
      id: generateId(),
      title: title.trim(),
      subject,
      timePerQ: parseInt(timePerQ),
      questions,
      createdAt: new Date().toISOString(),
    };

    DB.addQuiz(quiz);
    created(res, { quiz }, 'Kuis berhasil dibuat');
    return;
  }

  // DELETE /api/quizzes/:id
  if (id && req.method === 'DELETE') {
    const quiz = DB.getQuiz(id);
    if (!quiz) { notFound(res, 'Kuis tidak ditemukan'); return; }
    DB.deleteQuiz(id);
    ok(res, {}, 'Kuis berhasil dihapus');
    return;
  }

  notFound(res, 'Quiz endpoint tidak ditemukan');
}

module.exports = { handleQuizzes };
