// Honda PCX125 (2021, eSP+ JK05) kinematics. Engine space is millimetres: crank axis on z, the cylinder axis on +y,
// the cylinder offset by E.off along +x. One input: psi, the cycle angle in degrees after firing TDC (0..720).
// Published (Honda, 21YM PCX125 press kit): bore 53.5, stroke 55.5, compression 11.5:1, 9.2 kW @ 8,750, 11.8 Nm @ 6,500.
// Assumed (not published): rod length, offset, valve timing and lift, valve sizes, ignition advance, idle speed.
export const E = {
  bore: 53.5,
  stroke: 55.5,
  cr: 11.5,
  rod: 94, // assumed
  off: 5, // assumed
  comp: 21, // piston pin to crown, assumed
  tilt: 80, // cylinder lean forward from vertical, assumed
  idle: 1700, // assumed
  rpmPower: 8750,
  rpmTorque: 6500,
  kW: 9.2,
  Nm: 11.8,
};
export const ASSUMED = ['rod', 'off', 'comp', 'tilt', 'idle', 'valves', 'ign'];

// crank radius: with the cylinder offset the stroke is a little longer than 2r, so r is solved for the published stroke
const strokeOfR = (r) => Math.sqrt((E.rod + r) ** 2 - E.off ** 2) - Math.sqrt((E.rod - r) ** 2 - E.off ** 2);
export const R = (() => {
  let lo = 20;
  let hi = 35;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (strokeOfR(m) < E.stroke) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
})();
const D2R = Math.PI / 180;
const mod = (a, m) => ((a % m) + m) % m;
export const S_TDC = Math.sqrt((E.rod + R) ** 2 - E.off ** 2);
export const S_BDC = Math.sqrt((E.rod - R) ** 2 - E.off ** 2);
export const STROKE = S_TDC - S_BDC;
export const AREA = (Math.PI / 4) * E.bore ** 2; // mm²
export const DISP_CC = (AREA * STROKE) / 1000;
// crank angle (clockwise from +y, seen from +z) at TDC and BDC
export const PHI_TDC = Math.asin(E.off / (E.rod + R)) / D2R;
export const PHI_BDC = 180 + Math.asin(E.off / (E.rod - R)) / D2R;
export const DOWN_DEG = PHI_BDC - PHI_TDC; // crank degrees from TDC to BDC: more than 180 with the offset

export const phiOf = (ps) => ps + PHI_TDC;
export const pinXY = (phi) => [R * Math.sin(phi * D2R), R * Math.cos(phi * D2R)];
/** piston pin height s along the cylinder axis for crank angle phi */
export const pinS = (phi) => {
  const [x, y] = pinXY(phi);
  return y + Math.sqrt(E.rod ** 2 - (x - E.off) ** 2);
};
/** rod angle from the cylinder axis, degrees */
export const rodAngle = (phi) => Math.asin((pinXY(phi)[0] - E.off) / E.rod) / D2R;
export const pistonFrac = (ps) => (S_TDC - pinS(phiOf(ps))) / STROKE;
export const volume = (ps) => 1 + (E.cr - 1) * pistonFrac(ps);

export const STROKES = ['POWER', 'EXHAUST', 'INTAKE', 'COMPRESSION'];
export const strokeOf = (ps) => STROKES[Math.floor(mod(ps, 720) / 180)];

// valves (assumed timing): exhaust opens 35° BBDC, closes 5° ATDC; intake opens 5° BTDC, closes 35° ABDC
export const VALVE = {ex: [145, 365], in: [355, 575], liftIn: 7.0, liftEx: 6.5, dIn: 21, dEx: 18};
const bump = (ps, [a, b]) => {
  const x = mod(ps - a, 720) / (b - a);
  return x >= 0 && x <= 1 ? Math.sin(Math.PI * x) ** 2 : 0;
};
export const liftEx = (ps) => bump(ps, VALVE.ex);
export const liftIn = (ps) => bump(ps, VALVE.in);
export const IGN = 15; // spark, degrees before firing TDC (assumed)
export const spark = (ps) => {
  const d = mod(ps + IGN, 720);
  return d < 8 ? 1 - d / 8 : 0;
};

/** chamber pressure in bar: polytropic compression, a burn over the first 10° after TDC, polytropic expansion */
export const pressure = (ps) => {
  ps = mod(ps, 720);
  const V = volume(ps);
  if (ps >= 360 && ps < 540) return 0.9;
  if (ps >= 180 && ps < 360) return 1.1 + 0.4 * Math.max(0, 1 - (ps - 180) / 40);
  const comp = 0.95 * Math.pow(E.cr / V, 1.32);
  if (ps >= 540) return Math.max(0.9, comp);
  const burn = 58 * Math.pow(1 / V, 1.28);
  const k = Math.min(1, ps / 10);
  return Math.max(1.1, comp + (burn - comp) * (k * k * (3 - 2 * k)));
};
/** gas force on the crown in kN (gauge pressure × bore area) */
export const force = (ps) => ((pressure(ps) - 1) * 0.1 * AREA) / 1000;
/** mean piston speed in m/s */
export const pistonSpeed = (rpm) => (2 * STROKE * rpm) / 60000;
/** 0 air & fuel, 1 compressed, 2 combustion, 3 exhaust */
export const chargeOf = (ps) => {
  ps = mod(ps, 720);
  if (ps < 60) return 2;
  if (ps < 360) return 3;
  if (ps < 540) return 0;
  return 1;
};

// cam chain (assumed tooth counts, 2:1) and the CVT drive pulley's belt radius (assumed range)
export const CHAIN = {pitch: 6.35, zCrank: 16, zCam: 32};
export const beltR = (rpm) => 22 + 28 * Math.min(1, Math.max(0, (rpm - 2500) / 5000));
