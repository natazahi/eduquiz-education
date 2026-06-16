/**
 * js/quiz.js
 * Engine kuis: timer, soal, skor, feedback, submit hasil
 */

const Quiz = {
  LETTERS: ['A','B','C','D'],
  CIRC:    2 * Math.PI * 18,   // keliling lingkaran SVG r=18

  begin() {
    State.quizActive = true;
    State.reset();
    Security.fullscreen();
    UI.show('screen-quiz');
    this.renderQ();
  },

  renderQ() {
    const q     = State.activeQuiz.questions[State.currentQ];
    const total = State.activeQuiz.questions.length;

    document.getElementById('qCounter').textContent  = `${State.currentQ+1} / ${total}`;
    document.getElementById('qNum').textContent      = State.currentQ+1;
    document.getElementById('qSubject').textContent  = State.activeQuiz.subject;
    document.getElementById('qProgress').style.width = (State.currentQ/total*100)+'%';
    document.getElementById('qText').textContent     = q.text;
    document.getElementById('feedbackBar').style.display = 'none';

    document.getElementById('ansGrid').innerHTML = q.options.map((opt,i) => `
      <button class="ans-btn" onclick="Quiz.pick(${i})">
        <span class="ans-letter">${this.LETTERS[i]}</span>${opt}
      </button>`).join('');

    this._startTimer();
  },

  _startTimer() {
    clearInterval(State.timer);
    const total = State.activeQuiz.timePerQ;
    State.timerVal = total;
    const arc = document.getElementById('timerArc');

    const tick = () => {
      document.getElementById('timerNum').textContent = State.timerVal;
      arc.style.strokeDashoffset = this.CIRC * (1 - State.timerVal/total);
      arc.style.stroke = State.timerVal <= 5 ? '#F43F5E' : 'url(#timerGrad)';
      if (State.timerVal <= 0) { clearInterval(State.timer); this.pick(-1); return; }
      State.timerVal--;
    };
    tick();
    State.timer = setInterval(tick, 1000);
  },

  pick(chosen) {
    clearInterval(State.timer);
    const correct = State.activeQuiz.questions[State.currentQ].correct;
    State.userAnswers.push(chosen);

    if (chosen === correct) {
      const pts = Math.max(50, Math.round((State.timerVal / State.activeQuiz.timePerQ) * 1000));
      State.score += pts;
    }
    this._feedback(chosen, correct);
  },

  _feedback(chosen, correct) {
    document.querySelectorAll('.ans-btn').forEach((b,i) => {
      b.disabled = true;
      if (i === correct) b.classList.add('correct');
      else if (i === chosen) b.classList.add('wrong');
      const l = b.querySelector('.ans-letter');
      if (i === correct)     l.style.background = 'var(--green)';
      else if (i === chosen) l.style.background = 'var(--red)';
    });

    const ok  = chosen === correct;
    const fb  = document.getElementById('feedbackBar');
    fb.style.display = 'block';
    fb.className = ok ? 'feedback correct' : 'feedback wrong';
    fb.textContent  = ok
      ? '✅ Jawaban Benar! Keren!'
      : chosen === -1
        ? '⏰ Waktu Habis! Perhatikan jawaban benar.'
        : '❌ Kurang Tepat. Perhatikan jawaban benar.';

    if (ok) UI.confetti();

    setTimeout(() => {
      State.currentQ++;
      if (State.currentQ < State.activeQuiz.questions.length) this.renderQ();
      else this._showResult();
    }, 1800);
  },

  async _showResult() {
    State.quizActive = false;
    Security.exitFullscreen();
    clearInterval(State.timer);

    // Submit hasil ke backend
    await Api.submitResult(
      State.sessionCode,
      State.studentName,
      State.score,
      State.userAnswers,
    );

    const qs      = State.activeQuiz.questions;
    const correct = State.userAnswers.filter((a,i)=>a===qs[i].correct).length;
    const wrong   = State.userAnswers.filter((a,i)=>a!==-1&&a!==qs[i].correct).length;
    const skipped = State.userAnswers.filter(a=>a===-1).length;
    const pct     = Math.round(correct/qs.length*100);

    document.getElementById('resEmoji').textContent  = pct>=80?'🏆':pct>=60?'🎉':pct>=40?'📚':'💪';
    document.getElementById('resScore').textContent  = State.score.toLocaleString();
    document.getElementById('resBreakdown').innerHTML = `
      <div class="bk-box"><div class="bk-val" style="color:var(--green)">${correct}</div><div class="bk-lbl">Benar</div></div>
      <div class="bk-box"><div class="bk-val" style="color:var(--red)">${wrong}</div><div class="bk-lbl">Salah</div></div>
      <div class="bk-box"><div class="bk-val" style="color:var(--yellow)">${skipped}</div><div class="bk-lbl">Terlewat</div></div>`;

    // Ambil leaderboard dari backend
    try {
      const poll = await Api.pollSession(State.sessionCode);
      if (poll.success) UI.renderLeaderboard('leaderboard', poll.data.participants);
    } catch { /* session mungkin sudah tutup */ }

    UI.show('screen-result');
    UI.confetti();
  },
};
