// draw.js - everything you see
function draw() {
  begin();
  if (!running && score === 0) return;
  drawField();
  drawArena();
  for (let i = 0; i < enemies.length; i++) drawEnemy(enemies[i]);
  drawArc();
  drawCore();
  drawParts();
  if (banner > 0) drawBanner();
  if (flash > 0) {
    g.fillStyle = 'rgba(255,59,107,' + flash * 0.17 + ')';
    g.fillRect(0, 0, W, H);
  }
}

function drawField() {
  g.save();
  g.translate(CORE.x, CORE.y);
  g.fillStyle = 'rgba(94,240,255,0.18)';
  g.rotate(tsec * 0.1);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * TAU;
    g.fillRect(Math.cos(a) * ARC.r * 1.28 - 1.5, Math.sin(a) * ARC.r * 1.28 - 1.5, 3, 3);
  }
  g.fillStyle = 'rgba(94,240,255,0.1)';
  g.rotate(-tsec * 0.26);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    g.fillRect(Math.cos(a) * ARC.r * 1.66 - 1, Math.sin(a) * ARC.r * 1.66 - 1, 2, 2);
  }
  g.restore();
}

function drawArena() {
  glow(CORE.x, CORE.y, ARC.r * 2.3, 'rgba(20,64,84,0.34)');
  g.save();
  g.setLineDash([2, 8]);
  g.strokeStyle = 'rgba(94,240,255,0.22)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(CORE.x, CORE.y, ARC.r, 0, TAU);
  g.stroke();
  g.restore();
}

function drawEnemy(e) {
  const col = e.type === 'spark' ? '#ffd166' : e.type === 'splitter' ? '#ff8b3b' : '#ff3b6b';

  if (e.type === 'debris') {
    g.save();
    g.translate(e.x, e.y);
    g.rotate(e.rot);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = clamp(e.life, 0.25, 1);
    g.fillStyle = '#5ef0ff';
    g.beginPath();
    g.moveTo(e.r * 1.4, 0);
    g.lineTo(-e.r, e.r * 0.7);
    g.lineTo(-e.r, -e.r * 0.7);
    g.closePath();
    g.fill();
    g.restore();
    return;
  }

  // spawn-in: shards materialise instead of popping into existence
  const k = Math.min(1, e.age * 4);

  // trail: shows which way it is going and how fast
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = col;
  g.globalAlpha = 0.35 * k;
  g.lineWidth = e.r * 0.9;
  g.beginPath();
  g.moveTo(e.x - e.vx * 0.11, e.y - e.vy * 0.11);
  g.lineTo(e.x, e.y);
  g.stroke();
  g.globalAlpha = 1;

  // halo
  g.fillStyle = col;
  g.globalAlpha = 0.16 * k;
  g.beginPath();
  g.arc(e.x, e.y, e.r * 2, 0, TAU);
  g.fill();
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';

  g.save();
  g.translate(e.x, e.y);
  g.scale(k, k);
  g.rotate(e.rot);
  g.fillStyle = col;
  g.beginPath();
  const n = e.type === 'splitter' ? 6 : 3;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    g.lineTo(Math.cos(a) * e.r, Math.sin(a) * e.r);
  }
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.beginPath();
  g.arc(0, 0, e.r * 0.26, 0, TAU);
  g.fill();
  g.restore();
}

function drawArc() {
  const a0 = ARC.a - ARC.half, a1 = ARC.a + ARC.half;
  g.globalCompositeOperation = 'lighter';
  // stacked strokes fake a soft glow without shadowBlur
  for (let i = 5; i >= 1; i--) {
    g.strokeStyle = 'rgba(94,240,255,' + i * 0.05 + ')';
    g.lineWidth = 8 + i * 10;
    g.beginPath();
    g.arc(CORE.x, CORE.y, ARC.r, a0, a1);
    g.stroke();
  }
  g.strokeStyle = hitGlow > 0.05 ? '#d8fbff' : '#5ef0ff';
  g.lineWidth = 9 + hitGlow * 8;
  g.beginPath();
  g.arc(CORE.x, CORE.y, ARC.r, a0, a1);
  g.stroke();
  g.strokeStyle = '#eaffff';
  g.lineWidth = 3 + hitGlow * 3;
  g.beginPath();
  g.arc(CORE.x, CORE.y, ARC.r, a0, a1);
  g.stroke();
  g.globalCompositeOperation = 'source-over';
}

function drawCore() {
  glow(CORE.x, CORE.y, CORE.r * 3.6, 'rgba(94,240,255,0.15)');
  g.fillStyle = '#08131b';
  g.beginPath();
  g.arc(CORE.x, CORE.y, CORE.r, 0, TAU);
  g.fill();
  g.strokeStyle = hp > 1 ? '#5ef0ff' : '#ff3b6b';
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = '#eaffff';
  g.beginPath();
  g.arc(CORE.x, CORE.y, CORE.r * (0.38 + Math.sin(tsec * 3.4) * 0.05), 0, TAU);
  g.fill();
}

function drawBanner() {
  g.globalAlpha = clamp(banner, 0, 1);
  g.fillStyle = '#eaf6ff';
  g.textAlign = 'center';
  g.font = '800 ' + Math.round(Math.min(W, H) * 0.075) + 'px ui-sans-serif, system-ui, sans-serif';
  g.fillText('WAVE ' + wave, CORE.x, CORE.y - ARC.r * 0.6);
  g.globalAlpha = 1;
}
