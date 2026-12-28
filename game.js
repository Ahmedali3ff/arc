// game.js - the state of the run, the HUD, and the frame clock

const SURGE_COOLDOWN = 2.2;   // seconds between surges
const SURGE_SECONDS = 0.22;   // how long the shield stays wide
const SURGE_WIDTH = 1.3;      // shield half-angle while surging
const SHIELD_BASE_HALF = 0.62;

// everything about the current run lives in here
const game = {
  state: 'menu',        // 'menu', 'playing' or 'over'
  time: 0,
  score: 0,
  best: 0,
  wave: 1,
  lives: 3,
  combo: 0,
  comboTime: 0,
  chain: 0,
  spawnQueue: [],
  plan: null,
  spawnDelay: 0,
  slowMoment: 0,
  damageFlash: 0,
  waveBanner: 0,
  hitGlow: 0,
  shake: 0,
  aim: -Math.PI / 2,
  surge: false,
  core: { x: 0, y: 0, r: 30 },
  shield: {
    radius: 160,
    angle: -Math.PI / 2,
    half: SHIELD_BASE_HALF,
    baseHalf: SHIELD_BASE_HALF,
    cooldown: 0,
    boost: 0
  },
  threats: [],
  dust: [],
  clock: 0
};

const elements = {
  score: document.getElementById('score'),
  wave: document.getElementById('wave'),
  combo: document.getElementById('combo'),
  pips: document.getElementById('pips').children,
  charge: document.querySelector('#charge i'),
  over: document.getElementById('over')
};

// the arena is always centred, and the shield scales with the smaller side
function layout() {
  game.core.x = viewWidth / 2;
  game.core.y = viewHeight / 2;
  game.shield.radius = clamp(Math.min(viewWidth, viewHeight) * 0.33, 96, 240);
}

function updateHud() {
  elements.score.textContent = game.score;
  elements.wave.textContent = 'wave ' + game.wave;

  for (let i = 0; i < elements.pips.length; i++) {
    elements.pips[i].classList.toggle('on', i < game.lives);
  }

  elements.charge.style.transform = 'scaleX(' + (1 - game.shield.cooldown / SURGE_COOLDOWN) + ')';
  elements.combo.textContent = game.combo > 1 ? 'x' + game.combo : '';
  elements.combo.classList.toggle('live', game.combo > 1);
}

function startRun() {
  game.threats.length = 0;
  game.dust.length = 0;
  game.score = 0;
  game.combo = 0;
  game.comboTime = 0;
  game.chain = 0;
  game.lives = 3;
  game.wave = 0;
  game.spawnQueue = [];
  game.plan = null;
  game.slowMoment = 0;
  game.damageFlash = 0;
  game.waveBanner = 0;
  game.shield.angle = -Math.PI / 2;
  game.shield.half = game.shield.baseHalf;
  game.shield.cooldown = 0;
  game.shield.boost = 0;

  elements.over.classList.remove('show');
  game.state = 'playing';

  startWave();
  updateHud();
}

function endRun() {
  game.state = 'over';
  game.best = Math.max(game.best, game.score);

  elements.over.innerHTML =
    '<p class="kicker">run over</p>' +
    '<h1>' + game.score + '</h1>' +
    '<p class="sub">wave ' + game.wave + ' &middot; best ' + game.best + '</p>' +
    '<p class="over-line">the arc only ever turns what is already coming at you</p>' +
    '<button id="go" type="button">again</button>' +
    '<p class="hint">move to spin &middot; click or tap to surge</p>';

  elements.over.classList.add('show');
}

// pointer and keys only set intent, the loop decides what to do with it
function aimAt(event) {
  const box = canvas.getBoundingClientRect();
  game.aim = Math.atan2(event.clientY - box.top - viewHeight / 2, event.clientX - box.left - viewWidth / 2);
}

function frame(now) {
  if (!game.clock) game.clock = now;
  const dt = Math.min(0.05, (now - game.clock) / 1000);
  game.clock = now;

  const timeScale = game.slowMoment > 0 ? 0.35 : 1;
  game.slowMoment = Math.max(0, game.slowMoment - dt);
  game.shake *= Math.pow(0.0015, dt);

  if (game.state === 'playing') {
    stepPlay(dt * timeScale);
    stepWave(dt * timeScale);
  }

  stepDust(dt * timeScale);
  paint();
  requestAnimationFrame(frame);
}

canvas.addEventListener('pointermove', aimAt);
canvas.addEventListener('pointerdown', function (event) {
  aimAt(event);
  game.surge = true;
});
window.addEventListener('keydown', function (event) {
  if (event.key === ' ' || event.key === 'Enter') {
    game.surge = true;
    event.preventDefault();
  }
});
elements.over.addEventListener('click', function (event) {
  if (event.target.id === 'go') startRun();
});
window.addEventListener('resize', layout);

layout();
updateHud();
requestAnimationFrame(frame);
