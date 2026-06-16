/**
 * js/session.js
 * Manajemen sesi: guru buka → murid join → kuis mulai
 * Komunikasi real-time via polling ke backend API
 */

const Session = {

  /* ───── TEACHER ───── */

  async teacherActivate(quizId) {
    UI.loading(true);
    const res = await Api.createSession(quizId);
    UI.loading(false);
    if (!res.success) { UI.toastErr(res.message); return; }

    State.sessionCode = res.data.code;
    State.activeQuiz  = null; // akan di-fetch saat start

    document.getElementById('sessionTitle').textContent = res.data.quiz.title;
    document.getElementById('sessionCode').textContent  = res.data.code;
    document.getElementById('waitingList').innerHTML    = '';
    document.getElementById('waitingCount').textContent = 'Belum ada murid yang bergabung';

    UI.show('screen-session');
    this._pollLobby();
  },

  _pollLobby() {
    clearInterval(State.pollRef);
    State.pollRef = setInterval(async () => {
      const res = await Api.pollSession(State.sessionCode);
      if (!res.success) return;
      const { participants } = res.data;
      const n = participants.length;
      document.getElementById('waitingCount').textContent =
        n ? `${n} murid sudah bergabung` : 'Belum ada murid yang bergabung';
      document.getElementById('waitingList').innerHTML =
        participants.map(p => `<span class="participant-chip">🟢 ${p.name}</span>`).join('');
    }, 2000);
  },

  async teacherStart() {
    const s = await Api.pollSession(State.sessionCode);
    if (!s.success || !s.data.participants.length) {
      UI.toastWarn('Belum ada murid yang bergabung!'); return;
    }
    clearInterval(State.pollRef);
    UI.loading(true);
    const res = await Api.startSession(State.sessionCode);
    UI.loading(false);
    if (!res.success) { UI.toastErr(res.message); return; }
    this._openMonitor();
  },

  async teacherCancel() {
    clearInterval(State.pollRef);
    await Api.closeSession(State.sessionCode);
    State.sessionCode = null;
    UI.show('screen-teacher-dash');
  },

  _openMonitor() {
    document.getElementById('monTitle').textContent = document.getElementById('sessionTitle').textContent;
    UI.show('screen-monitor');
    clearInterval(State.pollRef);
    State.pollRef = setInterval(() => this.refreshMonitor(), 2500);
  },

  async refreshMonitor() {
    const res = await Api.pollSession(State.sessionCode);
    if (!res.success) return;
    const { participants, participantCount } = res.data;
    document.getElementById('monParticipants').textContent = `${participantCount} peserta`;
    UI.renderLeaderboard('monLeaderboard', participants);
  },

  /* ───── STUDENT ───── */

  async studentJoin() {
    const name = document.getElementById('studentName').value.trim();
    const code = document.getElementById('joinCode').value.trim();
    const err  = document.getElementById('joinError');
    err.textContent = '';

    if (!name)          { err.textContent = 'Masukkan namamu terlebih dahulu.'; return; }
    if (code.length!==6){ err.textContent = 'Kode kuis harus 6 digit angka.';   return; }

    UI.loading(true);
    const res = await Api.joinSession(code, name);
    UI.loading(false);

    if (!res.success) { err.textContent = '❌ ' + res.message; return; }

    State.studentName = name;
    State.sessionCode = code;
    document.getElementById('waitName').textContent  = name;
    document.getElementById('waitTitle').textContent = res.data.quizTitle;
    UI.show('screen-student-wait');

    // Poll sampai guru start
    clearInterval(State.pollRef);
    State.pollRef = setInterval(async () => {
      const poll = await Api.pollSession(code);
      if (!poll.success) {
        clearInterval(State.pollRef);
        UI.toastErr('Sesi tidak ditemukan atau sudah ditutup.');
        UI.show('screen-student-join');
        return;
      }
      if (poll.data.status === 'started') {
        clearInterval(State.pollRef);
        State.activeQuiz = poll.data.quiz;
        Quiz.begin();
      }
      if (poll.data.status === 'ended') {
        clearInterval(State.pollRef);
        UI.toastWarn('Sesi telah ditutup oleh guru.');
        UI.show('screen-student-join');
      }
    }, 2000);
  },
};
