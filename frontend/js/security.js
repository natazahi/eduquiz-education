/**
 * js/security.js
 * Anti-contek, fullscreen lock, blokir copy/paste/devtools
 */

const Security = {
  init() {
    document.addEventListener('copy', e => {
      if (!State.quizActive) return;
      e.preventDefault(); UI.toastErr('Copy dinonaktifkan selama kuis!');
    });
    document.addEventListener('cut', e => { if (State.quizActive) e.preventDefault(); });
    document.addEventListener('contextmenu', e => {
      if (!State.quizActive) return;
      e.preventDefault(); UI.toastErr('Klik kanan dinonaktifkan!');
    });
    document.addEventListener('keydown', e => {
      if (!State.quizActive) return;
      const b1 = ['F12','PrintScreen'];
      const b2 = ['s','u','p','a'];
      const b3 = ['i','j','c'];
      if (b1.includes(e.key) ||
          (e.ctrlKey&&!e.shiftKey&&b2.includes(e.key.toLowerCase())) ||
          (e.ctrlKey&&e.shiftKey&&b3.includes(e.key.toLowerCase()))) {
        e.preventDefault(); UI.toastErr('Shortcut ini diblokir!');
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (State.quizActive && document.hidden) UI.showLock();
    });
    document.addEventListener('fullscreenchange', () => {
      if (State.quizActive && !document.fullscreenElement) UI.showLock();
    });
    window.addEventListener('blur', () => {
      if (!State.quizActive) return;
      setTimeout(() => { if (!document.hasFocus()) UI.showLock(); }, 200);
    });
  },

  fullscreen()  {
    const el = document.documentElement;
    (el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || (()=>{})).call(el);
  },
  exitFullscreen() {
    (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document);
  },
  dismissLock() {
    UI.hideLock();
    this.fullscreen();
    UI.show('screen-quiz');
  },
};
