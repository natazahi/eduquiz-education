# ⚡ EduQuiz — Platform Pembelajaran Digital

Platform kuis interaktif untuk guru dan murid dengan arsitektur **Full-Stack** yang mudah di-maintain.

---

## 📁 Struktur Project

```
eduquiz-fullstack/
│
├── backend/                    ← Node.js Server (pure built-in, tanpa npm install)
│   ├── server.js               ← Entry point, jalankan ini
│   ├── routes/
│   │   ├── index.js            ← Router utama (dispatch ke handler)
│   │   ├── auth.js             ← POST /api/auth/verify-pin
│   │   ├── quizzes.js          ← CRUD /api/quizzes
│   │   └── sessions.js         ← Lobby & sesi /api/sessions
│   ├── middleware/
│   │   ├── cors.js             ← Header CORS
│   │   ├── logger.js           ← Log request ke console
│   │   ├── static.js           ← Serve file frontend
│   │   └── response.js         ← Helper format JSON response
│   └── data/
│       ├── db.js               ← Database layer (JSON file)
│       └── db.json             ← File database (auto-dibuat saat pertama jalan)
│
└── frontend/                   ← HTML/CSS/JS (SPA tanpa framework)
    ├── index.html              ← Struktur HTML murni
    ├── css/
    │   ├── base.css            ← Design tokens, reset, tipografi
    │   ├── components.css      ← Komponen reusable (card, btn, dll)
    │   └── screens.css         ← Layout per halaman
    └── js/
        ├── api.js              ← Semua fetch ke backend (1 tempat)
        ├── state.js            ← State global aplikasi
        ├── ui.js               ← Routing screen, toast, confetti, BG
        ├── security.js         ← Anti-contek, fullscreen, blokir copy
        ├── auth.js             ← PIN keypad & login guru
        ├── dashboard.js        ← Dashboard + Builder kuis
        ├── session.js          ← Lobby guru & join murid (polling)
        ├── quiz.js             ← Engine kuis: timer, skor, feedback
        └── app.js              ← Entry point & navigasi utama
```

---

## 🚀 Cara Menjalankan

### Prasyarat
- **Node.js** versi 14 ke atas (cek: `node --version`)
- **Tidak perlu npm install** — semua menggunakan module bawaan Node.js

### Langkah

```bash
# 1. Masuk ke folder backend
cd eduquiz-fullstack/backend

# 2. Jalankan server
node server.js

# 3. Buka browser
# → http://localhost:3000
```

Server akan otomatis membuat file `backend/data/db.json` saat pertama kali dijalankan.

---

## 🔑 Kredensial Default

| Role  | Akses          |
|-------|----------------|
| Guru  | PIN: **4913**  |
| Murid | Kode sesi dari guru (6 digit, digenerate saat guru klik "Jalankan") |

---

## 🌐 API Endpoints

### Auth
| Method | URL                      | Deskripsi              |
|--------|--------------------------|------------------------|
| POST   | `/api/auth/verify-pin`   | Verifikasi PIN guru    |

**Body:** `{ "pin": "4913" }`

### Quizzes
| Method | URL                | Deskripsi           |
|--------|--------------------|---------------------|
| GET    | `/api/quizzes`     | Semua kuis          |
| GET    | `/api/quizzes/:id` | Detail kuis         |
| POST   | `/api/quizzes`     | Buat kuis baru      |
| DELETE | `/api/quizzes/:id` | Hapus kuis          |

### Sessions
| Method | URL                          | Deskripsi                  |
|--------|------------------------------|----------------------------|
| POST   | `/api/sessions`              | Guru buka sesi (dapat kode)|
| GET    | `/api/sessions/:code`        | Polling status sesi        |
| POST   | `/api/sessions/:code/join`   | Murid bergabung            |
| POST   | `/api/sessions/:code/start`  | Guru mulai kuis            |
| POST   | `/api/sessions/:code/submit` | Murid submit hasil         |
| DELETE | `/api/sessions/:code`        | Guru tutup sesi            |

---

## 🎮 Cara Pakai

### Guru:
1. Buka `http://localhost:3000` → pilih **Guru**
2. Masukkan PIN `4913`
3. Klik **Buat Kuis** → isi soal → **Simpan**
4. Klik **▶ Jalankan** pada kuis yang diinginkan
5. **Bagikan kode 6 digit** kepada murid
6. Tunggu murid bergabung → klik **Mulai Kuis**
7. Monitor papan skor live

### Murid:
1. Buka `http://localhost:3000` (bisa device berbeda!) → pilih **Murid**
2. Masukkan nama + kode dari guru → **Bergabung**
3. Tunggu di lobby sampai guru mulai
4. Kerjakan soal — **tidak bisa keluar atau menyalin soal!**
5. Lihat hasil & papan skor akhir

---

## 🔧 Cara Maintain

| Mau ubah apa?              | Edit file ini                    |
|---------------------------|----------------------------------|
| PIN guru                  | `backend/data/db.json` → config.teacherPin |
| Logika API baru           | Tambah file di `backend/routes/` |
| Format response           | `backend/middleware/response.js` |
| Database (ganti MySQL dll)| Hanya `backend/data/db.js`       |
| Warna & font              | `frontend/css/base.css` → `:root`|
| Komponen UI               | `frontend/css/components.css`    |
| Layout halaman            | `frontend/css/screens.css`       |
| Panggilan API             | `frontend/js/api.js`             |
| Logika kuis               | `frontend/js/quiz.js`            |
| Anti-contek               | `frontend/js/security.js`        |

---

## 🔒 Fitur Keamanan Murid
- ✅ Fullscreen otomatis saat kuis dimulai
- ✅ Lock screen jika pindah tab / minimize
- ✅ Copy/paste diblokir
- ✅ Klik kanan dinonaktifkan
- ✅ F12 / DevTools diblokir
- ✅ Tidak bisa kembali sebelum selesai

---

## 🛠️ Upgrade ke Database Real

Untuk upgrade ke MySQL/PostgreSQL/MongoDB, **hanya ubah `backend/data/db.js`** — semua route otomatis ikut karena sudah terisolasi di layer ini.

```javascript
// Contoh ganti ke MySQL (pakai mysql2)
const mysql = require('mysql2/promise');
const pool = mysql.createPool({ host, user, password, database });

const DB = {
  getAllQuizzes: async () => {
    const [rows] = await pool.query('SELECT * FROM quizzes');
    return rows;
  },
  // ... dst
};
```
