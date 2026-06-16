/**
 * data/db.js
 * Database sederhana berbasis file JSON
 * Bisa diganti dengan MySQL/MongoDB di masa depan
 * dengan hanya mengubah file ini saja
 */

const fs   = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'db.json');

// ── Schema awal kalau db.json belum ada ──
const DEFAULT_DB = {
  quizzes: [
    {
      id: 'demo-001',
      title: 'Matematika Dasar',
      subject: 'Matematika',
      timePerQ: 20,
      createdAt: new Date().toISOString(),
      questions: [
        { text: 'Berapa hasil dari 7 × 8?', options: ['54','56','58','60'], correct: 1 },
        { text: 'Bilangan prima antara 10 dan 20 adalah...', options: ['11 dan 17','12 dan 18','13 dan 15','11 dan 15'], correct: 0 },
        { text: 'Jika x = 5, berapa nilai dari 3x + 2?', options: ['15','17','16','18'], correct: 1 },
        { text: 'Luas persegi dengan sisi 9 cm adalah...', options: ['72 cm²','81 cm²','36 cm²','18 cm²'], correct: 1 },
      ],
    },
    {
      id: 'demo-002',
      title: 'IPA — Tata Surya',
      subject: 'IPA',
      timePerQ: 30,
      createdAt: new Date().toISOString(),
      questions: [
        { text: 'Planet yang paling dekat dengan Matahari adalah...', options: ['Venus','Bumi','Merkurius','Mars'], correct: 2 },
        { text: 'Berapa jumlah planet dalam tata surya kita?', options: ['7','8','9','10'], correct: 1 },
        { text: 'Planet terbesar dalam tata surya adalah...', options: ['Saturnus','Uranus','Neptunus','Jupiter'], correct: 3 },
      ],
    },
  ],
  sessions: {},   // { [code]: { quiz, status, participants, startedAt } }
  config: {
    teacherPin: '4913',
  },
};

// ── Read db.json ──
function read() {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    // File belum ada → buat dengan data default
    write(DEFAULT_DB);
    return DEFAULT_DB;
  }
}

// ── Write ke db.json ──
function write(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// ── Helper CRUD ──
const DB = {
  // Config
  getConfig: () => read().config,

  // Quizzes
  getAllQuizzes: () => read().quizzes,
  getQuiz: (id) => read().quizzes.find(q => q.id === id),
  addQuiz: (quiz) => {
    const db = read();
    db.quizzes.push(quiz);
    write(db);
    return quiz;
  },
  deleteQuiz: (id) => {
    const db = read();
    db.quizzes = db.quizzes.filter(q => q.id !== id);
    write(db);
  },

  // Sessions
  getSession: (code) => read().sessions[code] || null,
  getAllSessions: () => read().sessions,
  setSession: (code, data) => {
    const db = read();
    db.sessions[code] = data;
    write(db);
  },
  updateSession: (code, patch) => {
    const db = read();
    if (!db.sessions[code]) return;
    db.sessions[code] = { ...db.sessions[code], ...patch };
    write(db);
  },
  deleteSession: (code) => {
    const db = read();
    delete db.sessions[code];
    write(db);
  },

  // Participant dalam sesi
  addParticipant: (code, name) => {
    const db  = read();
    const ses = db.sessions[code];
    if (!ses) return false;
    const exists = ses.participants.find(p => p.name === name);
    if (!exists) {
      ses.participants.push({ name, score: 0, done: false });
      write(db);
    }
    return true;
  },
  updateParticipant: (code, name, patch) => {
    const db  = read();
    const ses = db.sessions[code];
    if (!ses) return;
    const idx = ses.participants.findIndex(p => p.name === name);
    if (idx !== -1) {
      ses.participants[idx] = { ...ses.participants[idx], ...patch };
      write(db);
    }
  },
};

module.exports = { DB };
