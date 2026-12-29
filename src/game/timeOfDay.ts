/** Distance-driven day -> sunset -> night -> dawn cycle. Pure logic, no Three.js. */

export const CYCLE_DISTANCE = 4500;

export type Rgb = readonly [number, number, number];
export type PeriodLabel = "day" | "sunset" | "night" | "dawn";

export interface DayPalette {
  phase: number;
  label: PeriodLabel;
  skyTop: Rgb;
  skyMid: Rgb;
  skyHorizon: Rgb;
  fog: Rgb;
  hemiSky: Rgb;
  hemiGround: Rgb;
  hemiIntensity: number;
  sunColor: Rgb;
  sunIntensity: number;
  sunElevation: number;
  night: number;
}

interface Keyframe {
  at: number;
  skyTop: Rgb;
  skyMid: Rgb;
  skyHorizon: Rgb;
  fog: Rgb;
  hemiSky: Rgb;
  hemiGround: Rgb;
  hemiIntensity: number;
  sunColor: Rgb;
  sunIntensity: number;
  sunElevation: number;
  night: number;
}

const KEYS: readonly Keyframe[] = [
  {
    at: 0.0,
    skyTop: [47, 111, 176],
    skyMid: [134, 191, 230],
    skyHorizon: [211, 236, 247],
    fog: [191, 224, 242],
    hemiSky: [230, 244, 255],
    hemiGround: [93, 122, 62],
    hemiIntensity: 1.25,
    sunColor: [255, 241, 214],
    sunIntensity: 2.6,
    sunElevation: 60,
    night: 0,
  },
  {
    at: 0.30,
    skyTop: [54, 46, 108],
    skyMid: [196, 102, 86],
    skyHorizon: [250, 178, 108],
    fog: [224, 152, 112],
    hemiSky: [255, 198, 160],
    hemiGround: [92, 68, 52],
    hemiIntensity: 1.05,
    sunColor: [255, 168, 96],
    sunIntensity: 2.2,
    sunElevation: 24,
    night: 0.25,
  },
  {
    at: 0.58,
    skyTop: [14, 26, 56],
    skyMid: [28, 50, 92],
    skyHorizon: [48, 76, 118],
    fog: [36, 58, 94],
    hemiSky: [140, 178, 235],
    hemiGround: [48, 66, 82],
    hemiIntensity: 0.85,
    sunColor: [184, 214, 255],
    sunIntensity: 1.5,
    sunElevation: 42,
    night: 1.0,
  },
  {
    at: 0.84,
    skyTop: [58, 78, 140],
    skyMid: [182, 134, 164],
    skyHorizon: [248, 198, 154],
    fog: [214, 178, 166],
    hemiSky: [245, 216, 200],
    hemiGround: [88, 92, 66],
    hemiIntensity: 1.1,
    sunColor: [255, 204, 152],
    sunIntensity: 2.1,
    sunElevation: 28,
    night: 0.2,
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), Math.round(lerp(a[2], b[2], t))];
}

export function rgbCss(c: Rgb): string {
  return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
}

export function rgbHex(c: Rgb): number {
  return (c[0] << 16) | (c[1] << 8) | c[2];
}

export function timeOfDayAt(distance: number): DayPalette {
  const phase = (((distance % CYCLE_DISTANCE) + CYCLE_DISTANCE) % CYCLE_DISTANCE) / CYCLE_DISTANCE;
  let i = 0;
  while (i + 1 < KEYS.length && phase >= KEYS[i + 1].at) i++;
  const a = KEYS[i];
  const b = KEYS[(i + 1) % KEYS.length];
  const span = i + 1 < KEYS.length ? b.at - a.at : 1 - a.at;
  const raw = span > 0 ? (phase - a.at) / span : 0;
  const t = raw * raw * (3 - 2 * raw);
  const label: PeriodLabel =
    phase < 0.2 || phase >= 0.92 ? "day" : phase < 0.45 ? "sunset" : phase < 0.74 ? "night" : "dawn";
  return {
    phase,
    label,
    skyTop: lerpRgb(a.skyTop, b.skyTop, t),
    skyMid: lerpRgb(a.skyMid, b.skyMid, t),
    skyHorizon: lerpRgb(a.skyHorizon, b.skyHorizon, t),
    fog: lerpRgb(a.fog, b.fog, t),
    hemiSky: lerpRgb(a.hemiSky, b.hemiSky, t),
    hemiGround: lerpRgb(a.hemiGround, b.hemiGround, t),
    hemiIntensity: lerp(a.hemiIntensity, b.hemiIntensity, t),
    sunColor: lerpRgb(a.sunColor, b.sunColor, t),
    sunIntensity: lerp(a.sunIntensity, b.sunIntensity, t),
    sunElevation: lerp(a.sunElevation, b.sunElevation, t),
    night: lerp(a.night, b.night, t),
  };
}
