// engine.js - canvas, input, particles, screen shake
const cv = document.getElementById('game');
const g = cv.getContext('2d');
let W = 0, H = 0, dpr = 1;

function fit() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  W = cv.clientWidth;
  H = cv.clientHeight;
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
}
window.addEventListener('resize', fit);
fit();

const TAU = Math.PI * 2;
const R = Math.random;
const rand = (a, b) => a + R() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// shortest signed angle from a to b
function angDiff(a, b) {
  let d = (b - a + Math.PI) % TAU;
  if (d < 0) d += TAU;
  return d - Math.PI;
}

// the arc points at the pointer, wherever it is around the core
const input = { a: -Math.PI / 2, fire: false };
function aim(e) {
  const r = cv.getBoundingClientRect();
  input.a = Math.atan2(e.clientY - r.top - H / 2, e.clientX - r.left - W / 2);
}
cv.addEventListener('pointermove', aim);
cv.addEventListener('pointerdown', function (e) { aim(e); input.fire = true; });
window.addEventListener('keydown', function (e) {
  if (e.key === ' ' || e.key === 'Enter') { input.fire = true; e.preventDefault(); }
});

// particles
const parts = [];
function burst(x, y, n, col, spd, size) {
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, s = rand(spd * 0.25, spd);
    parts.push({
      x: x, y: y,
      vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      life: 1, decay: rand(0.7, 2), col: col, size: size * rand(0.6, 1.5)
    });
  }
}
function stepParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.life -= dt * p.decay;
    if (p.life <= 0) parts.splice(i, 1);
  }
}
function drawParts() {
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    g.globalAlpha = clamp(p.life, 0, 1);
    g.fillStyle = p.col;
    g.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

// screen shake
const shake = { m: 0 };
function kick(m) { shake.m = Math.min(28, shake.m + m); }

function begin() {
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = '#05070b';
  g.fillRect(0, 0, W, H);
  if (shake.m > 0.3) g.translate(rand(-shake.m, shake.m), rand(-shake.m, shake.m));
}

function glow(x, y, r, col) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, col);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}
