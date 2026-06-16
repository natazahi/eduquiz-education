/**
 * js/auth.js
 * PIN keypad dan autentikasi guru via API
 */

const Auth = {
  pinBuffer: '',

  buildKeypad() {
    this.pinBuffer = '';
    document.getElementById('teacherPinError').textContent = '';
    const kp = document.getElementById('teacherKeypad');
    kp.innerHTML = '';
    [1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].forEach(k => {
      const b = document.createElement('button');
      b.className   = 'pin-key';
      b.textContent = k;
      b.onclick     = () => this.press(k);
      kp.appendChild(b);
    });
    this.updateDots(0);
  },

  press(k) {
    document.getElementById('teacherPinError').textContent = '';
    if (k === '⌫') this.pinBuffer = this.pinBuffer.slice(0,-1);
    else if (k === '✓') { this.verify(); return; }
    else if (this.pinBuffer.length < 4) this.pinBuffer += k;
    this.updateDots(this.pinBuffer.length);
    if (this.pinBuffer.length === 4) this.verify();
  },

  updateDots(n) {
    document.querySelectorAll('#teacherPinDots .pin-dot').forEach((d,i) =>
      d.classList.toggle('filled', i < n));
  },

  async verify() {
    if (this.pinBuffer.length < 4) return;
    UI.loading(true);
    try {
      const res = await Api.verifyPin(this.pinBuffer);
      if (res.success) {
        State.role = 'teacher';
        await Dashboard.load();
        UI.show('screen-teacher-dash');
      } else {
        document.getElementById('teacherPinError').textContent = '❌ ' + res.message;
        this.pinBuffer = '';
        this.updateDots(0);
      }
    } catch {
      document.getElementById('teacherPinError').textContent = '❌ Gagal menghubungi server.';
      this.pinBuffer = '';
      this.updateDots(0);
    } finally {
      UI.loading(false);
    }
  },
};
