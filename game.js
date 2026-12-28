// game.js - the arc, the shards, the waves
const CORE = { x: 0, y: 0, r: 30 };
const ARC = { r: 160, a: -Math.PI / 2, half: 0.62, base: 0.62, cool: 0, boost: 0 };
const CD = 2.2;

const el = {
  score: document.getElementById('score'),
  wave: document.getElementById('wave'),
  combo: document.getElementById('combo'),
  pips: document.getElementById('pips').children,
  charge: document.querySelector('#charge i'),
  over: document.getElementById('over')
};

let enemies = [], score = 0, best = 0, combo = 0, comboT = 0, chain = 0;
let wave = 1, hp = 3, queue = 0, spawnT = 0, slow = 0, flash = 0, banner = 0;
let running = false, clock = 0, hitGlow = 0, tsec = 0;

function layout() {
  CORE.x = W / 2;
  CORE.y = H / 2;
  ARC.r = clamp(Math.min(W, H) * 0.33, 96, 240);
}
layout();
window.addEventListener('resize', layout);

function hud() {
  el.score.textContent = score;
  el.wave.textContent = 'wave ' + wave;
  for (let i = 0; i < el.pips.length; i++) el.pips[i].classList.toggle('on', i < hp);
  el.charge.style.transform = 'scaleX(' + (1 - ARC.cool / CD) + ')';
  el.combo.textContent = combo > 1 ? 'x' + combo : '';
  el.combo.classList.toggle('live', combo > 1);
}

function reset() {
  enemies.length = 0;
  parts.length = 0;
  score = 0; combo = 0; comboT = 0; chain = 0; hp = 3; wave = 0;
  queue = 0; slow = 0; flash = 0; banner = 0;
  ARC.a = -Math.PI / 2; ARC.half = ARC.base; ARC.cool = 0; ARC.boost = 0;
  el.over.classList.remove('show');
  running = true;
  nextWave();
  hud();
}

function nextWave() {
  wave++;
  queue = Math.min(3 + Math.round(wave * 2.2), 36);
  spawnT = 1.2;
  banner = 1.5;
  hud();
}

function spawn() {
  let a = rand(0, TAU);
  if (wave === 1) a = -Math.PI / 2 + rand(-0.95, 0.95);
  else if (wave === 2) a = -Math.PI / 2 + rand(-1.45, 1.45);
  const d = Math.min(W, H) * 0.58 + 70;
  const x = CORE.x + Math.cos(a) * d;
  const y = CORE.y + Math.sin(a) * d;
  const ang = Math.atan2(CORE.y - y, CORE.x - x);
  let type = 'shard', r = 11, sp = Math.min(58 + wave * 13, 300) * Math.max(0.62, Math.min(W, H) / 720);
  const roll = R();
  if (wave >= 4 && roll < 0.24) { type = 'splitter'; r = 17; sp *= 0.78; }
  else if (wave >= 6 && roll > 0.8) { type = 'spark'; r = 10; sp *= 1.22; }
  enemies.push({
    x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
    r: r, type: type, rot: rand(0, TAU), spin: rand(-3, 3), life: 1.9, age: 0, dead: false
  });
  queue--;
}

function split(e) {
  const a = Math.atan2(e.y - CORE.y, e.x - CORE.x);
  for (let i = 0; i < 2; i++) {
    const ang = a + Math.PI + (i ? 0.55 : -0.55);
    enemies.push({
      x: e.x, y: e.y,
      vx: Math.cos(ang) * 115, vy: Math.sin(ang) * 115,
      r: 8, type: 'shard', rot: rand(0, TAU), spin: rand(-4, 4), life: 1.9, age: 0.2, dead: false
    });
  }
  burst(e.x, e.y, 12, '#ff8b3b', 240, 4);
}

function deflect(e, nx, ny) {
  const dot = e.vx * nx + e.vy * ny;
  e.vx = (e.vx - 2 * dot * nx) * 1.15;
  e.vy = (e.vy - 2 * dot * ny) * 1.15;
  if (e.type === 'splitter') split(e);
  e.type = 'debris';
  e.life = 1.9;
  e.spin *= 4;
  combo++; comboT = 2.6;
  hitGlow = 1;
  score += 10 + combo;
  burst(e.x, e.y, 9, '#5ef0ff', 250, 3);
  kick(4);
  hud();
}

function kill(o) {
  o.dead = true;
  combo++; comboT = 2.6; chain++;
  score += 25 + combo * 3;
  burst(o.x, o.y, 14, o.type === 'splitter' ? '#ff8b3b' : '#ff3b6b', 300, 4);
  kick(6);
  if (chain >= 3 && slow <= 0) slow = 0.42;
  hud();
}

function hitCore(e) {
  hp--;
  combo = 0; comboT = 0; chain = 0;
  flash = 1;
  kick(20);
  burst(e.x, e.y, 26, '#ff3b6b', 400, 5);
  hud();
  if (hp <= 0) gameOver();
}

function gameOver() {
  running = false;
  best = Math.max(best, score);
  el.over.innerHTML =
    '<p class="kicker">run over</p>' +
    '<h1>' + score + '</h1>' +
    '<p class="over-line">wave ' + wave + ' &middot; best ' + best + '</p>' +
    '<p class="sub">the arc only ever turns what is already coming at you</p>' +
    '<button id="go" type="button">again</button>' +
    '<p class="hint">move to spin &middot; click or tap to surge</p>';
  el.over.classList.add('show');
}

el.over.addEventListener('click', function (e) {
  if (e.target.id === 'go') reset();
});
