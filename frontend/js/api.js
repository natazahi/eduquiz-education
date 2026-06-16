/**
 * js/api.js
 * Semua komunikasi dengan backend ada di sini.
 * Kalau URL backend berubah, cukup ubah BASE_URL saja.
 */

const API_BASE = window.location.origin + '/api';

const Api = {

  // ── Helper ──────────────────────────────
  async _fetch(method, path, body = null) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (body) opts.body = JSON.stringify(body);

    const res  = await fetch(API_BASE + path, opts);
    const data = await res.json();
    return data; // { success, message, data }
  },

  get:    (path)        => Api._fetch('GET',    path),
  post:   (path, body)  => Api._fetch('POST',   path, body),
  delete: (path)        => Api._fetch('DELETE', path),

  // ── Auth ─────────────────────────────────
  verifyPin:  (pin)              => Api.post('/auth/verify-pin', { pin }),

  // ── Quizzes ──────────────────────────────
  getQuizzes: ()                 => Api.get('/quizzes'),
  getQuiz:    (id)               => Api.get(`/quizzes/${id}`),
  createQuiz: (data)             => Api.post('/quizzes', data),
  deleteQuiz: (id)               => Api.delete(`/quizzes/${id}`),

  // ── Sessions ─────────────────────────────
  createSession:  (quizId)       => Api.post('/sessions', { quizId }),
  pollSession:    (code)         => Api.get(`/sessions/${code}`),
  joinSession:    (code, name)   => Api.post(`/sessions/${code}/join`, { name }),
  startSession:   (code)         => Api.post(`/sessions/${code}/start`),
  submitResult:   (code, name, score, answers) =>
    Api.post(`/sessions/${code}/submit`, { name, score, answers }),
  closeSession:   (code)         => Api.delete(`/sessions/${code}`),
};
