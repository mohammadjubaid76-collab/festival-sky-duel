export type RunPhase = 'TITLE' | 'ACTIVE' | 'PAUSED' | 'SUMMARY';

export type SparkKind = 'wheat' | 'ember' | 'halo';

export interface RibbonNode {
  x: number;
  y: number;
}

export interface LanternPlayer {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tilt: number;
  radius: number;
  flames: number;
  maxFlames: number;
  hasHalo: boolean;
  graceTimer: number;
  surfing: boolean;
  ribbon: RibbonNode[];
}

export interface ToranGate {
  id: number;
  x: number;
  gapCenterY: number;
  gapHeight: number;
  width: number;
  passed: boolean;
  perfectAwarded: boolean;
  driftAmp: number;
  driftSpeed: number;
  baseGapY: number;
  phase: number;
  bellSwing: number;
}

export interface HarvestSpark {
  id: number;
  kind: SparkKind;
  x: number;
  y: number;
  baseY: number;
  radius: number;
  age: number;
  phase: number;
  drawn: boolean;
}

export interface WindStream {
  id: number;
  x: number;
  y: number;
  length: number;
  thickness: number;
  phase: number;
  intensity: number;
}

export interface SnowSquall {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  spin: number;
  phase: number;
}

export interface FrostMoth {
  id: number;
  x: number;
  y: number;
  baseY: number;
  speed: number;
  radius: number;
  phase: number;
  amp: number;
  wingPhase: number;
}

export interface FxParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  rotation: number;
  vRot: number;
  kind: 'ember' | 'snow' | 'ring' | 'diamond' | 'leaf';
  gravity: number;
}

export interface ScoreCallout {
  x: number;
  y: number;
  vy: number;
  label: string;
  sublabel?: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

export interface Snowflake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vxBias: number;
  alpha: number;
  phase: number;
}

export interface StarSpec {
  x: number;
  y: number;
  r: number;
  phase: number;
}

export interface PineTree {
  x: number;
  h: number;
  w: number;
  tiers: number;
}

export interface VillageHut {
  x: number;
  w: number;
  h: number;
  roofPitch: number;
  lit: boolean;
}

export interface ValleyHudState {
  phase: RunPhase;
  score: number;
  bestScore: number;
  newRecord: boolean;
  distanceMeters: number;
  tier: number;
  combo: number;
  maxCombo: number;
  comboDecayRatio: number;
  surgeRatio: number; // 0..1
  surgeActive: boolean;
  surgeRemainingRatio: number;
  flames: number;
  maxFlames: number;
  hasHalo: boolean;
  surfing: boolean;
  gatesCleared: number;
  perfectThreads: number;
  sparksCollected: number;
  squallsMelted: number;
  skyLabel: string;
  windSpeedKph: number;
  muted: boolean;
}

export interface ControlInput {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  pointerDown: boolean;
  pointerX: number;
  pointerY: number;
  isTouch: boolean;
}

export interface ValleyWorld {
  phase: RunPhase;
  width: number;
  height: number;
  riverTopY: number;
  ceilingY: number;
  time: number;
  skyClock: number;
  scrollX: number;
  baseSpeed: number;
  currentSpeed: number;
  distanceMeters: number;
  tier: number;
  score: number;
  bestScore: number;
  newRecord: boolean;
  combo: number;
  maxCombo: number;
  comboTimer: number;
  surgeCharge: number; // 0..100
  surgeActive: boolean;
  surgeTimer: number;
  gatesCleared: number;
  perfectThreads: number;
  sparksCollected: number;
  squallsMelted: number;
  shakeMag: number;
  shakeX: number;
  shakeY: number;
  freezeTimer: number;
  flashAlpha: number;
  flashTint: string;
  streamWasActive: boolean;
  nextEntityId: number;
  gateCooldown: number;
  sparkCooldown: number;
  streamCooldown: number;
  squallCooldown: number;
  mothCooldown: number;
  haloCooldown: number;
  lantern: LanternPlayer;
  gates: ToranGate[];
  sparks: HarvestSpark[];
  streams: WindStream[];
  squalls: SnowSquall[];
  moths: FrostMoth[];
  particles: FxParticle[];
  callouts: ScoreCallout[];
  snowflakes: Snowflake[];
  stars: StarSpec[];
  pinesFar: PineTree[];
  pinesNear: PineTree[];
  huts: VillageHut[];
}
