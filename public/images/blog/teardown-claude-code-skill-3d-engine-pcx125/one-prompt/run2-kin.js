// Honda PCX125 (2021, eSP+) single-cylinder kinematics. Engine space is millimetres in the cylinder frame: crank axis
// on z, the bore axis on +y, the crank at the origin. The whole engine is tilted forward by E.tilt in the world.
// Bore, stroke, compression ratio, power and torque are Honda's published figures; every value marked ASSUMED is not.
export const E = {
  bore: 53.5,
  stroke: 55.5,
  r: 55.5 / 2,
  cr: 11.5,
  rod: 97, // ASSUMED: rod centre-to-centre
  comp: 25, // ASSUMED: piston pin to crown
  squish: 3.5, // ASSUMED: crown to head face at TDC
  tilt: 80, // ASSUMED: cylinder axis from vertical, leaning forward
};
export const SPEC = {powerKw: 9.2, powerRpm: 8750, torqueNm: 11.8, torqueRpm: 6500};
export const STROKE = E.stroke;
export const DECK = E.r + E.rod + E.comp + E.squish;
export const CAM_Y = DECK + 82;
export const DISP_CC = ((Math.PI / 4) * E.bore ** 2 * E.stroke) / 1000;
export const VC_CC = DISP_CC / (E.cr - 1);
export const IDLE_RPM = 1700; // ASSUMED
export const RPM_MAX = 10000;
// sprockets: the cam turns once every two crank turns
export const SPROCKET = {crank: 16, cam: 32}; // ASSUMED tooth counts, ratio fixed at 1:2 by the four-stroke cycle

const D2R = Math.PI / 180;
const mod = (a, m) => ((a % m) + m) % m;

/** crank pin in the cylinder frame, clockwise from +y seen from +z */
export const pinXY = (th) => [E.r * Math.sin(th * D2R), E.r * Math.cos(th * D2R)];
/** piston pin height above the crank axis (exact slider-crank) */
export const pistonS = (th) => {
  const [x, y] = pinXY(th);
  return y + Math.sqrt(E.rod * E.rod - x * x);
};
export const S_TDC = E.r + E.rod;
export const S_BDC = E.rod - E.r;
/** piston speed in m/s at crank angle th and engine speed rpm (positive = toward the head) */
export const pistonVel = (th, rpm) => ((pistonS(th + 0.5) - pistonS(th - 0.5)) * rpm * 6) / 1000;
export const meanPistonSpeed = (rpm) => (2 * E.stroke * rpm) / 60000;

/** four-stroke phase in degrees after the firing TDC: 0-180 power, 180-360 exhaust, 360-540 intake, 540-720 compression */
export const psi = (th) => mod(th, 720);
export const STROKES = ['POWER', 'EXHAUST', 'INTAKE', 'COMPRESSION'];
export const STROKE_ZH = {POWER: '爆發', EXHAUST: '排氣', INTAKE: '進氣', COMPRESSION: '壓縮'};
export const strokeOf = (ps) => STROKES[Math.floor(mod(ps, 720) / 180)];

// valves, ASSUMED: timing (degrees after firing TDC), lift, head diameters, angle of each valve from the bore axis
export const VALVE = {ex: [145, 365], in: [355, 575], lift: 7.0, dIn: 21.5, dEx: 19, angle: 13};
const bump = (ps, [a, b]) => {
  const x = mod(ps - a, 720) / (b - a);
  return x >= 0 && x <= 1 ? Math.sin(Math.PI * x) ** 2 : 0;
};
export const liftEx = (ps) => bump(ps, VALVE.ex);
export const liftIn = (ps) => bump(ps, VALVE.in);
/** piston position as a fraction of the stroke from TDC (0 at TDC, 1 at BDC) */
export const pistonFrac = (ps) => (S_TDC - pistonS(ps)) / STROKE;
/** cylinder volume in units of the clearance volume (1 at TDC, cr at BDC) */
export const volume = (ps) => 1 + (E.cr - 1) * pistonFrac(ps);
/** chamber pressure in bar, a model: polytropic compression, a fast burn after TDC, polytropic expansion */
export const pressure = (ps) => {
  ps = mod(ps, 720);
  const V = volume(ps);
  if (ps >= 360 && ps < 540) return 0.9;
  if (ps >= 180 && ps < 360) return 1.1 + 0.4 * Math.max(0, 1 - (ps - 180) / 40);
  if (ps >= 540) return Math.max(0.9, 0.95 * Math.pow(E.cr / V, 1.32));
  const comp = 0.95 * Math.pow(E.cr / V, 1.32);
  const burn = 52 * Math.pow(1 / V, 1.28);
  const k = Math.min(1, ps / 10);
  return Math.max(1.1, comp + (burn - comp) * (k * k * (3 - 2 * k)));
};
/** the charge colour key: 0 air & fuel, 1 compressed, 2 combustion, 3 exhaust */
export const chargeOf = (ps) => {
  ps = mod(ps, 720);
  if (ps < 60) return 2;
  if (ps < 360) return 3;
  if (ps < 540) return 0;
  return 1;
};
/** the spark: lit for the last 12° before firing TDC */
export const sparkOf = (ps) => {
  ps = mod(ps, 720);
  return ps > 708 ? Math.sin(((ps - 708) / 12) * Math.PI) : 0;
};
/** CVT drive pulley belt radius in mm, ASSUMED: low ratio until 2,500 rpm, top ratio from 7,500 rpm */
export const cvtBeltR = (rpm) => {
  const k = Math.min(1, Math.max(0, (rpm - 2500) / 5000));
  return 24 + 22 * k * k * (3 - 2 * k);
};
/** cylinder frame (mm) to world (m): the engine leans forward by E.tilt about z */
const TS = Math.sin(E.tilt * D2R);
const TC = Math.cos(E.tilt * D2R);
export const toWorld = (x, y, z, lift = 0) => [(x * TC + y * TS) * 0.001, (-x * TS + y * TC) * 0.001 + lift, z * 0.001];
