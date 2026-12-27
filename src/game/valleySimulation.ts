import { solsticeAudio } from './solsticeAudio';
import {
  BEST_SCORE_STORAGE_KEY,
  COMBO_WINDOW_SEC,
  GRACE_DURATION_SEC,
  MAX_FLAMES,
  MAX_MULTIPLIER,
  SKY_LOOP_SECONDS,
  SURGE_DURATION_SEC,
  SURGE_MAX,
  blendAtmosphere,
} from './solsticePalette';
import type {
  ControlInput,
  PineTree,
  RibbonNode,
  Snowflake,
  StarSpec,
  ValleyHudState,
  ValleyWorld,
  VillageHut,
} from './worldTypes';

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function readBestScore(): number {
  try {
    const val = parseInt(localStorage.getItem(BEST_SCORE_STORAGE_KEY) || '0', 10);
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

function writeBestScore(val: number): void {
  try {
    localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(Math.floor(val)));
  } catch {
    // Ignore quota errors
  }
}

function makeRibbon(x: number, y: number, count = 12): RibbonNode[] {
  const nodes: RibbonNode[] = [];
  for (let i = 0; i < count; i++) {
    nodes.push({ x: x - i * 8, y });
  }
  return nodes;
}

function stepRibbon(nodes: RibbonNode[], ax: number, ay: number, scrollVx: number, time: number, dt: number): void {
  if (nodes.length === 0) return;
  nodes[0].x = ax;
  nodes[0].y = ay;
  const seg = 7.5;
  for (let i = 1; i < nodes.length; i++) {
    const prev = nodes[i - 1];
    const curr = nodes[i];
    curr.x -= scrollVx * 0.65 * dt;
    curr.y += Math.sin(time * 8 + i * 0.65) * 42 * (i / nodes.length) * dt;
    const dx = curr.x - prev.x;
    const dy = curr.y - prev.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    if (dist > seg) {
      curr.x = prev.x + (dx / dist) * seg;
      curr.y = prev.y + (dy / dist) * seg;
    }
  }
}

function buildStars(width: number, height: number): StarSpec[] {
  const count = Math.min(110, Math.max(40, Math.floor((width * height) / 11500)));
  const stars: StarSpec[] = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height * 0.56,
      r: randomBetween(0.7, 2.0),
      phase: Math.random() * Math.PI * 2,
    });
  }
  return stars;
}

function buildSnowflakes(width: number, height: number): Snowflake[] {
  const count = Math.min(72, Math.max(36, Math.floor((width * height) / 16000)));
  const list: Snowflake[] = [];
  for (let i = 0; i < count; i++) {
    list.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: randomBetween(1.1, 3.1),
      vy: randomBetween(20, 62),
      vxBias: randomBetween(-14, -46),
      alpha: randomBetween(0.28, 0.85),
      phase: Math.random() * Math.PI * 2,
    });
  }
  return list;
}

function buildPineRow(spanWidth: number, minH: number, maxH: number): PineTree[] {
  const pines: PineTree[] = [];
  let x = 0;
  while (x < spanWidth) {
    const h = randomBetween(minH, maxH);
    pines.push({
      x,
      h,
      w: h * randomBetween(0.42, 0.58),
      tiers: Math.random() < 0.5 ? 3 : 4,
    });
    x += randomBetween(24, 58);
  }
  return pines;
}

function buildHuts(spanWidth: number): VillageHut[] {
  const huts: VillageHut[] = [];
  let x = 24;
  while (x < spanWidth) {
    const w = randomBetween(26, 46);
    huts.push({
      x,
      w,
      h: randomBetween(16, 26),
      roofPitch: randomBetween(12, 18),
      lit: Math.random() < 0.78,
    });
    x += w + randomBetween(46, 130);
  }
  return huts;
}

export function createValleyWorld(width: number, height: number): ValleyWorld {
  const w = Math.max(320, width);
  const h = Math.max(400, height);
  const riverTopY = h * 0.84;
  const ceilingY = Math.max(58, h * 0.1);
  const lx = clamp(w * 0.24, 88, 280);
  const ly = (ceilingY + riverTopY) * 0.48;

  return {
    phase: 'TITLE',
    width: w,
    height: h,
    riverTopY,
    ceilingY,
    time: 0,
    skyClock: 24, // Start on lush twilight-aurora transition
    scrollX: 0,
    baseSpeed: 215,
    currentSpeed: 110,
    distanceMeters: 0,
    tier: 1,
    score: 0,
    bestScore: readBestScore(),
    newRecord: false,
    combo: 0,
    maxCombo: 0,
    comboTimer: 0,
    surgeCharge: 0,
    surgeActive: false,
    surgeTimer: 0,
    gatesCleared: 0,
    perfectThreads: 0,
    sparksCollected: 0,
    squallsMelted: 0,
    shakeMag: 0,
    shakeX: 0,
    shakeY: 0,
    freezeTimer: 0,
    flashAlpha: 0,
    flashTint: '#fef3c7',
    streamWasActive: false,
    nextEntityId: 1,
    gateCooldown: 1.5,
    sparkCooldown: 0.7,
    streamCooldown: 5.5,
    squallCooldown: 3.6,
    mothCooldown: 6.8,
    haloCooldown: 14.0,
    lantern: {
      x: lx,
      y: ly,
      vx: 0,
      vy: 0,
      tilt: 0,
      radius: 17,
      flames: MAX_FLAMES,
      maxFlames: MAX_FLAMES,
      hasHalo: false,
      graceTimer: 0,
      surfing: false,
      ribbon: makeRibbon(lx, ly),
    },
    gates: [],
    sparks: [],
    streams: [],
    squalls: [],
    moths: [],
    particles: [],
    callouts: [],
    snowflakes: buildSnowflakes(w, h),
    stars: buildStars(w, h),
    pinesFar: buildPineRow(2000, 34, 62),
    pinesNear: buildPineRow(2000, 52, 92),
    huts: buildHuts(2000),
  };
}

export function resizeValleyWorld(world: ValleyWorld, width: number, height: number): void {
  const w = Math.max(320, width);
  const h = Math.max(400, height);
  world.width = w;
  world.height = h;
  world.riverTopY = h * 0.84;
  world.ceilingY = Math.max(58, h * 0.1);
  world.stars = buildStars(w, h);
  world.snowflakes = buildSnowflakes(w, h);
  world.lantern.x = clamp(world.lantern.x, 42, w * 0.78);
  world.lantern.y = clamp(world.lantern.y, world.ceilingY + 24, world.riverTopY - 34);
}

export function startNewFlight(world: ValleyWorld): void {
  const lx = clamp(world.width * 0.23, 86, 260);
  const ly = (world.ceilingY + world.riverTopY) * 0.48;

  world.phase = 'ACTIVE';
  world.skyClock = 12;
  world.baseSpeed = 225;
  world.currentSpeed = 225;
  world.distanceMeters = 0;
  world.tier = 1;
  world.score = 0;
  world.newRecord = false;
  world.combo = 0;
  world.maxCombo = 0;
  world.comboTimer = 0;
  world.surgeCharge = 0;
  world.surgeActive = false;
  world.surgeTimer = 0;
  world.gatesCleared = 0;
  world.perfectThreads = 0;
  world.sparksCollected = 0;
  world.squallsMelted = 0;
  world.shakeMag = 0;
  world.shakeX = 0;
  world.shakeY = 0;
  world.freezeTimer = 0;
  world.flashAlpha = 0.22;
  world.flashTint = '#fde68a';
  world.streamWasActive = false;
  world.gateCooldown = 1.6;
  world.sparkCooldown = 0.65;
  world.streamCooldown = 4.6;
  world.squallCooldown = 3.2;
  world.mothCooldown = 6.2;
  world.haloCooldown = 13.5;

  world.gates = [];
  world.sparks = [];
  world.streams = [];
  world.squalls = [];
  world.moths = [];
  world.particles = [];
  world.callouts = [];

  world.lantern = {
    x: lx,
    y: ly,
    vx: 0,
    vy: 0,
    tilt: 0,
    radius: 17,
    flames: MAX_FLAMES,
    maxFlames: MAX_FLAMES,
    hasHalo: false,
    graceTimer: 0.75,
    surfing: false,
    ribbon: makeRibbon(lx, ly),
  };

  // Place an inviting welcoming arc of golden harvest sparks right ahead
  const arcX = world.width * 0.56;
  for (let i = 0; i < 3; i++) {
    const sy = ly - Math.sin((i / 2) * Math.PI) * 34;
    world.sparks.push({
      id: world.nextEntityId++,
      kind: i === 1 ? 'ember' : 'wheat',
      x: arcX + i * 74,
      y: sy,
      baseY: sy,
      radius: i === 1 ? 14 : 12,
      age: 0,
      phase: i * 0.9,
      drawn: false,
    });
  }

  emitParticles(world, lx, ly, '#fde68a', 14, 'ember');
}

function emitParticles(
  world: ValleyWorld,
  x: number,
  y: number,
  color: string,
  count: number,
  kind: 'ember' | 'snow' | 'diamond' | 'leaf' = 'ember'
): void {
  const palette = [color, '#fef08a', '#fb923c', '#ffffff'];
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = randomBetween(55, 220);
    world.particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - randomBetween(5, 45),
      size: kind === 'snow' ? randomBetween(3, 6.5) : randomBetween(3, 6),
      color: i % 3 === 0 ? palette[i % palette.length] : color,
      life: 0,
      maxLife: randomBetween(0.38, 0.85),
      rotation: Math.random() * Math.PI * 2,
      vRot: randomBetween(-6, 6),
      kind,
      gravity: kind === 'snow' ? 60 : kind === 'ember' ? -35 : 90,
    });
  }
}

function emitRing(world: ValleyWorld, x: number, y: number, color: string, radius = 20): void {
  world.particles.push({
    x,
    y,
    vx: 0,
    vy: 0,
    size: radius,
    color,
    life: 0,
    maxLife: 0.48,
    rotation: 0,
    vRot: 0,
    kind: 'ring',
    gravity: 0,
  });
}

function pushCallout(world: ValleyWorld, x: number, y: number, label: string, color: string, scale = 1, sublabel?: string): void {
  world.callouts.push({
    x,
    y,
    vy: -46,
    label,
    sublabel,
    color,
    scale,
    life: 0,
    maxLife: 0.98,
  });
}

function chargeSurge(world: ValleyWorld, amount: number): void {
  if (world.surgeActive) return;
  world.surgeCharge = clamp(world.surgeCharge + amount, 0, SURGE_MAX);
  if (world.surgeCharge >= SURGE_MAX) {
    world.surgeActive = true;
    world.surgeTimer = SURGE_DURATION_SEC;
    world.flashAlpha = 0.28;
    world.flashTint = '#fde047';
    world.shakeMag = 7;
    emitRing(world, world.lantern.x, world.lantern.y, '#facc15', 26);
    emitParticles(world, world.lantern.x, world.lantern.y, '#fde047', 26, 'ember');
    pushCallout(world, world.lantern.x + 28, world.lantern.y - 38, 'SOLSTICE SURGE', '#fef08a', 1.28, '×2 Score · Melt Squalls');
    solsticeAudio.playSurgeStart();
  }
}

function incrementCombo(world: ValleyWorld): number {
  world.combo += 1;
  if (world.combo > world.maxCombo) world.maxCombo = world.combo;
  world.comboTimer = COMBO_WINDOW_SEC;
  const mult = Math.min(MAX_MULTIPLIER, 1 + Math.floor((world.combo - 1) / 3));
  return mult * (world.surgeActive ? 2 : 1);
}

function spawnToranGate(world: ValleyWorld): void {
  const usable = world.riverTopY - world.ceilingY;
  const gapHeight = clamp(usable * (0.37 - Math.min(0.08, (world.tier - 1) * 0.015)), 142, 235);
  const pad = 42;
  const minCenter = world.ceilingY + pad + gapHeight * 0.5;
  const maxCenter = world.riverTopY - pad - gapHeight * 0.5;
  const gapCenterY = randomBetween(minCenter, maxCenter);
  const shouldDrift = world.tier >= 2 && Math.random() < 0.45;

  const gateX = world.width + 86;
  world.gates.push({
    id: world.nextEntityId++,
    x: gateX,
    gapCenterY,
    baseGapY: gapCenterY,
    gapHeight,
    width: 30,
    passed: false,
    perfectAwarded: false,
    driftAmp: shouldDrift ? randomBetween(18, 34) : 0,
    driftSpeed: randomBetween(1.1, 1.8),
    phase: Math.random() * Math.PI * 2,
    bellSwing: 0,
  });

  // Always offer a rewarding golden spark near the safe passage
  if (Math.random() < 0.78) {
    world.sparks.push({
      id: world.nextEntityId++,
      kind: Math.random() < 0.32 ? 'ember' : 'wheat',
      x: gateX,
      y: gapCenterY,
      baseY: gapCenterY,
      radius: 13,
      age: 0,
      phase: Math.random() * Math.PI * 2,
      drawn: false,
    });
  }
}

function spawnWindStream(world: ValleyWorld): void {
  const length = randomBetween(240, 390);
  const thickness = clamp((world.riverTopY - world.ceilingY) * 0.16, 62, 92);
  const y = randomBetween(world.ceilingY + 60, world.riverTopY - thickness - 60);
  const sx = world.width + 120;

  world.streams.push({
    id: world.nextEntityId++,
    x: sx,
    y,
    length,
    thickness,
    phase: Math.random() * Math.PI * 2,
    intensity: 1,
  });

  // Line a ribbon of 3 golden wheat sparks along the wind stream
  for (let i = 0; i < 3; i++) {
    const sy = y + thickness * 0.5;
    world.sparks.push({
      id: world.nextEntityId++,
      kind: i === 2 ? 'ember' : 'wheat',
      x: sx + 48 + i * (length * 0.32),
      y: sy,
      baseY: sy,
      radius: 12,
      age: 0,
      phase: i * 0.7,
      drawn: false,
    });
  }
}

function spawnSnowSquall(world: ValleyWorld): void {
  const y = randomBetween(world.ceilingY + 54, world.riverTopY - 64);
  world.squalls.push({
    id: world.nextEntityId++,
    x: world.width + 58,
    y,
    vx: -randomBetween(40, 95) - (world.tier - 1) * 14,
    vy: randomBetween(-22, 22),
    radius: randomBetween(19, 25),
    spin: 0,
    phase: Math.random() * Math.PI * 2,
  });
}

function spawnFrostMoth(world: ValleyWorld): void {
  const baseY = randomBetween(world.ceilingY + 64, world.riverTopY - 82);
  world.moths.push({
    id: world.nextEntityId++,
    x: world.width + 64,
    y: baseY,
    baseY,
    speed: randomBetween(95, 165) + (world.tier - 1) * 16,
    radius: 16,
    phase: Math.random() * Math.PI * 2,
    amp: randomBetween(28, 56),
    wingPhase: Math.random() * Math.PI * 2,
  });
}

function hurtLantern(world: ValleyWorld, pushX = -75): void {
  const l = world.lantern;
  if (l.graceTimer > 0) return;

  if (l.hasHalo) {
    l.hasHalo = false;
    l.graceTimer = 1.25;
    world.freezeTimer = 0.04;
    world.shakeMag = 8;
    world.flashAlpha = 0.28;
    world.flashTint = '#7dd3fc';
    emitRing(world, l.x, l.y, '#bae6fd', 24);
    emitParticles(world, l.x, l.y, '#38bdf8', 20, 'diamond');
    pushCallout(world, l.x + 12, l.y - 30, 'HALO ABSORBED', '#e0f2fe', 1.05);
    solsticeAudio.playChillHit(true);
    return;
  }

  l.flames -= 1;
  l.graceTimer = GRACE_DURATION_SEC;
  l.vx += pushX;
  world.combo = 0;
  world.comboTimer = 0;
  world.freezeTimer = 0.055;
  world.shakeMag = 13;
  world.flashAlpha = 0.34;
  world.flashTint = '#93c5fd';
  emitRing(world, l.x, l.y, '#93c5fd', 22);
  emitParticles(world, l.x, l.y, '#bae6fd', 22, 'snow');
  pushCallout(world, l.x + 12, l.y - 32, l.flames > 0 ? 'FLAME CHILLED' : 'FLAME OUT', '#e0f2fe', 1.05);
  solsticeAudio.playChillHit(false);

  if (l.flames <= 0) {
    world.phase = 'SUMMARY';
    if (Math.floor(world.score) > world.bestScore) {
      world.bestScore = Math.floor(world.score);
      world.newRecord = true;
      writeBestScore(world.bestScore);
    }
    solsticeAudio.playRunEnd();
  }
}

function updateEnvironment(world: ValleyWorld, dt: number): void {
  const scroll = world.currentSpeed;
  world.scrollX += scroll * dt;

  // Drifting snow crystals
  for (const s of world.snowflakes) {
    s.phase += dt * 1.4;
    s.x += (s.vxBias - scroll * 0.28 + Math.sin(s.phase) * 14) * dt;
    s.y += s.vy * dt;
    if (s.y > world.height + 10) {
      s.y = -8;
      s.x = Math.random() * (world.width + 120);
    }
    if (s.x < -20) {
      s.x = world.width + randomBetween(10, 60);
      s.y = Math.random() * world.height;
    }
  }
}

function updateParticlesAndCallouts(world: ValleyWorld, dt: number): void {
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const p = world.particles[i];
    p.life += dt;
    if (p.life >= p.maxLife) {
      world.particles.splice(i, 1);
      continue;
    }
    if (p.kind === 'ring') {
      p.size += 185 * dt;
      continue;
    }
    p.vy += p.gravity * dt;
    p.vx -= world.currentSpeed * 0.12 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rotation += p.vRot * dt;
  }

  for (let i = world.callouts.length - 1; i >= 0; i--) {
    const c = world.callouts[i];
    c.life += dt;
    if (c.life >= c.maxLife) {
      world.callouts.splice(i, 1);
      continue;
    }
    c.y += c.vy * dt;
    c.vy *= 0.94;
  }
}

export function stepValleyWorld(world: ValleyWorld, rawDt: number, input: ControlInput): void {
  const dt = Math.min(rawDt, 0.05);
  world.time += dt;

  // Screen shake damping
  if (world.shakeMag > 0.15) {
    world.shakeX = (Math.random() * 2 - 1) * world.shakeMag;
    world.shakeY = (Math.random() * 2 - 1) * world.shakeMag;
    world.shakeMag *= Math.pow(0.05, dt);
  } else {
    world.shakeMag = 0;
    world.shakeX = 0;
    world.shakeY = 0;
  }

  if (world.flashAlpha > 0.005) {
    world.flashAlpha *= Math.pow(0.04, dt);
  } else {
    world.flashAlpha = 0;
  }

  if (world.phase === 'PAUSED') return;

  // Sky cycles smoothly across Dusk -> Aurora Night -> Harvest Dawn
  const skyRate = world.phase === 'ACTIVE' ? 1.0 : 0.45;
  world.skyClock = (world.skyClock + dt * skyRate) % SKY_LOOP_SECONDS;

  if (world.phase === 'TITLE' || world.phase === 'SUMMARY') {
    world.currentSpeed = 92;
    updateEnvironment(world, dt);
    const homeX = clamp(world.width * 0.25, 92, 300);
    const homeY = (world.ceilingY + world.riverTopY) * 0.48 + Math.sin(world.time * 1.35) * 24;
    world.lantern.x += (homeX - world.lantern.x) * 3 * dt;
    world.lantern.y += (homeY - world.lantern.y) * 3 * dt;
    world.lantern.tilt = Math.cos(world.time * 1.35) * 0.1;
    stepRibbon(world.lantern.ribbon, world.lantern.x - 10, world.lantern.y + 4, world.currentSpeed, world.time, dt);
    updateParticlesAndCallouts(world, dt);
    return;
  }

  // Micro hit-stop freeze for tactile hits & melts
  if (world.freezeTimer > 0) {
    world.freezeTimer -= dt;
    updateParticlesAndCallouts(world, dt * 0.3);
    return;
  }

  // Escalate pace by distance
  world.baseSpeed = clamp(225 + world.distanceMeters * 0.068, 225, 410);

  // Detect wind stream surfing
  const l = world.lantern;
  let insideStream = false;
  for (const st of world.streams) {
    if (l.x > st.x - 12 && l.x < st.x + st.length + 12 && l.y > st.y - 8 && l.y < st.y + st.thickness + 8) {
      insideStream = true;
      break;
    }
  }
  l.surfing = insideStream;
  if (insideStream && !world.streamWasActive) {
    solsticeAudio.playWindSwell();
  }
  world.streamWasActive = insideStream;

  const targetSpeed = world.baseSpeed + (insideStream ? 115 : 0) + (world.surgeActive ? 75 : 0);
  world.currentSpeed += (targetSpeed - world.currentSpeed) * Math.min(1, dt * 5.2);

  const deltaMeters = (world.currentSpeed * dt) / 14;
  world.distanceMeters += deltaMeters;
  world.score += deltaMeters * (insideStream ? 2.4 : 1.1) * (world.surgeActive ? 2 : 1);

  if (insideStream) {
    chargeSurge(world, dt * 11.5);
    if (Math.random() < 0.35) {
      world.particles.push({
        x: l.x - 14,
        y: l.y + randomBetween(-14, 14),
        vx: -180,
        vy: randomBetween(-22, 22),
        size: randomBetween(2.5, 4.5),
        color: '#e0f2fe',
        life: 0,
        maxLife: 0.42,
        rotation: 0,
        vRot: 0,
        kind: 'diamond',
        gravity: 0,
      });
    }
  }

  const nextTier = 1 + Math.floor(world.distanceMeters / 350);
  if (nextTier > world.tier) {
    world.tier = nextTier;
    pushCallout(world, world.width * 0.5, world.ceilingY + 62, `Valley Tier ${world.tier}`, '#fde68a', 1.24);
    emitParticles(world, world.width * 0.5, world.ceilingY + 62, '#fbbf24', 18, 'ember');
  }

  // Surge timer
  if (world.surgeActive) {
    world.surgeTimer -= dt;
    world.surgeCharge = clamp((world.surgeTimer / SURGE_DURATION_SEC) * SURGE_MAX, 0, SURGE_MAX);
    if (Math.random() < 0.45) {
      world.particles.push({
        x: l.x + randomBetween(-14, 14),
        y: l.y + randomBetween(-14, 14),
        vx: -randomBetween(90, 170),
        vy: randomBetween(-36, 36),
        size: randomBetween(3, 5.5),
        color: Math.random() < 0.5 ? '#fde047' : '#fb923c',
        life: 0,
        maxLife: 0.45,
        rotation: 0,
        vRot: 0,
        kind: 'ember',
        gravity: -20,
      });
    }
    if (world.surgeTimer <= 0) {
      world.surgeActive = false;
      world.surgeCharge = 0;
    }
  }

  // Combo decay
  if (world.combo > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) {
      world.combo = 0;
      world.comboTimer = 0;
    }
  }

  if (l.graceTimer > 0) l.graceTimer = Math.max(0, l.graceTimer - dt);

  // Player controls (Keyboard Arrow/WASD + smooth Pointer/Touch steer)
  const maxMove = world.surgeActive ? 465 : 410;
  if (input.pointerDown) {
    const touchLeadX = input.isTouch ? 48 : 0;
    const tx = clamp(input.pointerX + touchLeadX, 38, world.width * 0.8);
    const ty = clamp(input.pointerY, world.ceilingY + 22, world.riverTopY - 26);
    const dx = tx - l.x;
    const dy = ty - l.y;
    const dvx = clamp(dx * 10.5, -maxMove * 1.35, maxMove * 1.35);
    const dvy = clamp(dy * 10.5, -maxMove * 1.35, maxMove * 1.35);
    l.vx += (dvx - l.vx) * Math.min(1, dt * 15);
    l.vy += (dvy - l.vy) * Math.min(1, dt * 15);
  } else {
    let ix = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let iy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    if (ix !== 0 && iy !== 0) {
      const s = 1 / Math.SQRT2;
      ix *= s;
      iy *= s;
    }
    const accel = 2350;
    const drag = Math.pow(0.005, dt);
    if (ix !== 0 || iy !== 0) {
      l.vx += ix * accel * dt;
      l.vy += iy * accel * dt;
    } else {
      // Gentle resting drift toward the river/mid-sky feels buoyant
      l.vy += Math.sin(world.time * 2.2) * 18 * dt;
    }
    l.vx *= drag;
    l.vy *= drag;
    const spd = Math.hypot(l.vx, l.vy);
    if (spd > maxMove) {
      l.vx = (l.vx / spd) * maxMove;
      l.vy = (l.vy / spd) * maxMove;
    }
  }

  l.x += l.vx * dt;
  l.y += l.vy * dt;
  l.x = clamp(l.x, 40, world.width * 0.78);
  l.y = clamp(l.y, world.ceilingY + 22, world.riverTopY - 26);
  l.tilt = clamp(l.vy / 640 + l.vx / 1400, -0.34, 0.34);

  stepRibbon(l.ribbon, l.x - 10, l.y + 4, world.currentSpeed, world.time, dt);
  updateEnvironment(world, dt);

  // Spawners
  world.gateCooldown -= dt;
  if (world.gateCooldown <= 0) {
    spawnToranGate(world);
    world.gateCooldown = clamp(randomBetween(2.3, 3.05) - (world.tier - 1) * 0.14, 1.38, 3.05);
  }

  world.sparkCooldown -= dt;
  if (world.sparkCooldown <= 0) {
    const sy = randomBetween(world.ceilingY + 52, world.riverTopY - 58);
    world.sparks.push({
      id: world.nextEntityId++,
      kind: Math.random() < 0.34 ? 'ember' : 'wheat',
      x: world.width + 44,
      y: sy,
      baseY: sy,
      radius: 13,
      age: 0,
      phase: Math.random() * Math.PI * 2,
      drawn: false,
    });
    world.sparkCooldown = clamp(randomBetween(1.15, 1.8) - (world.tier - 1) * 0.05, 0.75, 1.8);
  }

  world.haloCooldown -= dt;
  if (world.haloCooldown <= 0) {
    if (!l.hasHalo) {
      const sy = randomBetween(world.ceilingY + 62, world.riverTopY - 68);
      world.sparks.push({
        id: world.nextEntityId++,
        kind: 'halo',
        x: world.width + 44,
        y: sy,
        baseY: sy,
        radius: 16,
        age: 0,
        phase: Math.random() * Math.PI * 2,
        drawn: false,
      });
    }
    world.haloCooldown = randomBetween(14, 19);
  }

  world.streamCooldown -= dt;
  if (world.streamCooldown <= 0) {
    spawnWindStream(world);
    world.streamCooldown = randomBetween(7.8, 11.5);
  }

  world.squallCooldown -= dt;
  if (world.squallCooldown <= 0) {
    spawnSnowSquall(world);
    world.squallCooldown = clamp(randomBetween(3.4, 5.1) - (world.tier - 1) * 0.22, 1.55, 5.1);
  }

  world.mothCooldown -= dt;
  if (world.mothCooldown <= 0) {
    spawnFrostMoth(world);
    world.mothCooldown = clamp(randomBetween(5.2, 7.6) - (world.tier - 1) * 0.28, 2.5, 7.6);
  }

  // Update wind streams
  for (let i = world.streams.length - 1; i >= 0; i--) {
    const st = world.streams[i];
    st.x -= (world.currentSpeed * 1.15) * dt;
    if (st.x + st.length < -80) world.streams.splice(i, 1);
  }

  // Update Cedar Toran Gates
  for (let i = world.gates.length - 1; i >= 0; i--) {
    const g = world.gates[i];
    g.x -= world.currentSpeed * dt;
    if (g.driftAmp > 0) {
      g.gapCenterY = g.baseGapY + Math.sin(world.time * g.driftSpeed + g.phase) * g.driftAmp;
    }
    g.bellSwing = Math.sin(world.time * 4.5 + g.phase) * 0.14;

    const topBottom = g.gapCenterY - g.gapHeight * 0.5;
    const lowerTop = g.gapCenterY + g.gapHeight * 0.5;

    // Forgiving AABB vs circle check on upper & lower timber posts
    const halfW = g.width * 0.5 - 4;
    if (l.x + l.radius - 4 > g.x - halfW && l.x - l.radius + 4 < g.x + halfW) {
      const hitTop = l.y - l.radius + 5 < topBottom;
      const hitBottom = l.y + l.radius - 5 > lowerTop;
      if (hitTop || hitBottom) {
        if (world.surgeActive) {
          // Surge deflects gently back into the open gap with golden sparkle
          l.y += (g.gapCenterY - l.y) * 0.35;
          emitParticles(world, l.x, hitTop ? topBottom : lowerTop, '#fde047', 10, 'ember');
        } else {
          hurtLantern(world, -90);
          l.y += (g.gapCenterY - l.y) * 0.28;
          if (world.phase !== 'ACTIVE') return;
        }
      }
    }

    if (!g.passed && g.x + g.width * 0.5 < l.x) {
      g.passed = true;
      world.gatesCleared += 1;
      const mult = incrementCombo(world);
      const centerDist = Math.abs(l.y - g.gapCenterY);
      const isPerfect = centerDist < g.gapHeight * 0.22;

      if (isPerfect) {
        world.perfectThreads += 1;
        const pts = 180 * mult;
        world.score += pts;
        chargeSurge(world, 16);
        emitRing(world, l.x, l.y, '#fde047', 22);
        emitParticles(world, g.x, g.gapCenterY, '#fbbf24', 14, 'diamond');
        pushCallout(world, l.x + 24, l.y - 26, `PERFECT +${pts}`, '#fef08a', 1.15);
        solsticeAudio.playGateBell(true);
      } else {
        const pts = 110 * mult;
        world.score += pts;
        chargeSurge(world, 10);
        pushCallout(world, l.x + 20, l.y - 22, `+${pts}`, '#fde68a', 0.98);
        solsticeAudio.playGateBell(false);
      }
    }

    if (g.x < -120) world.gates.splice(i, 1);
  }

  // Update Harvest Sparks & Halos
  for (let i = world.sparks.length - 1; i >= 0; i--) {
    const sp = world.sparks[i];
    sp.age += dt;
    const dx = l.x - sp.x;
    const dy = l.y - sp.y;
    const dist = Math.hypot(dx, dy);

    const pullRange = world.surgeActive ? 250 : l.surfing ? 210 : 0;
    if (pullRange > 0 && dist < pullRange && sp.kind !== 'halo') {
      sp.drawn = true;
      const inv = 1 / (dist || 1);
      sp.x += dx * inv * 520 * dt;
      sp.y += dy * inv * 520 * dt;
    } else {
      sp.x -= world.currentSpeed * dt;
      sp.y = sp.baseY + Math.sin(sp.age * 3.2 + sp.phase) * 14;
    }

    if (dist < l.radius + sp.radius + 6) {
      if (sp.kind === 'halo') {
        l.hasHalo = true;
        world.score += 140 * (world.surgeActive ? 2 : 1);
        emitRing(world, sp.x, sp.y, '#7dd3fc', 20);
        emitParticles(world, sp.x, sp.y, '#bae6fd', 18, 'diamond');
        pushCallout(world, sp.x, sp.y - 20, 'HEARTH HALO', '#e0f2fe', 1.08);
        solsticeAudio.playHaloGain();
      } else {
        world.sparksCollected += 1;
        const mult = incrementCombo(world);
        const basePts = sp.kind === 'ember' ? 130 : 80;
        const pts = basePts * mult;
        world.score += pts;
        chargeSurge(world, sp.kind === 'ember' ? 14 : 9);
        emitParticles(world, sp.x, sp.y, sp.kind === 'ember' ? '#fb923c' : '#fde047', 12, sp.kind === 'ember' ? 'ember' : 'diamond');
        pushCallout(world, sp.x, sp.y - 16, `+${pts}`, sp.kind === 'ember' ? '#fed7aa' : '#fef08a', mult >= 4 ? 1.12 : 0.96);
        solsticeAudio.playSpark(world.combo, sp.kind === 'ember');
      }
      world.sparks.splice(i, 1);
      continue;
    }

    if (sp.x < -60) world.sparks.splice(i, 1);
  }

  // Update Snow Squalls
  for (let i = world.squalls.length - 1; i >= 0; i--) {
    const sq = world.squalls[i];
    sq.spin += dt * 4.2;
    sq.x += (sq.vx - world.currentSpeed) * dt;
    sq.y += (sq.vy + Math.sin(world.time * 2.5 + sq.phase) * 32) * dt;
    sq.y = clamp(sq.y, world.ceilingY + 26, world.riverTopY - 30);

    const d = Math.hypot(l.x - sq.x, l.y - sq.y);
    if (d < l.radius + sq.radius - 6) {
      if (world.surgeActive) {
        world.squallsMelted += 1;
        const pts = 240;
        world.score += pts;
        world.freezeTimer = 0.032;
        world.shakeMag = 6;
        emitRing(world, sq.x, sq.y, '#fde047', 22);
        emitParticles(world, sq.x, sq.y, '#e0f2fe', 16, 'snow');
        pushCallout(world, sq.x, sq.y - 20, `MELTED +${pts}`, '#fef08a', 1.12);
        solsticeAudio.playMelt();
      } else {
        hurtLantern(world, -95);
        emitParticles(world, sq.x, sq.y, '#bae6fd', 14, 'snow');
        if (world.phase !== 'ACTIVE') return;
      }
      world.squalls.splice(i, 1);
      continue;
    }

    if (sq.x < -90) world.squalls.splice(i, 1);
  }

  // Update Frost Moths
  for (let i = world.moths.length - 1; i >= 0; i--) {
    const m = world.moths[i];
    m.wingPhase += dt * 15;
    m.x -= (world.currentSpeed + m.speed) * dt;
    m.y = clamp(m.baseY + Math.sin(world.time * 3.1 + m.phase) * m.amp, world.ceilingY + 28, world.riverTopY - 30);

    const d = Math.hypot(l.x - m.x, l.y - m.y);
    if (d < l.radius + m.radius - 5) {
      if (world.surgeActive) {
        world.squallsMelted += 1;
        const pts = 200;
        world.score += pts;
        emitParticles(world, m.x, m.y, '#c4b5fd', 14, 'diamond');
        pushCallout(world, m.x, m.y - 18, `+${pts}`, '#fef08a', 1.05);
        solsticeAudio.playMelt();
      } else {
        hurtLantern(world, -75);
        emitParticles(world, m.x, m.y, '#cbd5e1', 12, 'diamond');
        if (world.phase !== 'ACTIVE') return;
      }
      world.moths.splice(i, 1);
      continue;
    }

    if (m.x < -80) world.moths.splice(i, 1);
  }

  // Live record check
  if (Math.floor(world.score) > world.bestScore) {
    world.bestScore = Math.floor(world.score);
    world.newRecord = true;
  }

  updateParticlesAndCallouts(world, dt);
}

export function buildHudState(world: ValleyWorld): ValleyHudState {
  const sky = blendAtmosphere(world.skyClock);
  return {
    phase: world.phase,
    score: Math.floor(world.score),
    bestScore: world.bestScore,
    newRecord: world.newRecord,
    distanceMeters: Math.floor(world.distanceMeters),
    tier: world.tier,
    combo: world.combo,
    maxCombo: world.maxCombo,
    comboDecayRatio: world.combo > 0 ? clamp(world.comboTimer / COMBO_WINDOW_SEC, 0, 1) : 0,
    surgeRatio: world.surgeCharge / SURGE_MAX,
    surgeActive: world.surgeActive,
    surgeRemainingRatio: world.surgeActive ? clamp(world.surgeTimer / SURGE_DURATION_SEC, 0, 1) : 0,
    flames: world.lantern.flames,
    maxFlames: world.lantern.maxFlames,
    hasHalo: world.lantern.hasHalo,
    surfing: world.lantern.surfing,
    gatesCleared: world.gatesCleared,
    perfectThreads: world.perfectThreads,
    sparksCollected: world.sparksCollected,
    squallsMelted: world.squallsMelted,
    skyLabel: sky.label,
    windSpeedKph: Math.round(world.currentSpeed * 0.14),
    muted: solsticeAudio.isMuted(),
  };
}
