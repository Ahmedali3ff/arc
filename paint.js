// paint.js - everything you see on the screen

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const TAU = Math.PI * 2;

let viewWidth = 0;
let viewHeight = 0;
let pixelRatio = 1;

// the canvas fills the window, and stays sharp on retina screens
function fitCanvas() {
  pixelRatio = Math.min(2, window.devicePixelRatio || 1);
  viewWidth = canvas.clientWidth;
  viewHeight = canvas.clientHeight;
  canvas.width = Math.round(viewWidth * pixelRatio);
  canvas.height = Math.round(viewHeight * pixelRatio);
}

function clamp(value, low, high) {
  if (value < low) return low;
  if (value > high) return high;
  return value;
}

// a soft round light, used for the arena and the core
function glow(x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
}

function beginFrame() {
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.fillStyle = '#05070b';
  ctx.fillRect(0, 0, viewWidth, viewHeight);
  if (game.shake > 0.3) {
    ctx.translate((Math.random() * 2 - 1) * game.shake, (Math.random() * 2 - 1) * game.shake);
  }
}

function paint() {
  beginFrame();
  if (game.state === 'menu') return;

  paintField();
  paintArena();
  for (let i = 0; i < game.threats.length; i++) paintThreat(game.threats[i]);
  paintShield();
  paintCore();
  paintDust();
  if (game.waveBanner > 0) paintBanner();

  if (game.damageFlash > 0) {
    ctx.fillStyle = 'rgba(255,59,107,' + game.damageFlash * 0.17 + ')';
    ctx.fillRect(0, 0, viewWidth, viewHeight);
  }
}

// two rings of slow dots, so the dark arena has some depth
function paintField() {
  ctx.save();
  ctx.translate(game.core.x, game.core.y);

  ctx.fillStyle = 'rgba(94,240,255,0.18)';
  ctx.rotate(game.time * 0.1);
  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * TAU;
    ctx.fillRect(Math.cos(angle) * game.shield.radius * 1.28 - 1.5, Math.sin(angle) * game.shield.radius * 1.28 - 1.5, 3, 3);
  }

  ctx.fillStyle = 'rgba(94,240,255,0.1)';
  ctx.rotate(-game.time * 0.26);
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * TAU;
    ctx.fillRect(Math.cos(angle) * game.shield.radius * 1.66 - 1, Math.sin(angle) * game.shield.radius * 1.66 - 1, 2, 2);
  }

  ctx.restore();
}

// the faint dashed circle the shield rides on
function paintArena() {
  glow(game.core.x, game.core.y, game.shield.radius * 2.3, 'rgba(20,64,84,0.34)');

  ctx.save();
  ctx.setLineDash([2, 8]);
  ctx.strokeStyle = 'rgba(94,240,255,0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(game.core.x, game.core.y, game.shield.radius, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function paintThreat(threat) {
  const color = threat.type === 'spark' ? '#ffd166' : threat.type === 'splitter' ? '#ff8b3b' : '#ff3b6b';

  if (threat.type === 'debris') {
    ctx.save();
    ctx.translate(threat.x, threat.y);
    ctx.rotate(threat.rot);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(threat.life, 0.25, 1);
    ctx.fillStyle = '#5ef0ff';
    ctx.beginPath();
    ctx.moveTo(threat.r * 1.4, 0);
    ctx.lineTo(-threat.r, threat.r * 0.7);
    ctx.lineTo(-threat.r, -threat.r * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  // threats grow into place instead of popping in
  const appear = Math.min(1, threat.age * 4);

  // the trail shows which way it is going and how fast
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.35 * appear;
  ctx.lineWidth = threat.r * 0.9;
  ctx.beginPath();
  ctx.moveTo(threat.x - threat.vx * 0.11, threat.y - threat.vy * 0.11);
  ctx.lineTo(threat.x, threat.y);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = color;
  ctx.globalAlpha = 0.16 * appear;
  ctx.beginPath();
  ctx.arc(threat.x, threat.y, threat.r * 2, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';

  ctx.save();
  ctx.translate(threat.x, threat.y);
  ctx.scale(appear, appear);
  ctx.rotate(threat.rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  const corners = threat.type === 'splitter' ? 6 : 3;
  for (let i = 0; i < corners; i++) {
    const angle = (i / corners) * TAU;
    ctx.lineTo(Math.cos(angle) * threat.r, Math.sin(angle) * threat.r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.arc(0, 0, threat.r * 0.26, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function paintShield() {
  const from = game.shield.angle - game.shield.half;
  const to = game.shield.angle + game.shield.half;
  ctx.globalCompositeOperation = 'lighter';

  // stacked strokes fake a soft glow without shadowBlur
  for (let layer = 5; layer >= 1; layer--) {
    ctx.strokeStyle = 'rgba(94,240,255,' + layer * 0.05 + ')';
    ctx.lineWidth = 8 + layer * 10;
    ctx.beginPath();
    ctx.arc(game.core.x, game.core.y, game.shield.radius, from, to);
    ctx.stroke();
  }

  ctx.strokeStyle = game.hitGlow > 0.05 ? '#d8fbff' : '#5ef0ff';
  ctx.lineWidth = 9 + game.hitGlow * 8;
  ctx.beginPath();
  ctx.arc(game.core.x, game.core.y, game.shield.radius, from, to);
  ctx.stroke();

  ctx.strokeStyle = '#eaffff';
  ctx.lineWidth = 3 + game.hitGlow * 3;
  ctx.beginPath();
  ctx.arc(game.core.x, game.core.y, game.shield.radius, from, to);
  ctx.stroke();

  ctx.globalCompositeOperation = 'source-over';
}

function paintCore() {
  glow(game.core.x, game.core.y, game.core.r * 3.6, 'rgba(94,240,255,0.15)');

  ctx.fillStyle = '#08131b';
  ctx.beginPath();
  ctx.arc(game.core.x, game.core.y, game.core.r, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = game.lives > 1 ? '#5ef0ff' : '#ff3b6b';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#eaffff';
  ctx.beginPath();
  ctx.arc(game.core.x, game.core.y, game.core.r * (0.38 + Math.sin(game.time * 3.4) * 0.05), 0, TAU);
  ctx.fill();
}

function paintBanner() {
  ctx.globalAlpha = clamp(game.waveBanner, 0, 1);
  ctx.fillStyle = '#eaf6ff';
  ctx.textAlign = 'center';
  ctx.font = '800 ' + Math.round(Math.min(viewWidth, viewHeight) * 0.075) + 'px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('WAVE ' + game.wave, game.core.x, game.core.y - game.shield.radius * 0.6);
  ctx.globalAlpha = 1;
}

function paintDust() {
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < game.dust.length; i++) {
    const speck = game.dust[i];
    ctx.globalAlpha = clamp(speck.life, 0, 1);
    ctx.fillStyle = speck.color;
    ctx.fillRect(speck.x - speck.size / 2, speck.y - speck.size / 2, speck.size, speck.size);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

fitCanvas();
window.addEventListener('resize', fitCanvas);
