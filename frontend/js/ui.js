/**
 * js/ui.js
 * Semua utilitas tampilan: screen routing, toast, confetti, background
 */

const UI = {

  // ── Screen Router ──────────────────────
  show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
  },

  // ── Toast ──────────────────────────────
  _toastTimer: null,
  toast(msg, type = 'info', dur = 2800) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.className   = `toast-${type} show`;
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove('show'), dur);
  },
  toastOk(msg)   { this.toast('✅ ' + msg, 'ok'); },
  toastErr(msg)  { this.toast('❌ ' + msg, 'err'); },
  toastWarn(msg) { this.toast('⚠️ ' + msg, 'warn'); },

  // ── Loading overlay ────────────────────
  loading(show) {
    document.getElementById('loadingOverlay').classList.toggle('active', show);
  },

  // ── Lock Overlay ───────────────────────
  showLock() { document.getElementById('lockOverlay').classList.add('active'); },
  hideLock()  { document.getElementById('lockOverlay').classList.remove('active'); },

  // ── Leaderboard ────────────────────────
  renderLeaderboard(id, participants) {
    const medals = ['🥇','🥈','🥉'];
    const sorted = [...participants].sort((a,b) => b.score - a.score);
    const el     = document.getElementById(id);
    el.innerHTML = sorted.length
      ? sorted.map((p,i) => `
          <div class="lb-row ${i < 3 ? 'rank'+(i+1) : ''}">
            <div class="lb-rank">${medals[i] || i+1}</div>
            <div class="lb-name">${p.name}${p.name===State.studentName?' <span class="you-tag">(Kamu)</span>':''}</div>
            <div class="lb-score">${(p.score||0).toLocaleString()} pts</div>
          </div>`)
        .join('')
      : '<p class="text-soft text-center" style="padding:20px">Belum ada data</p>';
  },

  // ── Confetti ───────────────────────────
  confetti() {
    const c   = document.getElementById('confettiCanvas');
    c.width   = innerWidth;
    c.height  = innerHeight;
    const ctx = c.getContext('2d');
    const cols = ['#7C3AED','#EC4899','#06B6D4','#10B981','#FBBF24','#F97316','#A855F7','#34D399'];
    let pcs   = Array.from({length:140}, () => ({
      x: Math.random()*innerWidth, y: -30,
      r: Math.random()*7+3,
      c: cols[Math.floor(Math.random()*cols.length)],
      rot: Math.random()*360, vx: (Math.random()-.5)*5,
      vy: Math.random()*7+3, vrot: (Math.random()-.5)*10,
    }));
    let f=0;
    const loop = () => {
      ctx.clearRect(0,0,innerWidth,innerHeight);
      pcs.forEach(p=>{
        p.x+=p.vx; p.y+=p.vy; p.rot+=p.vrot;
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
        ctx.fillStyle=p.c; ctx.fillRect(-p.r,-p.r/2,p.r*2,p.r);
        ctx.restore();
      });
      pcs = pcs.filter(p=>p.y<innerHeight+20);
      if(++f<160&&pcs.length) requestAnimationFrame(loop);
      else ctx.clearRect(0,0,innerWidth,innerHeight);
    };
    loop();
  },

  // ── Animated Background ────────────────
  initBg() {
    const c   = document.getElementById('bgCanvas');
    const ctx = c.getContext('2d');
    let W, H;
    const resize = () => { W=c.width=innerWidth; H=c.height=innerHeight; };
    resize(); addEventListener('resize', resize);
    const pts = Array.from({length:55}, ()=>({
      x:Math.random()*2000, y:Math.random()*1200,
      r:Math.random()*1.8+.4,
      vx:(Math.random()-.5)*.22, vy:(Math.random()-.5)*.22,
      a:Math.random(),
    }));
    const draw = () => {
      ctx.clearRect(0,0,W,H);
      pts.forEach(p=>{
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0)p.x=W; if(p.x>W)p.x=0;
        if(p.y<0)p.y=H; if(p.y>H)p.y=0;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=`rgba(124,58,237,${p.a*.3})`; ctx.fill();
      });
      requestAnimationFrame(draw);
    };
    draw();
  },
};
