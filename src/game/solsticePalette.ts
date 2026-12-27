export const BEST_SCORE_STORAGE_KEY = 'solstice_gust_best_v1';
export const MUTE_STORAGE_KEY = 'solstice_gust_muted_v1';

export const MAX_FLAMES = 3;
export const COMBO_WINDOW_SEC = 4.2;
export const MAX_MULTIPLIER = 8;
export const SURGE_MAX = 100;
export const SURGE_DURATION_SEC = 6.5;
export const GRACE_DURATION_SEC = 1.6;
export const SKY_LOOP_SECONDS = 90;

// Warm winter-hearth harmonic notes (D major pentatonic / add9 bell tones)
export const CHIME_FREQUENCIES = [
  587.33, // D5
  659.25, // E5
  739.99, // F#5
  880.0,  // A5
  987.77, // B5
  1174.66, // D6
  1318.51, // E6
  1479.98, // F#6
];

export interface ValleyAtmosphere {
  label: string;
  top: [number, number, number];
  middle: [number, number, number];
  horizon: [number, number, number];
  moonOrSun: [number, number, number];
  celestialGlow: [number, number, number];
  celestialX: number;
  celestialY: number;
  auroraAlpha: number;
  auroraPrimary: [number, number, number];
  auroraSecondary: [number, number, number];
  starAlpha: number;
  ridgeFar: [number, number, number];
  ridgeMid: [number, number, number];
  ridgeNear: [number, number, number];
  snowCap: [number, number, number];
  wheatField: [number, number, number];
  waterTop: [number, number, number];
  waterBottom: [number, number, number];
  hutSilhouette: [number, number, number];
}

export const VALLEY_ATMOSPHERES: ValleyAtmosphere[] = [
  // 0: Alpenglow Dusk
  {
    label: 'Alpenglow Dusk',
    top: [24, 30, 68],
    middle: [84, 58, 108],
    horizon: [222, 134, 96],
    moonOrSun: [255, 236, 198],
    celestialGlow: [255, 168, 108],
    celestialX: 0.78,
    celestialY: 0.56,
    auroraAlpha: 0.34,
    auroraPrimary: [82, 224, 184],
    auroraSecondary: [148, 130, 246],
    starAlpha: 0.55,
    ridgeFar: [58, 56, 98],
    ridgeMid: [42, 46, 82],
    ridgeNear: [28, 36, 62],
    snowCap: [236, 210, 214],
    wheatField: [120, 86, 64],
    waterTop: [62, 54, 92],
    waterBottom: [18, 22, 46],
    hutSilhouette: [20, 22, 42],
  },
  // 1: Aurora Night
  {
    label: 'Aurora Night',
    top: [8, 15, 38],
    middle: [18, 42, 74],
    horizon: [44, 92, 114],
    moonOrSun: [238, 246, 255],
    celestialGlow: [128, 224, 212],
    celestialX: 0.72,
    celestialY: 0.24,
    auroraAlpha: 0.78,
    auroraPrimary: [52, 235, 168],
    auroraSecondary: [96, 182, 245],
    starAlpha: 0.96,
    ridgeFar: [26, 48, 76],
    ridgeMid: [18, 34, 58],
    ridgeNear: [12, 24, 42],
    snowCap: [176, 218, 232],
    wheatField: [58, 66, 68],
    waterTop: [22, 52, 78],
    waterBottom: [8, 16, 34],
    hutSilhouette: [10, 18, 34],
  },
  // 2: Harvest Dawn
  {
    label: 'Harvest Dawn',
    top: [28, 64, 118],
    middle: [98, 134, 174],
    horizon: [250, 206, 138],
    moonOrSun: [255, 248, 214],
    celestialGlow: [255, 204, 116],
    celestialX: 0.82,
    celestialY: 0.58,
    auroraAlpha: 0.14,
    auroraPrimary: [134, 239, 172],
    auroraSecondary: [253, 224, 71],
    starAlpha: 0.12,
    ridgeFar: [74, 96, 132],
    ridgeMid: [56, 76, 108],
    ridgeNear: [38, 56, 80],
    snowCap: [252, 240, 220],
    wheatField: [158, 118, 68],
    waterTop: [96, 112, 138],
    waterBottom: [30, 48, 78],
    hutSilhouette: [24, 34, 52],
  },
];

export function blendAtmosphere(skyClock: number): ValleyAtmosphere {
  const count = VALLEY_ATMOSPHERES.length;
  const cursor = ((skyClock / SKY_LOOP_SECONDS) * count) % count;
  const idxA = Math.floor(cursor) % count;
  const idxB = (idxA + 1) % count;
  const raw = cursor - Math.floor(cursor);
  const t = raw * raw * (3 - 2 * raw);

  const mix = (a: number, b: number) => a + (b - a) * t;
  const mixRgb = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [
    Math.round(mix(a[0], b[0])),
    Math.round(mix(a[1], b[1])),
    Math.round(mix(a[2], b[2])),
  ];

  const a = VALLEY_ATMOSPHERES[idxA];
  const b = VALLEY_ATMOSPHERES[idxB];

  return {
    label: t < 0.5 ? a.label : b.label,
    top: mixRgb(a.top, b.top),
    middle: mixRgb(a.middle, b.middle),
    horizon: mixRgb(a.horizon, b.horizon),
    moonOrSun: mixRgb(a.moonOrSun, b.moonOrSun),
    celestialGlow: mixRgb(a.celestialGlow, b.celestialGlow),
    celestialX: mix(a.celestialX, b.celestialX),
    celestialY: mix(a.celestialY, b.celestialY),
    auroraAlpha: mix(a.auroraAlpha, b.auroraAlpha),
    auroraPrimary: mixRgb(a.auroraPrimary, b.auroraPrimary),
    auroraSecondary: mixRgb(a.auroraSecondary, b.auroraSecondary),
    starAlpha: mix(a.starAlpha, b.starAlpha),
    ridgeFar: mixRgb(a.ridgeFar, b.ridgeFar),
    ridgeMid: mixRgb(a.ridgeMid, b.ridgeMid),
    ridgeNear: mixRgb(a.ridgeNear, b.ridgeNear),
    snowCap: mixRgb(a.snowCap, b.snowCap),
    wheatField: mixRgb(a.wheatField, b.wheatField),
    waterTop: mixRgb(a.waterTop, b.waterTop),
    waterBottom: mixRgb(a.waterBottom, b.waterBottom),
    hutSilhouette: mixRgb(a.hutSilhouette, b.hutSilhouette),
  };
}
