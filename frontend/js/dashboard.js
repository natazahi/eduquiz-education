/**
 * js/dashboard.js
 * Dashboard guru: tampil daftar kuis + builder
 */

/* ════════════════ DASHBOARD ════════════════ */
const Dashboard = {
  quizzes: [],

  async load() {
    UI.loading(true);
    try {
      const res = await Api.getQuizzes();
      this.quizzes = res.success ? res.data.quizzes : [];
      this.render();
    } catch {
      UI.toastErr('Gagal memuat kuis dari server.');
    } finally {
      UI.loading(false);
    }
  },

  render() {
    // Stats
    const totalQ = this.quizzes.reduce((s,q) => s+(q.questionCount||0), 0);
    document.getElementById('dashStats').innerHTML = `
      <div class="stat-box s1">
        <div class="stat-val grad-text">${this.quizzes.length}</div>
        <div class="stat-lbl">Total Kuis</div>
      </div>
      <div class="stat-box s2">
        <div class="stat-val" style="background:var(--grad-cyan);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">${totalQ}</div>
        <div class="stat-lbl">Total Soal</div>
      </div>
      <div class="stat-box s3">
        <div class="stat-val" style="background:var(--grad-yellow);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">4913</div>
        <div class="stat-lbl">PIN Guru</div>
      </div>`;

    // List
    const list = document.getElementById('quizList');
    list.innerHTML = this.quizzes.length
      ? this.quizzes.map(q => `
          <div class="quiz-item">
            <div class="qi-icon">📝</div>
            <div class="qi-info">
              <h3>${q.title}</h3>
              <div class="qi-meta mt-6">
                <span class="qi-tag">📚 ${q.subject}</span>
                <span class="qi-tag">❓ ${q.questionCount} soal</span>
                <span class="qi-tag">⏱ ${q.timePerQ}s/soal</span>
              </div>
            </div>
            <div class="qi-actions">
              <button class="btn btn-main btn-sm" onclick="Session.teacherActivate('${q.id}')">▶ Jalankan</button>
              <button class="btn btn-ghost btn-sm" style="color:var(--red);border-color:rgba(244,63,94,.3)"
                onclick="Dashboard.delete('${q.id}')">🗑</button>
            </div>
          </div>`)
        .join('')
      : `<div class="card text-center" style="max-width:100%">
           <p class="text-soft">Belum ada kuis. Buat kuis pertama kamu!</p>
         </div>`;
  },

  async delete(id) {
    if (!confirm('Yakin hapus kuis ini?')) return;
    UI.loading(true);
    const res = await Api.deleteQuiz(id);
    if (res.success) {
      UI.toastOk('Kuis dihapus!');
      await this.load();
    } else {
      UI.toastErr(res.message);
    }
    UI.loading(false);
  },
};

/* ════════════════ BUILDER ════════════════ */
const Builder = {
  questions: [],

  open() {
    this.questions = [this._blank()];
    document.getElementById('quizTitle').value = '';
    this._render();
    UI.show('screen-builder');
  },

  _blank() { return { text:'', options:['','','',''], correct:0 }; },

  addQ()       { this.questions.push(this._blank()); this._render(); },
  removeQ(i)   { this.questions.splice(i,1); this._render(); },

  _render() {
    document.getElementById('questionsWrap').innerHTML = this.questions.map((q,qi) => `
      <div class="q-block" style="max-width:760px">
        <span class="q-num-badge">Soal ${qi+1}</span>
        <div class="field" style="margin-top:14px">
          <label>Pertanyaan</label>
          <textarea placeholder="Tulis pertanyaan di sini..."
            onchange="Builder.questions[${qi}].text=this.value">${q.text}</textarea>
        </div>
        <label class="opt-heading">Pilihan Jawaban
          <span style="font-weight:400;text-transform:none;font-size:.78rem">(● = jawaban benar)</span>
        </label>
        <div class="options-grid">
          ${'ABCD'.split('').map((L,oi) => `
            <div class="opt-row">
              <input type="radio" name="cor_${qi}" ${q.correct===oi?'checked':''}
                onchange="Builder.questions[${qi}].correct=${oi}">
              <span class="opt-label">${L}</span>
              <input class="opt-input" type="text" placeholder="Pilihan ${L}"
                value="${q.options[oi]}"
                onchange="Builder.questions[${qi}].options[${oi}]=this.value">
            </div>`).join('')}
        </div>
        ${this.questions.length > 1
          ? `<button class="btn btn-ghost btn-sm" style="color:var(--red);border-color:rgba(244,63,94,.3);margin-top:12px"
               onclick="Builder.removeQ(${qi})">🗑 Hapus Soal</button>`
          : ''}
      </div>`).join('');
  },

  async save() {
    // Sync DOM → state
    document.querySelectorAll('#questionsWrap textarea').forEach((ta,i) => {
      if (this.questions[i]) this.questions[i].text = ta.value;
    });
    document.querySelectorAll('#questionsWrap .opt-input').forEach((inp,n) => {
      const qi=Math.floor(n/4), oi=n%4;
      if (this.questions[qi]) this.questions[qi].options[oi] = inp.value;
    });

    const title = document.getElementById('quizTitle').value.trim();
    if (!title) { UI.toastWarn('Judul kuis wajib diisi!'); return; }
    if (this.questions.some(q => !q.text.trim() || q.options.some(o=>!o.trim()))) {
      UI.toastWarn('Semua soal dan pilihan jawaban harus diisi!'); return;
    }

    UI.loading(true);
    const res = await Api.createQuiz({
      title,
      subject:   document.getElementById('quizSubject').value,
      timePerQ:  +document.getElementById('quizTime').value,
      questions: this.questions.map(q => ({...q, options:[...q.options]})),
    });
    UI.loading(false);

    if (res.success) {
      UI.toastOk('Kuis berhasil disimpan!');
      await Dashboard.load();
      UI.show('screen-teacher-dash');
    } else {
      UI.toastErr(res.message);
    }
  },
};
