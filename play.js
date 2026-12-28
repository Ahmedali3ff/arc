// play.js - the rules: spawning, bouncing, scoring, waves

// Twelve waves, written out by hand instead of worked out from the wave number.
// Each row says how many threats come, what they are, how fast they travel, how
// far apart they arrive and how wide a slice of sky they come from.
//
//   count    how many threats the wave sends
//   shard / splitter / spark   how that count is split
//   gap      seconds between two arrivals
//   speed    pixels per second on a 720px arena, scaled to the real screen
//   cone     half-width in radians of the slice they come from, centred on the top
//
// Waves 1 to 3 teach one thing each, 4 to 6 start pressing, 7 upwards is hard.
const WAVES = [
  { count: 4,  shard: 4,  splitter: 0, spark: 0, gap: 1.25, speed: 62,  cone: 0.95 },
  { count: 6,  shard: 6,  splitter: 0, spark: 0, gap: 1.15, speed: 68,  cone: 1.45 },
  { count: 8,  shard: 8,  splitter: 0, spark: 0, gap: 1.06, speed: 75,  cone: 2.10 },
  { count: 10, shard: 8,  splitter: 2, spark: 0, gap: 0.98, speed: 82,  cone: 2.60 },
  { count: 12, shard: 9,  splitter: 3, spark: 0, gap: 0.90, speed: 90,  cone: Math.PI },
  { count: 14, shard: 10, splitter: 2, spark: 2, gap: 0.84, speed: 98,  cone: Math.PI },
  { count: 16, shard: 11, splitter: 3, spark: 2, gap: 0.78, speed: 106, cone: Math.PI },
  { count: 18, shard: 12, splitter: 3, spark: 3, gap: 0.72, speed: 114, cone: Math.PI },
  { count: 20, shard: 13, splitter: 4, spark: 3, gap: 0.66, speed: 122, cone: Math.PI },
  { count: 22, shard: 14, splitter: 4, spark: 4, gap: 0.60, speed: 131, cone: Math.PI },
  { count: 24, shard: 15, splitter: 5, spark: 4, gap: 0.54, speed: 140, cone: Math.PI },
  { count: 26, shard: 16, splitter: 5, spark: 5, gap: 0.48, speed: 150, cone: Math.PI }
];

// the table ends at twelve; after that the last row keeps going, a little harder each wave
function planFor(wave) {
  const last = WAVES[WAVES.length - 1];
  const past = Math.max(0, wave - WAVES.length);
  if (past === 0) return WAVES[wave - 1];

  const count = last.count + past * 2;
  const splitter = last.splitter + Math.floor(past / 2);
  const spark = last.spark + Math.floor(past / 2);
  return {
    count: count,
    shard: Math.max(0, count - splitter - spark),
    splitter: splitter,
    spark: spark,
    gap: Math.max(0.34, last.gap - past * 0.03),
    speed: Math.min(300, last.speed + past * 6),
    cone: last.cone
  };
}

// the wave's threats, shuffled so the types arrive mixed instead of in blocks
function waveQueue(plan) {
  const queue = [];
  for (let i = 0; i < plan.shard; i++) queue.push('shard');
  for (let i = 0; i < plan.splitter; i++) queue.push('splitter');
  for (let i = 0; i < plan.spark; i++) queue.push('spark');

  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const held = queue[i];
    queue[i] = queue[j];
    queue[j] = held;
  }

  // a wave always opens on a plain shard, so a splitter never arrives first
  if (queue[0] !== 'shard') {
    const firstShard = queue.indexOf('shard');
    if (firstShard > 0) {
      const held = queue[0];
      queue[0] = queue[firstShard];
      queue[firstShard] = held;
    }
  }

  return queue;
}

function randomBetween(low, high) {
  return low + Math.random() * (high - low);
}

// shortest signed turn from one angle to another, in radians
function shortestTurn(from, to) {
  let turn = (to - from + Math.PI) % TAU;
  if (turn < 0) turn += TAU;
  return turn - Math.PI;
}

function kick(amount) {
  game.shake = Math.min(28, game.shake + amount);
}

function spawnDust(x, y, count, color, speed, size) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * TAU;
    const push = randomBetween(speed * 0.25, speed);
    game.dust.push({
      x: x,
      y: y,
      vx: Math.cos(angle) * push,
      vy: Math.sin(angle) * push,
      life: 1,
      decay: randomBetween(0.7, 2),
      color: color,
      size: size * randomBetween(0.6, 1.5)
    });
  }
}

function stepDust(dt) {
  for (let i = game.dust.length - 1; i >= 0; i--) {
    const speck = game.dust[i];
    speck.x += speck.vx * dt;
    speck.y += speck.vy * dt;
    speck.vx *= 0.94;
    speck.vy *= 0.94;
    speck.life -= dt * speck.decay;
    if (speck.life <= 0) game.dust.splice(i, 1);
  }
}

// one threat comes in from outside the arena, aimed at the core
function spawnThreat(type, plan) {
  const angle = -Math.PI / 2 + randomBetween(-plan.cone, plan.cone);

  const spawnDistance = Math.min(viewWidth, viewHeight) * 0.58 + 70;
  const x = game.core.x + Math.cos(angle) * spawnDistance;
  const y = game.core.y + Math.sin(angle) * spawnDistance;
  const heading = Math.atan2(game.core.y - y, game.core.x - x);

  let radius = 11;
  let speed = plan.speed * Math.max(0.62, Math.min(viewWidth, viewHeight) / 720);

  if (type === 'splitter') {
    radius = 17;
    speed *= 0.78;
  } else if (type === 'spark') {
    radius = 10;
    speed *= 1.22;
  }

  game.threats.push({
    x: x,
    y: y,
    vx: Math.cos(heading) * speed,
    vy: Math.sin(heading) * speed,
    r: radius,
    type: type,
    rot: randomBetween(0, TAU),
    spin: randomBetween(-3, 3),
    life: 1.9,
    age: 0,
    dead: false
  });
}

// a splitter breaks into two shards when it is bounced
function crackThreat(threat) {
  const outward = Math.atan2(threat.y - game.core.y, threat.x - game.core.x);
  for (let i = 0; i < 2; i++) {
    const angle = outward + Math.PI + (i ? 0.55 : -0.55);
    game.threats.push({
      x: threat.x,
      y: threat.y,
      vx: Math.cos(angle) * 115,
      vy: Math.sin(angle) * 115,
      r: 8,
      type: 'shard',
      rot: randomBetween(0, TAU),
      spin: randomBetween(-4, 4),
      life: 1.9,
      age: 0.2,
      dead: false
    });
  }
  spawnDust(threat.x, threat.y, 12, '#ff8b3b', 240, 4);
}

// the shield turns a threat into debris, and the debris is what kills
function bounceOffShield(threat, nx, ny) {
  const along = threat.vx * nx + threat.vy * ny;
  threat.vx = (threat.vx - 2 * along * nx) * 1.15;
  threat.vy = (threat.vy - 2 * along * ny) * 1.15;

  if (threat.type === 'splitter') crackThreat(threat);

  threat.type = 'debris';
  threat.life = 1.9;
  threat.spin *= 4;

  game.combo++;
  game.comboTime = 2.6;
  game.hitGlow = 1;
  game.score += 10 + game.combo;

  spawnDust(threat.x, threat.y, 9, '#5ef0ff', 250, 3);
  kick(4);
  updateHud();
}

function killThreat(threat) {
  threat.dead = true;
  game.combo++;
  game.comboTime = 2.6;
  game.chain++;
  game.score += 25 + game.combo * 3;

  spawnDust(threat.x, threat.y, 14, threat.type === 'splitter' ? '#ff8b3b' : '#ff3b6b', 300, 4);
  kick(6);

  if (game.chain >= 3 && game.slowMoment <= 0) game.slowMoment = 0.42;
  updateHud();
}

function damageCore(threat) {
  game.lives--;
  game.combo = 0;
  game.comboTime = 0;
  game.chain = 0;
  game.damageFlash = 1;
  kick(20);
  spawnDust(threat.x, threat.y, 26, '#ff3b6b', 400, 5);
  updateHud();

  if (game.lives <= 0) endRun();
}

function startWave() {
  game.wave++;
  game.plan = planFor(game.wave);
  game.spawnQueue = waveQueue(game.plan);
  game.spawnDelay = 1.2;
  game.waveBanner = 1.5;
  updateHud();
}

function stepWave(dt) {
  if (game.spawnQueue.length > 0) {
    game.spawnDelay -= dt;
    if (game.spawnDelay <= 0) {
      spawnThreat(game.spawnQueue.shift(), game.plan);
      game.spawnDelay = game.plan.gap;
    }
    return;
  }

  const stillFlying = game.threats.some(function (threat) { return threat.type !== 'debris'; });
  if (!stillFlying) startWave();
}

function stepPlay(dt) {
  // the shield follows the pointer smoothly instead of snapping to it
  game.shield.angle += shortestTurn(game.shield.angle, game.aim) * Math.min(1, dt * 16);
  game.shield.cooldown = Math.max(0, game.shield.cooldown - dt);

  if (game.surge) {
    game.surge = false;
    if (game.shield.cooldown <= 0) {
      game.shield.cooldown = SURGE_COOLDOWN;
      game.shield.boost = SURGE_SECONDS;
      kick(3);
      spawnDust(
        game.core.x + Math.cos(game.shield.angle) * game.shield.radius,
        game.core.y + Math.sin(game.shield.angle) * game.shield.radius,
        16, '#b6f8ff', 280, 3
      );
      updateHud();
    }
  }

  if (game.shield.boost > 0) {
    game.shield.boost -= dt;
    game.shield.half += (SURGE_WIDTH - game.shield.half) * Math.min(1, dt * 22);
  } else {
    game.shield.half += (game.shield.baseHalf - game.shield.half) * Math.min(1, dt * 10);
  }

  if (game.comboTime > 0) {
    game.comboTime -= dt;
    if (game.comboTime <= 0) {
      game.combo = 0;
      game.chain = 0;
      updateHud();
    }
  }

  game.damageFlash = Math.max(0, game.damageFlash - dt * 3.2);
  game.hitGlow = Math.max(0, game.hitGlow - dt * 3.2);
  game.waveBanner = Math.max(0, game.waveBanner - dt);
  game.time += dt;

  for (let i = 0; i < game.threats.length; i++) {
    const threat = game.threats[i];
    threat.rot += threat.spin * dt;
    threat.age = (threat.age || 1) + dt;

    // sparks steer themselves at the core
    if (threat.type === 'spark') {
      const pull = Math.atan2(game.core.y - threat.y, game.core.x - threat.x);
      threat.vx += Math.cos(pull) * 95 * dt;
      threat.vy += Math.sin(pull) * 95 * dt;
      const current = Math.hypot(threat.vx, threat.vy) || 1;
      const capped = Math.min(current, 330);
      threat.vx = threat.vx / current * capped;
      threat.vy = threat.vy / current * capped;
    }

    threat.x += threat.vx * dt;
    threat.y += threat.vy * dt;

    const dx = threat.x - game.core.x;
    const dy = threat.y - game.core.y;
    const distanceToCore = Math.hypot(dx, dy) || 1;

    // debris only kills other threats, it never hits the core
    if (threat.type === 'debris') {
      threat.life -= dt;
      if (threat.life <= 0 || distanceToCore > Math.max(viewWidth, viewHeight) * 0.8) {
        threat.dead = true;
        continue;
      }
      for (let j = 0; j < game.threats.length; j++) {
        const other = game.threats[j];
        if (other === threat || other.dead || other.type === 'debris') continue;
        if (Math.hypot(other.x - threat.x, other.y - threat.y) < other.r + 8) {
          killThreat(other);
          threat.life = Math.min(threat.life, 1.1);
        }
      }
      continue;
    }

    const offset = Math.abs(shortestTurn(game.shield.angle, Math.atan2(dy, dx)));
    const touchingShield = Math.abs(distanceToCore - game.shield.radius) < 20;
    const insideArc = offset < game.shield.half + threat.r / game.shield.radius;

    if (touchingShield && insideArc) {
      bounceOffShield(threat, dx / distanceToCore, dy / distanceToCore);
      continue;
    }

    if (distanceToCore < game.core.r + threat.r) {
      damageCore(threat);
      threat.dead = true;
    }
  }

  game.threats = game.threats.filter(function (threat) { return !threat.dead; });
}
