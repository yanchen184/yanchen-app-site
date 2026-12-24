// my_video.js: "The paper hat", 5 seconds, starring Mochi. See STORYBOARD.md.
//   Shot A (0–2.1 s): Mochi folds a sheet into a plane, shows it off overhead and winds up.
//   Shot B (2.1–5 s): the throw, one big loop, the landing on Mochi's head, and pride.
// Flat washes and ink only (no watercolour fills), so it renders on a CPU.
(() => {
  const C = {
    sky: '#A5D3E6', cloud: '#F6F3E8', far: '#86B8B4', mid: '#7FB08A', grass: '#94BF6B', tuft: '#5F8F4E',
    body: '#FFFAF1', shade: '#E9DCE3', cheek: '#F5A3AE', mouth: '#B5475A',
    paperIn: '#FFD678', red: '#E8604C', redLt: '#F2836B', redDk: '#B5402F'
  };
  const CUT = 2.1, GX = 760, GY = 900, U = 30;      // where the cut is; Mochi's ground point and size, the same in both shots
  const mix2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

  // ---------- set ----------
  function cloud(key, x, y, s) {
    boilSeed(key);
    const lobes = [[-1.7, 0, .6], [-.85, -.45, .8], [.2, -.75, 1], [1.2, -.3, .75], [1.9, .05, .5]], p = [];
    for (const [cx, cy, r] of lobes) for (let i = 0; i <= 6; i++) {
      const a = Math.PI * (1.08 + i / 6 * .84); p.push([x + (cx + Math.cos(a) * r) * s, y + (cy + Math.sin(a) * r) * s + jit(1)]);
    }
    p.push([x + 2.3 * s, y + .45 * s], [x - 2.2 * s, y + .45 * s]);
    paint(p, { wash: C.cloud, ink: null });
  }
  const ridge = (x, base, a, f, ph) => base - a * Math.sin(x * f + ph) - a * .4 * Math.sin(x * f * 2.3 + ph * 2);
  function hills(key, base, a, f, ph, col, dx, sw) {
    boilSeed(key);
    const top = []; for (let x = -500; x <= W + 500; x += 90) top.push([x + dx, ridge(x, base, a, f, ph)]);
    paint([...top, [W + 500 + dx, H + 500], [-500 + dx, H + 500]], { wash: col, ink: null });
    if (sw) for (let i = 0; i < top.length - 1; i += 8) inkLine(top.slice(i, i + 9), sw, PAL.ink, 'inkfine', .5);
  }
  function meadow(t, camX) {
    const par = k => (camX - W / 2) * k;            // far layers follow the camera a little: depth by parallax
    boilSeed('sky');
    paint(rectPts(-500, -500, W + 1000, H + 1000), { wash: C.sky, ink: null });
    cloud('c1', 330 + t * 9 + par(.7), 250, 74); cloud('c2', 1230 + t * 6 + par(.75), 380, 52); cloud('c4', 505 + t * 8 + par(.7), 585, 40); cloud('c5', 1090 + t * 7 + par(.7), 640, 30); cloud('c3', 1730 + t * 10 + par(.7), 190, 82);
    hills('far', 735, 46, .0042, .6, C.far, par(.5), 0);
    hills('mid', 800, 30, .0061, 2.4, C.mid, par(.3), .5);
    hills('near', 868, 8, .0035, .4, C.grass, 0, .9);
    for (let i = 0; i < 13; i++) {                  // tufts and a few flowers, swaying out of step
      boilSeed('tuft' + i);
      const x = 40 + i * 152 + 70 * hash(i), y = 915 + 120 * hash(i + 40), sw = wob(t, .5, hash(i + 7) * 3) * 5;
      if (Math.abs(x - GX) < 190 && y < 960) continue;
      for (const k of [-1, 0, 1]) inkLine([[x + k * 6, y], [x + k * 9 + sw * .5, y - 13], [x + k * 13 + sw, y - 24 - 8 * hash(i + k + 3)]], .7, C.tuft, 'inkfine', .4);
      if (i % 3 === 1) paint(ellPts(x + 26 + sw, y - 20, 8, 7, 10, .8), { wash: i % 2 ? C.cloud : C.paperIn, ink: PAL.ink, sw: .35 });
    }
  }

  // ---------- the paper ----------
  // Everything is in the paper's own flat space, nose toward +x. f1, f2: the two corners folding in; half: folded along
  // the middle; wing: the folded half opens into the plane. Folds are points crossing a crease, so they stay flat 2D.
  const SH = 2.15, SW = 1.85;
  const tipL = k => mix2([SH, -SW], [SH - SW, 0], k), tipR = k => mix2([SH, SW], [SH - SW, 0], k);
  function paper(x, y, s, rot, o = {}) {
    const { f1 = 1, f2 = 1, half = 1, wing = 1, part = 'all' } = o, sw = o.sw ?? .8;
    const c = Math.cos(rot), n = Math.sin(rot), to = p => [x + (p[0] * c - p[1] * n) * s, y + (p[0] * n + p[1] * c) * s];
    const sheet = (P, col) => paint(P.map(to), { wash: col, ink: PAL.ink, sw });
    boilSeed('paper' + part);
    if (half <= 0) {   // still flat: one sheet, whose corners are cut away only once they start to fold
      const cL = f1 > .02, cR = f2 > .02;
      sheet([[SH, 0], ...(cL ? [[SH - SW, -SW]] : [[SH, -SW]]), [-SH, -SW], [-SH, SW], ...(cR ? [[SH - SW, SW]] : [[SH, SW]])], C.paperIn);
      inkLine([[SH - .15, 0], [-SH + .15, 0]].map(to), .35, C.redLt, 'inkfine', 0);
      if (cL) sheet([[SH, 0], [SH - SW, -SW], tipL(f1)], f1 > .5 ? C.red : C.paperIn);
      if (cR) sheet([[SH, 0], [SH - SW, SW], tipR(f2)], f2 > .5 ? C.red : C.paperIn);
      return;
    }
    if (half < 1) {
      sheet([[SH, 0], [SH - SW, -SW], [-SH, -SW], [-SH, 0]], C.paperIn);
      sheet([[SH, 0], [SH - SW, -SW], tipL(f1)], f1 > .5 ? C.red : C.paperIn);
      const m = 1 - 2 * half, R = P => P.map(([a, b]) => [a, b * m]);
      sheet(R([[SH, 0], [SH - SW, SW], [-SH, SW], [-SH, 0]]), half > .5 ? C.red : C.paperIn);
      if (half <= .5) sheet(R([[SH, 0], [SH - SW, SW], tipR(f2)]), f2 > .5 ? C.red : C.paperIn);
      return;
    }
    const g = wing, N = mix2([SH, 0], [3.2, 0], g), K = mix2([-SH, 0], [-2.1, -.25], g);
    if (part !== 'top' && g > .05) sheet([N, K, mix2([-SH, 0], [-1.5, 1.35], g)], C.redDk);
    if (part === 'keel') return;
    sheet([N, mix2([SH - SW, -SW], [.25, -.8], g), mix2([-SH, -SW], [-2.7, -1.6], g), K], mixCol(C.red, C.redLt, g));
    if (g > .05) sheet([N, K, mix2([-SH, 0], [-3.4, .8], g)], C.red);
  }

  // ---------- Mochi ----------
  // mochi(x, y, u, o): (x, y) = ground point between the feet. Mochi is 10u wide and 7.8u tall. Every part goes through
  // one map (squash, lean, tilt), so face, hands and hat deform with the body. Options:
  //   sq (squash; negative stretches), lean (the top slides sideways, in u), rot, dy (u), lookX / lookY (-1..1, slides the face),
  //   eyes: dot | wide | happy | proud | squeeze, mouth: smile | o | open | grin | tongue | flat, squint 0..1, blush 0..1,
  //   turn 0..1 (the feet shift toward screen right), hL / hR: hand positions in u, bL: left shoulder, elbow: extra
  //   outward bend, lBehind / rBehind: that arm is painted behind the body,
  //   back(M) / mid(M): painted behind the body / between body and hands.
  function mapOf(x, y, u, o) {
    const sq = o.sq || 0, sx = 1 + sq * .75, sy = 1 - sq, c = Math.cos(o.rot || 0), n = Math.sin(o.rot || 0);
    return (a, b) => {
      const h = Math.max(0, -b) / 8, px = (a * sx + (o.lean || 0) * Math.pow(h, 1.5)) * u, py = b * sy * u;
      return [x + px * c - py * n, y + px * n + py * c + (o.dy || 0) * u];
    };
  }
  function mochi(x, y, u, o = {}) {
    const M = mapOf(x, y, u, o), map = P => P.map(p => M(p[0], p[1])), k = u / 30, turn = o.turn || 0;
    const j = .035, spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
    const air = -(o.dy || 0);
    boilSeed('m-shadow');
    paint(ellPts(x, y + 3 * k, (5.3 + (o.sq || 0) * 4 - air * .25) * u, .62 * u, 26, 1), { wash: C.tuft, ink: null });
    // body outline: a dome that sags at the bottom
    const outline = (e = 0) => { const P = []; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, s = Math.sin(a), c = Math.cos(a);
      P.push([spow(c, .86) * (4.75 + .3 * s) - e * .7, s < 0 ? -3.3 + spow(s, .92) * 4.5 : -3.3 + spow(s, .72) * 2.85]); } return P; };
    for (const s of [-1, 1]) { boilSeed('m-foot' + s); paint(ellPts(s * 1.75 + turn * .5, -.42, 1.05, .5, 16, j).map(p => M(p[0], p[1])), { wash: C.body, ink: PAL.ink, sw: .85 * k }); }

    // a dough nub: a rounded limb stretched out of the body, open where it joins
    const arm = (key, base, hand, over) => {
      boilSeed(key);
      const dx = hand[0] - base[0], dy = hand[1] - base[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, bow = ((o.elbow || 0) + Math.min(.9, d * .13)) * (key === 'm-armL' ? -1 : 1) * (nx < 0 ? -1 : 1);
      const L = [], R = [], w0 = .95, w1 = clamp(.92 - d * .03, .62, .85);
      for (let i = 0; i <= 5; i++) { const q = i / 5, b = Math.sin(q * Math.PI) * bow, w = lerp(w0, w1, q), cx = base[0] + dx * q + nx * b, cy = base[1] + dy * q + ny * b; L.push([cx + nx * w, cy + ny * w]); R.push([cx - nx * w, cy - ny * w]); }
      const cap = [], a0 = Math.atan2(ny, nx); for (let i = 1; i < 7; i++) { const a = a0 - i / 7 * Math.PI; cap.push([hand[0] + Math.cos(a) * w1 * 1.08, hand[1] + Math.sin(a) * w1 * 1.08]); }
      const P = map([...L, ...cap, ...R.reverse()].map(p => [p[0] + jit(j), p[1] + jit(j)]));
      paint(P, { wash: C.body, ink: null }); inkLine(over ? P.slice(1, -1) : P, .85 * k, PAL.ink, 'ink', .4);
    };
    const shoulder = (side, h) => { const r = clamp((-h[1] - 4.2) / 3); return [side * lerp(4, 2.7, r), lerp(-3.1, -4.8, r)]; };   // rises with the hand, staying inside the body
    const bL = o.bL || (o.hL && shoulder(-1, o.hL)), bR = o.hR && shoulder(1, o.hR);
    if (o.back) o.back(M);
    if (o.hR && o.rBehind) arm('m-armR', bR, o.hR, false);
    if (o.hL && o.lBehind) arm('m-armL', bL, o.hL, false);

    boilSeed('m-body');
    const B = outline().map(p => [p[0] + jit(j), p[1] + jit(j)]);
    paint(map(B), { wash: C.body, ink: null });
    // flat shade along the bottom, then the outline over it
    const low = outline().filter(p => p[1] > -2.9).sort((a, b) => b[0] - a[0]);
    paint(map([...low, ...low.slice().reverse().map(p => [p[0] * .985, Math.min(p[1], -1.35 - .95 * (p[0] / 5) ** 2)])]), { wash: C.shade, ink: null });
    paint(map(B), { ink: PAL.ink, sw: 1.05 * k });

    // face: the features slide together, which reads as a turn of the head
    const lx = clamp(o.lookX || 0, -1, 1), ly = clamp(o.lookY || 0, -1, 1), fx = lx * 1.5, fy = -4.95 + ly * .6, sp = 1.75 - .25 * Math.abs(lx);
    const eyes = o.eyes || 'dot', open = 1 - clamp(o.squint || 0);
    for (const s of [-1, 1]) {
      boilSeed('m-cheek' + s);
      paint(map(ellPts(fx * .9 + s * (sp + 1.15), fy + 1.0, .72 + .1 * (o.blush || 0), .42 + .1 * (o.blush || 0), 16, j)), { wash: mixCol(C.cheek, '#F0808F', o.blush || 0), ink: null });
      boilSeed('m-eye' + s);
      const ex = fx + s * sp, w = .95 * k;
      if (eyes === 'happy' || eyes === 'proud') { const h = eyes === 'happy' ? -.62 : .45; const P = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; P.push([ex - Math.cos(a) * .66, fy - h * .4 + Math.sin(a) * h * 1.1]); } inkLine(map(P), w * 1.25, PAL.ink, 'ink', .3); }
      else if (eyes === 'squeeze') inkLine(map([[ex + s * .5, fy - .5], [ex - s * .45, fy], [ex + s * .5, fy + .45]]), w * 1.25, PAL.ink, 'ink', 0);
      else if (open < .3) inkLine(map([[ex - .5, fy + .05], [ex, fy + .16], [ex + .5, fy + .05]]), w * 1.2, PAL.ink, 'ink', .5);
      else {
        const r = eyes === 'wide' ? .66 : .47;
        paint(map(ellPts(ex, fy, r, r * 1.22 * open, 16, .015)), { wash: PAL.ink, ink: null });
        paint(map(ellPts(ex + lx * .12 - .13, fy - .22 * open + ly * .1, r * .32, r * .36 * open, 10)), { wash: C.body, ink: null });
      }
    }
    boilSeed('m-mouth');
    const my = fy + 1.05, mw = .8 * k, L = P => map(P.map(p => [p[0] + fx, p[1] + my]));
    switch (o.mouth || 'smile') {
      case 'o': paint(L(ellPts(0, .15, .32, .4, 14, .01)), { wash: C.mouth, ink: PAL.ink, sw: .6 * k }); break;
      case 'open': paint(L([[-.78, -.12], [0, .02], [.78, -.12], [.6, .55], [0, .88], [-.6, .55]]), { wash: C.mouth, ink: PAL.ink, sw: .7 * k, curv: .35 }); break;
      case 'grin': { const P = []; for (let i = 0; i <= 8; i++) { const q = i / 4 - 1; P.push([q, .42 - .55 * q * q - .1 * q]); } inkLine(L(P), mw * 1.25, PAL.ink, 'ink', .3); break; }
      case 'flat': inkLine(L([[-.4, .1], [0, .04], [.4, .12]]), mw, PAL.ink, 'ink', .3); break;
      case 'tongue': paint(L(ellPts(.32, .32, .27, .32, 12, .01)), { wash: C.cheek, ink: PAL.ink, sw: .5 * k }); inkLine(L([[-.5, .02], [0, .14], [.6, .04]]), mw, PAL.ink, 'ink', .5); break;
      default: inkLine(L([[-.5, 0], [0, .3], [.5, 0]]), mw, PAL.ink, 'ink', .7);
    }
    if (o.mid) o.mid(M);
    if (o.hR && !o.rBehind) arm('m-armR', bR, o.hR, true);
    if (o.hL && !o.lBehind) arm('m-armL', bL, o.hL, true);
    return M;
  }
  // Acted face changes: squint shut just before each key, swap underneath, open again. keys: [[t, { eyes, mouth, ... }], ...]
  function faces(t, keys, blinks = []) {
    let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
    let q = 0; for (const [k] of keys.slice(1)) q = Math.max(q, t < k ? seg(t, k - .09, k) : 1 - seg(t, k, k + .1));
    for (const b of blinks) q = Math.max(q, 1 - Math.abs(t - b) / .08);
    return { ...keys[i][1], squint: clamp(q) };
  }

  // ---------- transition: one paper-coloured sheet with a round hole ----------
  function hole(cx, cy, r) {
    boilSeed('iris');
    if (r < 6) { paint(rectPts(-60, -60, W + 120, H + 120), { wash: C.red, ink: null }); return; }
    for (const s of [-1, 1]) {
      const P = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI; P.push([cx - Math.cos(a) * r, cy + s * Math.sin(a) * r]); }
      const far = cy + s * 2600;
      paint([[cx - 3200, cy - s * 2], ...P.map(p => [p[0], p[1] - s * 2]), [cx + 3200, cy - s * 2], [cx + 3200, far], [cx - 3200, far]], { wash: C.red, ink: null });
    }
    if (r < 1300) inkLine(ellPts(cx, cy, r, r, 40, 1).concat([[cx + r, cy]]), 1.2, PAL.ink, 'ink', .5);
  }

  // ---------- shot A: fold, show, wind up ----------
  const F1 = [.5, .72], F2 = [.74, .96], F3 = [1.02, 1.24], UP = [1.28, 1.5], WIND = [1.78, 2.04];
  const WOUND = [-6.3, -4.6], HOLD = -9.4;         // where the wind-up ends; how high the plane is shown off (u)
  function shotFold(t, lt, dur) {
    const cx = kf(lt, [[0, 770], [1.25, 765], [1.5, 760], [dur, 735]]), cy = kf(lt, [[0, 775], [1.2, 780], [1.5, 715], [dur, 725]]), z = kf(lt, [[0, 1.95], [1.2, 2.12], [1.5, 1.8], [dur, 1.86]]);
    camBegin(cx, cy, z);
    meadow(t, cx);
    const f1 = ease(seg(lt, ...F1)), f2 = ease(seg(lt, ...F2)), half = ease(seg(lt, ...F3)), up = seg(lt, ...UP), upB = backOut(up), wind = ease(seg(lt, ...WIND));
    const press = ring(lt, [F1[1], F2[1], F3[1]], 9, 20);
    const crouch = .2 * ease(seg(lt, UP[0] - .1, UP[0] + .02)) * (1 - ease(seg(lt, UP[0] + .02, UP[0] + .12)));
    const pc = [0, -1.65];                          // sheet centre while folding, in u
    const at = p => [pc[0] + p[1], pc[1] - p[0]];   // paper space → body space, nose up
    const face = faces(lt, [[0, { eyes: 'dot', mouth: 'tongue' }], [UP[0] + .08, { eyes: 'happy', mouth: 'open', blush: .7 }], [WIND[0] + .06, { eyes: 'dot', mouth: 'flat' }]], [.34]);

    // the plane's centre and tilt: folding in front of the belly → up overhead → pulled back
    const c0 = [lerp(pc[0], pc[0] + .5, half), pc[1]], hi = [0, HOLD + .12 * Math.sin(lt * 9)];
    let pp = [lerp(c0[0], hi[0], upB) + 1.6 * Math.sin(up * Math.PI), lerp(c0[1], hi[1], upB)], pr = lerp(-Math.PI / 2, -.12, backOut(up));
    const wp = arcPt(hi, [WOUND[0], WOUND[1]], 1.2, wind);
    if (lt > WIND[0]) { pp = wp; pr = lerp(-.12, -.42, wind); }

    // hands: hold the sheet's sides; each one carries its own fold; both lift; the near one winds up
    const sideL = [-SW - .1, -1.5], sideR = [SW + .1, -1.5], cornerL = at(tipL(f1)), cornerR = at(tipR(f2)), edge = [SW * (1 - 2 * half), -1.5];
    const go = (a, b) => ease(seg(lt, a, b));
    let hL = mix2(sideL, cornerL, go(F1[0] - .16, F1[0]));  hL = mix2(hL, sideL, go(F1[1] + .02, F1[1] + .2));
    let hR = mix2(sideR, cornerR, go(F2[0] - .16, F2[0]));  hR = mix2(hR, edge, go(F2[1] + .0, F3[0] + .02));
    const spread = clamp(up * 1.6);                 // both hands grip the folded paper before it leaves the belly
    hL = mix2(hL, [pp[0] - lerp(1.5, 2.2, spread), pp[1] + .7 * spread], go(UP[0] - .14, UP[0] - .03));
    hR = mix2(hR, [pp[0] + lerp(.6, 1.7, spread), pp[1] + .75 * spread], go(UP[0] - .05, UP[0] + .02));
    if (lt > WIND[0]) { hL = mix2(hL, [pp[0] + .1, pp[1] + .5], go(WIND[0], WIND[0] + .08)); hR = mix2([hi[0] + 1.7, hi[1] + .75], [6.3, -5.0], go(WIND[0], WIND[1])); }

    const look = kf(lt, [[0, [0, .75]], [F1[0] - .1, [-.25, .75]], [F1[1], [-.1, .8]], [F2[0] + .08, [.25, .75]], [F3[1], [-.1, .8]], [UP[0] + .15, [0, -.5]], [WIND[0], [.1, -.45]], [WIND[1] - .08, [.95, -.25]]]);
    mochi(GX, GY, U, {
      ...face, lookX: look[0], lookY: look[1], turn: wind, rBehind: lt > UP[0] + .03, lBehind: lt > UP[0] + .03,
      sq: .012 * Math.sin(lt * 6) + press * .07 + crouch + (lt > UP[0] + .1 ? -.1 * Math.exp(-(lt - UP[0] - .1) * 5) * Math.cos((lt - UP[0] - .1) * 16) : 0) + .13 * wind,
      lean: -.35 * f1 * (1 - f2) + .3 * f2 * (1 - half) - 2.1 * wind, rot: -.05 * wind, hL, hR,
      mid: M => { const p = M(...pp); paper(p[0], p[1], U, pr, { f1, f2, half, wing: ease(seg(lt, UP[0] + .06, UP[1])), sw: .6 }); }
    });
    // two short painted ticks when it's done
    const pop = seg(lt, UP[1] - .06, UP[1] + .24);
    if (pop > 0 && pop < 1) for (let i = 0; i < 5; i++) {
      boilSeed('tick' + i); const a = -Math.PI / 2 + (i - 2) * .55, r0 = lerp(105, 150, easeOut(pop)), r1 = r0 + 34 * (1 - pop);
      inkLine([[GX + Math.cos(a) * r0 * 1.25, GY + HOLD * U + Math.sin(a) * r0], [GX + Math.cos(a) * r1 * 1.25, GY + HOLD * U + Math.sin(a) * r1]], .8, PAL.ink, 'ink', 0);
    }
    const eye = toScreen(GX, GY - 4 * U);
    camEnd();
    if (lt < .36) hole(...eye, lerp(60, 1500, easeIn(seg(lt, -.12, .36))));
  }

  // ---------- shot B: throw, loop, hat ----------
  const REL = .1, LAND = 1.4, PROUD = 1.84;         // shot times: release, landing, pride
  const RELP = [5.4, -9.7], HAT = [0, -7.75], REST = -.07;
  const w = p => [GX + p[0] * U, GY + p[1] * U];
  const PATH = through([w(RELP), [1230, 575], [1470, 470], [1550, 300], [1400, 165], [1090, 130], [760, 155], [490, 235], [390, 390], [470, 540], [630, 615], w(HAT)], 14);
  const LEN = [0]; for (let i = 1; i < PATH.length; i++) LEN.push(LEN[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]));
  const on = k => { const d = clamp(k) * LEN[LEN.length - 1]; let i = 1; while (i < LEN.length - 1 && LEN[i] < d) i++; const q = (d - LEN[i - 1]) / (LEN[i] - LEN[i - 1]); return mix2(PATH[i - 1], PATH[i], q); };
  const flown = lt => kf(lt, [[REL, 0], [.45, .33], [.85, .6], [1.15, .82], [LAND, 1]], x => x);   // fast out, slower over the top
  const flownS = lt => (flown(lt - .04) + flown(lt) + flown(lt + .04)) / 3;                       // rounds the speed changes
  function shotHat(t, lt, dur) {
    const cx = kf(lt, [[0, 880], [.3, 968], [1.3, 960], [2.0, GX + 10]]), cy = kf(lt, [[0, 600], [.3, 508], [1.3, 510], [2.0, 725]]), z = kf(lt, [[0, 1.25], [.3, 1.14], [1.3, 1.15], [2.0, 1.85], [dur, 1.95]]);
    const sh = lt > LAND ? shakeXY(t, 5 * Math.exp(-(lt - LAND) * 9)) : [0, 0];
    camBegin(cx + sh[0], cy + sh[1], z);
    meadow(t, cx);

    // dashed trail: the dashes stay where the plane left them and fade with age
    const k = lt < LAND ? flownS(lt) : 1, nD = 34;
    if (lt > REL) for (let i = 0; i < nD; i++) {
      const a = (i + .2) / nD, b = (i + .72) / nD; if (b > k - .03 || i < 1) continue;
      const age = kf(a, [[0, REL], [.33, .45], [.6, .85], [.82, 1.15], [1, LAND]], x => x), life = (1 - seg(lt, age + .85, age + 1.15)) * (1 - seg(lt, LAND + .12 + .2 * a, LAND + .3 + .2 * a));
      if (life <= .05) continue;
      boilSeed('dash' + i); paint(ribbon([on(a), on((a + b) / 2), on(b)], 8 * life), { wash: C.body, ink: null });
    }

    // follow the plane with the face, a little late, until it slips behind
    const pl = on(flownS(lt - .07)), hx = GX, hy = GY - 5 * U, away = [clamp((pl[0] - hx) / 420, -1, 1), clamp((pl[1] - hy) / 420, -1, .4)];
    const after = seg(lt, LAND, LAND + .12);
    const lookP = kf(lt, [[LAND, [0, .3]], [LAND + .2, [.15, -.95]], [PROUD - .06, [-.15, -.95]], [PROUD + .12, [.12, -.45]], [2.4, [-.12, -.5]], [dur, [.05, -.45]]]);
    const look = lt < REL ? [.95, -.25] : mix2(away, lookP, after);
    const face = faces(lt, [[0, { eyes: 'dot', mouth: 'open' }], [.5, { eyes: 'dot', mouth: 'o' }], [LAND, { eyes: 'squeeze', mouth: 'flat' }], [LAND + .13, { eyes: 'wide', mouth: 'o' }], [PROUD, { eyes: 'proud', mouth: 'grin', blush: 1 }]]);
    const thr = ease(seg(lt, -.06, REL)), settle = ease(seg(lt, .22, .62)), pr = seg(lt, PROUD - .1, PROUD + .22), puff = backOut(pr);
    const ant = ease(seg(lt, PROUD - .14, PROUD - .04)) * (1 - ease(seg(lt, PROUD - .02, PROUD + .1)));

    // near hand: over the top with the throw, reach after it, settle; both sweep down and out when proud, then one tips the hat
    const tip = ease(seg(lt, 2.12, 2.3)) * (1 - ease(seg(lt, 2.62, 2.8)));
    let hL = arcPt([WOUND[0] + .1, WOUND[1] + .5], [4.9, -9.1], 2.2, thr);
    hL = mix2(hL, [-5.5, -2.5], settle); hL = mix2(hL, [-5.9, -4.6], spring(lt, LAND, 5, 11)); hL = mix2(hL, [-5.6, -1.9], puff);
    let hR = mix2([6.3, -5.0], [5.4, -1.6], thr); hR = mix2(hR, [5.5, -3.4], settle * (1 - after)); hR = mix2(hR, [5.8, -4.9], spring(lt, LAND + .03, 5, 11)); hR = mix2(hR, [5.4, -2.3], backOut(seg(lt, PROUD - .04, PROUD + .3)));
    hR = mix2(hR, [4.1, -7.5], tip);
    const a = lt - LAND, bonk = a < 0 ? 0 : .25 * Math.exp(-6.5 * a) * Math.cos(17 * a);
    const pose = {
      ...face, lookX: look[0], lookY: look[1], turn: 1 - settle, hL, hR, rBehind: true, lBehind: true, elbow: .3 * tip,
      bL: settle < 1 ? mix2([-4, -3.1], [1.4, -5.6], thr * (1 - settle)) : null,
      lean: lerp(-2.1, 2.5, thr) * (1 - settle) + (1 - after) * settle * away[0] * .7 - .55 * puff + .22 * pr * Math.sin((lt - PROUD) * 5.5),
      sq: lerp(.13, -.13, thr) * (1 - settle) + bonk + .13 * ant - .1 * puff + (lt > 2.1 ? .02 * Math.sin(lt * 7) : 0) - (a < 0 ? .05 * settle * clamp(-away[1]) : 0),
      dy: -.5 * Math.sin(Math.PI * seg(lt, .02, .26)), rot: -.05 * (1 - thr)
    };
    // the plane as a hat: it rides the top of the head, bounces once and rocks to rest; the keel sits behind the head
    const hop = a > 0 && a < .2 ? -.8 * Math.sin(Math.PI * a / .2) : 0, rock = REST + .28 * spring(lt, LAND, 6, 19) - .16 * tip + .05 * pr * Math.sin((lt - PROUD) * 5.5 - .7);
    const hat = part => M => { const p = M(HAT[0], HAT[1] + hop); paper(p[0], p[1], U * 1.05, rock + (pose.lean || 0) * .06, { part, sw: .75 }); };
    if (lt >= LAND) { pose.back = hat('keel'); pose.mid = hat('top'); }
    if (lt < REL) pose.mid = M => { const p = M(hL[0] + .3, hL[1] - .5); paper(p[0], p[1], U * 1.05, lerp(-.42, .05, thr), { sw: .75 }); };
    mochi(GX, GY, U, pose);

    if (lt >= REL && lt < LAND) {
      const kk = flownS(lt), p = on(kk), p1 = on(kk + .012), p0 = on(kk - .012);
      let r = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); const down = ease(seg(lt, LAND - .16, LAND));
      paper(p[0], p[1], U * 1.05, lerp(r, REST, down), { sw: .75 });
    }
    if (lt > PROUD + .18) [[-7.2, -9.2, .95, 0], [6.7, -10.2, .75, .1], [8, -6.6, .55, .2]].forEach(([sx, sy, r, d], i) => {
      const s = backOut(seg(lt, PROUD + .18 + d, PROUD + .4 + d)) * (1 + .13 * Math.sin(lt * 8 + i * 2)); if (s < .05) return;
      boilSeed('spark' + i); const p = w([sx, sy]); paint(starPts(p[0], p[1], r * U * s, .36, 4, -Math.PI / 2 + .12 * Math.sin(lt * 4 + i)), { wash: C.paperIn, ink: PAL.ink, sw: .55 });
    });
    const eye = toScreen(GX, GY - 5.6 * U);
    camEnd();
    if (lt > 2.42) hole(...eye, lt < 2.66 ? lerp(1300, 390, ease(seg(lt, 2.42, 2.66))) : lt < 2.74 ? 390 : lerp(390, 0, easeIn(seg(lt, 2.7, 2.85))));
  }

  shots([[0, shotFold], [CUT, shotHat]]);
})();
