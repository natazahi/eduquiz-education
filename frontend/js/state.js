/**
 * js/state.js
 * State global aplikasi — satu sumber kebenaran
 */

const State = {
  role:         null,       // 'teacher' | 'student'
  activeQuiz:   null,       // objek quiz yang sedang dimainkan
  sessionCode:  null,       // 6 digit kode sesi
  studentName:  '',
  quizActive:   false,      // true saat murid sedang mengerjakan soal
  currentQ:     0,
  timerVal:     30,
  timer:        null,
  pollRef:      null,
  userAnswers:  [],
  score:        0,

  reset() {
    this.currentQ     = 0;
    this.timerVal     = 30;
    this.userAnswers  = [];
    this.score        = 0;
    clearInterval(this.timer);
    clearInterval(this.pollRef);
  },
};
