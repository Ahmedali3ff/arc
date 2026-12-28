// loop.js - the clock: physics, collisions, waves
function update(dt) {
  ARC.a += angDiff(ARC.a, input.a) * Math.min(1, dt * 16);
  ARC.cool = Math.max(0, ARC.cool - dt);

  if (input.fire) {
    input.fire = false;
    if (running && ARC.cool <= 0) {
      ARC.cool = CD;
      ARC.boost = 0.22;
      kick(3);
      burst(CORE.x + Math.cos(ARC.a) * ARC.r, CORE.y + Math.sin(ARC.a) * ARC.r, 16, '#b6f8ff', 280, 3);
      hud();
    }
  }
  if (ARC.boost > 0) { ARC.boost -= dt; ARC.half += (1.3 - ARC.half) * Math.min(1, dt * 22); }
  else ARC.half += (ARC.base - ARC.half) * Math.min(1, dt * 10);

  if (comboT > 0) { comboT -= dt; if (comboT <= 0) { combo = 0; chain = 0; hud(); } }
  flash = Math.max(0, flash - dt * 3.2);
  hitGlow = Math.max(0, hitGlow - dt * 3.2);
  banner = Math.max(0, banner - dt);
  tsec += dt;

  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    e.rot += e.spin * dt;
    e.age = (e.age || 1) + dt;

    if (e.type === 'spark') {
      const a = Math.atan2(CORE.y - e.y, CORE.x - e.x);
      e.vx += Math.cos(a) * 95 * dt;
      e.vy += Math.sin(a) * 95 * dt;
      const s = Math.hypot(e.vx, e.vy) || 1;
      const m = Math.min(s, 330);
      e.vx = e.vx / s * m;
      e.vy = e.vy / s * m;
    }

    e.x += e.vx * dt;
    e.y += e.vy * dt;

    const dx = e.x - CORE.x, dy = e.y - CORE.y;
    const dist = Math.hypot(dx, dy) || 1;

    if (e.type === 'debris') {
      e.life -= dt;
      if (e.life <= 0 || dist > Math.max(W, H) * 0.8) { e.dead = true; continue; }
      for (let j = 0; j < enemies.length; j++) {
        const o = enemies[j];
        if (o === e || o.dead || o.type === 'debris') continue;
        if (Math.hypot(o.x - e.x, o.y - e.y) < o.r + 8) {
          kill(o);
          e.life = Math.min(e.life, 1.1);
        }
      }
      continue;
    }

    const off = Math.abs(angDiff(ARC.a, Math.atan2(dy, dx)));
    if (Math.abs(dist - ARC.r) < 20 && off < ARC.half + e.r / ARC.r) {
      deflect(e, dx / dist, dy / dist);
      continue;
    }
    if (dist < CORE.r + e.r) {
      hitCore(e);
      e.dead = true;
    }
  }
  enemies = enemies.filter(function (e) { return !e.dead; });
}

function waveLogic(dt) {
  if (queue > 0) {
    spawnT -= dt;
    if (spawnT <= 0) {
      spawn();
      spawnT = Math.max(0.16, 1.25 - wave * 0.09);
    }
  } else if (!enemies.some(function (e) { return e.type !== 'debris'; })) {
    nextWave();
  }
}

function frame(now) {
  if (!clock) clock = now;
  const dt = Math.min(0.05, (now - clock) / 1000);
  clock = now;
  const ts = slow > 0 ? 0.35 : 1;
  slow = Math.max(0, slow - dt);
  shake.m *= Math.pow(0.0015, dt);
  if (running) { update(dt * ts); waveLogic(dt * ts); }
  stepParts(dt * ts);
  draw();
  requestAnimationFrame(frame);
}

hud();
requestAnimationFrame(frame);
