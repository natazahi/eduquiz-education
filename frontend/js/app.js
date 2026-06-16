/**
 * js/app.js
 * Entry point — navigasi utama dan bootstrap
 */

const App = {
  goTeacher() { Auth.buildKeypad(); UI.show('screen-teacher-login'); },
  goStudent()  { UI.show('screen-student-join'); },
  logout()     { State.role=null; clearInterval(State.pollRef); UI.show('screen-landing'); },
  backToLanding() {
    State.quizActive = false;
    State.role       = null;
    clearInterval(State.pollRef);
    clearInterval(State.timer);
    UI.show('screen-landing');
  },
};

document.addEventListener('DOMContentLoaded', () => {
  Security.init();
  UI.initBg();
});
