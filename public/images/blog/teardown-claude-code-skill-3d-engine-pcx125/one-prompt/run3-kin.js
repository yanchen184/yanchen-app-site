// Honda PCX125 (2021, eSP+) single-cylinder kinematics. One input: crank angle th in degrees, 0 = firing TDC.
// Engine space is millimetres. Crank axis on z, y up; the cylinder lies almost flat, pointing forward (+x) and tilted
// up by TILT. Cylinder frame: s along the bore from the crank axis, p across it (toward the intake side).
//
// Official (Honda): bore 53.5 mm, stroke 55.5 mm, compression 11.5 : 1, SOHC 4 valves, liquid-cooled,
// 9.0 kW at 8,750 rpm, 11.8 N·m at 6,500 rpm. Everything in ASSUMED is an estimate, not a published figure.
export const SPEC = {bore: 53.5, stroke: 55.5, cr: 11.5, kw: 9.0, kwRpm: 8750, nm: 11.8, nmRpm: 6500};
export const ASSUMED = {rod: 92, offset: 4, compH: 24, tilt: 10, camLift: 6.1, rocker: 1.1, valveIn: 19, valveEx: 16.5};

export const TILT = ASSUMED.tilt;
const D2R = Math.PI / 180;
const L = ASSUMED.rod;
const e = ASSUMED.offset;
// crank radius solved so that the offset slider-crank still sweeps exactly the published stroke
const strokeOf = (r) => Math.sqrt((L + r) ** 2 - e * e) - Math.sqrt((L - r) ** 2 - e * e);
let r = SPEC.stroke / 2;
for (let i = 0; i < 30; i++) r -= (strokeOf(r) - SPEC.stroke) / 2;
export const E = {bore: SPEC.bore, r, rod: L, e, compH: ASSUMED.compH, cr: SPEC.cr};
export const STROKE = strokeOf(r);
export const DISP_CC = ((Math.PI / 4) * SPEC.bore ** 2 * STROKE) / 1000;
export const VC_CC = DISP_CC / (SPEC.cr - 1);

// the crank pin angle from the bore axis at TDC and BDC: with the offset they are not 180° apart
const aT = Math.asin(e / (L + r));
const aB = Math.PI + Math.asin(e / (L - r));
export const DOWN = (aB - aT) / D2R; // crank degrees from TDC to BDC (> 180)
export const S_TDC = Math.sqrt((L + r) ** 2 - e * e);
export const S_BDC = S_TDC - STROKE;
export const DECK = S_TDC + E.compH; // crown at TDC sits flush with the deck
export const CHAMBER_H = (VC_CC * 1000) / ((Math.PI / 4) * SPEC.bore ** 2); // clearance volume as an equivalent height

const mod = (a, m) => ((a % m) + m) % m;
/** crank pin in the cylinder frame [p, s] */
export const pinPS = (th) => {
  const a = th * D2R + aT;
  return [r * Math.sin(a), r * Math.cos(a)];
};
/** piston pin distance s along the bore, the crank pin [p,s], the piston pin [p,s] */
export const piston = (th) => {
  const P = pinPS(th);
  const s = P[1] + Math.sqrt(L * L - (e - P[0]) ** 2);
  return {s, P, pin: [e, s]};
};
/** 0 at TDC, 1 at BDC */
export const pistonFrac = (th) => (S_TDC - piston(th).s) / STROKE;
export const volume = (th) => 1 + (E.cr - 1) * pistonFrac(th);

// cylinder frame → engine XY
const ct = Math.cos(TILT * D2R);
const st = Math.sin(TILT * D2R);
export const B_AX = [ct, st]; // along the bore
export const P_AX = [-st, ct]; // across, toward the intake (up)
export const toXY = (p, s) => [s * B_AX[0] + p * P_AX[0], s * B_AX[1] + p * P_AX[1]];

// four strokes, measured from firing TDC: the down strokes last DOWN degrees
export const BOUNDS = [0, DOWN, 360, 360 + DOWN, 720];
export const STROKES = ['POWER', 'EXHAUST', 'INTAKE', 'COMPRESSION'];
export const strokeIdx = (th) => {
  const ps = mod(th, 720);
  return ps < BOUNDS[1] ? 0 : ps < 360 ? 1 : ps < BOUNDS[3] ? 2 : 3;
};

// valve events (degrees after firing TDC), a smooth bump each; the timing is an estimate
export const VALVE = {ex: [135, 385], in: [335, 590]};
export const VALVE_LIFT = ASSUMED.camLift * ASSUMED.rocker;
const bump = (ps, [a, b]) => {
  const x = mod(ps - a, 720) / (b - a);
  return x >= 0 && x <= 1 ? Math.sin(Math.PI * x) ** 2 : 0;
};
export const liftEx = (th) => bump(mod(th, 720), VALVE.ex);
export const liftIn = (th) => bump(mod(th, 720), VALVE.in);

// chamber pressure in bar: polytropic compression, a burn just after TDC, polytropic expansion. A model, scaled by load
export const SPARK = -14; // degrees before TDC
export const pressure = (th, load = 1) => {
  const ps = mod(th, 720);
  const V = volume(ps);
  const pin = 0.35 + 0.6 * load; // manifold pressure: throttled at idle
  if (ps >= 360 && ps < BOUNDS[3]) return pin;
  if (ps >= BOUNDS[1] && ps < 360) return 1.1 + 2.2 * Math.max(0, 1 - (ps - BOUNDS[1]) / 35);
  const comp = pin * Math.pow(E.cr / V, 1.32);
  if (ps >= BOUNDS[3]) return Math.max(pin, comp);
  const burn = (pin / 0.95) * 52 * Math.pow(1 / V, 1.28);
  const k = Math.min(1, ps / 12);
  return Math.max(1.1, comp + (burn - comp) * (k * k * (3 - 2 * k)));
};
/** charge colour key: 0 air & fuel, 1 compressed, 2 combustion, 3 exhaust */
export const chargeOf = (th) => {
  const ps = mod(th, 720);
  if (ps < 60 || ps >= 720 + SPARK) return 2;
  if (ps < 360) return 3;
  if (ps < BOUNDS[3]) return 0;
  return 1;
};
export const psi = (th) => mod(th, 720);

// cam drive: 2 : 1 by a chain (tooth counts are estimates)
export const CHAIN = {pitch: 6.35, crankT: 16, camT: 32};
export const sprocketR = (n) => CHAIN.pitch / (2 * Math.sin(Math.PI / n));
