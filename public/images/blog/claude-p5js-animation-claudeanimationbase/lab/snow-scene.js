// my_video.js: Mochi rolls a snowball that turns into a friend. Shots, reads and timings are in STORYBOARD.md.
(() => {
  const G = 860;                       // ground contact line, world px
  const CUT = 1.5, WIPE = .2;          // shot A → B, and half the snow wipe's length
  const C = {
    sky: '#93BEDC', skyWarm: '#F2C3BE', low: '#BCD8E8', lowWarm: '#FBDCC8', far: '#8FA6CF', mid: '#A9C0DF', ground: '#CFE0EF',
    track: '#A9C3DD', shade: '#B4CBE2', pine: '#4F7F86', trunk: '#7A5B52', flake: '#FAFCFF',
    mochi: '#FFF7EA', mochiDk: '#F3DFCF', foot: '#F7CDBF', cheek: '#F59DAA',
    snow: '#F1F7FD', snowDk: '#CDDDEE', snowFoot: '#DCE8F4', berry: '#D9566B', twig: '#6B4A3E', mouth: '#A8475A', heart: '#EE6F86',
  };

  // ---------- Mochi ----------
  // 36 points, clockwise from the right. ballPts uses the same order, so one shape can morph into the other.
  const N = 36;
  function mochiPts(R, sq = 0, lean = 0) {
    const w = 1.1 * R * (1 + .55 * sq), h = 1.75 * R * (1 - sq), p = [];
    for (let i = 0; i < N; i++) {
      const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a), e = s > 0 ? .68 : .95;   // squarer below the waist: it sits
      const y = -.44 * h + Math.sign(s) * Math.pow(Math.abs(s), e) * h * (s > 0 ? .44 : .56);
      p.push([Math.sign(c) * Math.pow(Math.abs(c), e) * w + lean * R * Math.pow(Math.max(0, -y / h), 1.3), y]);
    }
    return p;
  }
  function ballPts(r, ang, sq = 0) {
    const p = [];
    for (let i = 0; i < N; i++) {
      const a = i / N * TAU, b = a - ang, q = r * (1 + .009 * Math.sin(5 * b) + .006 * Math.sin(8 * b + 1));
      p.push([Math.cos(a) * q * (1 + .5 * sq), (-r + Math.sin(a) * q) * (1 - sq)]);
    }
    return p;
  }
  const boiled = (pts, j) => pts.map(([x, y]) => [x + jit(j), y + jit(j)]);
  function nub(p0, p1, w) {            // a stubby round-ended arm
    const a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), p = [];
    for (let i = 0; i <= 6; i++) { const b = a - Math.PI / 2 + i / 6 * Math.PI; p.push([p1[0] + Math.cos(b) * w, p1[1] + Math.sin(b) * w]); }
    for (let i = 0; i <= 2; i++) { const b = a + Math.PI / 2 + i / 2 * Math.PI; p.push([p0[0] + Math.cos(b) * w, p0[1] + Math.sin(b) * w]); }
    return p;
  }
  // flat shade hugging the underside of a body or ball outline
  function underShade(pts, h, col) {
    const low = pts.slice(1, N / 2), up = low.map(([x, y], i) => [x * .97, y - h * Math.sin((i + 1) / (N / 2) * Math.PI)]).reverse();
    paint(low.concat(up), { wash: col, ink: null });
  }

  function eye(kind, x, y, R, open, side, look) {   // the highlight sits on the side the character looks towards
    const sw = R / 130;
    if (kind === 'happy') inkLine([[x - .13 * R, y + .05 * R], [x, y - .1 * R * open], [x + .13 * R, y + .05 * R]], sw * 1.25, PAL.ink, 'ink', .6);
    else if (kind === 'squeeze') inkLine([[x - side * .1 * R, y - .09 * R * open], [x + side * .08 * R, y], [x - side * .1 * R, y + .09 * R * open]], sw * 1.15, PAL.ink, 'ink', 0);
    else {
      const k = kind === 'wide' ? 1.4 : 1;
      if (open < .25) inkLine([[x - .09 * R, y], [x, y + .02 * R], [x + .09 * R, y]], sw, PAL.ink, 'ink', .5);
      else {
        paint(ellPts(x, y, .078 * R * k, .105 * R * k * open, 14), { wash: PAL.ink, ink: null });
        paint(ellPts(x + .034 * look * R, y - .04 * R * k * open, .026 * R * k, .03 * R * k * open, 8), { wash: PAL.cream, ink: null });
      }
    }
  }
  function mouth(kind, x, y, R) {
    const sw = R / 150;
    if (kind === 'smile') inkLine([[x - .1 * R, y], [x, y + .065 * R], [x + .1 * R, y]], sw, PAL.ink, 'ink', .6);
    else if (kind === 'effort') inkLine([[x - .1 * R, y + .04 * R], [x - .035 * R, y], [x + .035 * R, y + .04 * R], [x + .1 * R, y]], sw, PAL.ink, 'ink', .5);
    else if (kind === 'flat') inkLine([[x - .06 * R, y + .02 * R], [x + .06 * R, y + .02 * R]], sw, PAL.ink, 'ink', 0);
    else if (kind === 'o') paint(ellPts(x, y + .04 * R, .06 * R, .08 * R, 12), { wash: C.mouth, sw: sw * .7 });
    else if (kind === 'laugh') {
      const p = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; p.push([x + Math.cos(a) * .17 * R, y - .02 * R + Math.sin(a) * .2 * R]); }
      paint(p, { wash: C.mouth, sw: sw * .8 });
      paint(ellPts(x, y + .125 * R, .085 * R, .04 * R, 10), { wash: C.cheek, ink: null });
    }
  }

  // (x, y) = ground point between the feet; R = size (about 2.2R wide, 1.8R tall).
  // look -1..1 slides the face towards a side; aL/aR = arm angle (0 straight out, + up); hands = world points to reach for.
  // snowman: same body in snow, with twig arms; feet/arms/face 0..1 pop those parts in; body overrides the outline.
  function mochi(key, x, y, R, o = {}) {
    const sq = o.sq || 0, lean = o.lean || 0, look = o.look || 0, sm = o.snowman, dy = (o.dy || 0) * R;
    const h = 1.75 * R * (1 - sq), w = 1.1 * R * (1 + .55 * sq), sw = R / 125;
    const feetK = o.feet ?? 1, armK = o.arms ?? 1, faceK = o.face ?? 1, base = -.07 * R * feetK;
    boilSeed(key + 'shadow');
    paint(ellPts(x, y + .02 * R, w * 1.08 * (1 + dy / R * .3), .13 * R * (1 + dy / R * .3), 20), { wash: C.shade, ink: null });
    push(); translate(x, y + dy); rotate(o.rot || 0);
    if (feetK > .05) for (const s of [-1, 1]) {
      boilSeed(key + 'foot' + s);
      const ph = (o.walk || 0) * TAU + (s > 0 ? Math.PI : 0), on = o.walk == null ? 0 : 1;
      paint(ellPts(s * .43 * R + on * Math.cos(ph) * .2 * R, -.07 * R - on * Math.max(0, Math.sin(ph)) * .17 * R, .21 * R * feetK, .115 * R * feetK, 14, .5), { wash: sm ? C.snowFoot : C.foot, sw: sw * .8 });
    }
    if (armK > .05) for (const s of [-1, 1]) {
      boilSeed(key + 'arm' + s);
      const a = s < 0 ? o.aL ?? -.5 : o.aR ?? -.5, root = [s * w * .8 + lean * .3 * R, base - .42 * h];
      const len = (sm ? .85 : .5) * R * armK;
      let tip = [root[0] + s * Math.cos(a) * len, root[1] - Math.sin(a) * len];
      if (o.hands) tip = [o.hands[0] - x + (s < 0 ? -.05 : .02) * R, o.hands[1] - y - dy + s * .13 * R];
      if (!sm) paint(nub(root, tip, .125 * R), { wash: C.mochi, sw: sw * .9 });
      else {
        const at = (k, da, l) => { const p = [lerp(root[0], tip[0], k), lerp(root[1], tip[1], k)]; return [p, [p[0] + s * Math.cos(a + da) * l * R * armK, p[1] - Math.sin(a + da) * l * R * armK]]; };
        inkLine([root, tip], sw * 1.9, C.twig, 'ink', 0);
        inkLine(at(.72, .75, .2), sw * 1.3, C.twig, 'ink', 0);
        inkLine(at(.8, -.7, .16), sw * 1.3, C.twig, 'ink', 0);
      }
    }
    boilSeed(key + 'body');
    const body = boiled(o.body || mochiPts(R, sq, lean), .006 * R).map(([px, py]) => [px, py + base]);
    paint(body, { wash: sm ? C.snow : C.mochi, ink: null });
    underShade(body, .17 * R, sm ? C.snowDk : C.mochiDk);
    paint(body, { sw, curv: .3 });
    if (faceK > .05) {
      const fx = look * .4 * R + lean * .55 * R, fy = base - .54 * h - (o.lookY || 0) * .1 * R, gap = .37 * R, open = o.open ?? 1;
      for (const s of [-1, 1]) {
        const g = gap * (1 - .22 * Math.max(0, s * look));     // the eye on the far side of the turn sits closer in
        boilSeed(key + 'cheek' + s);
        paint(ellPts(fx + s * g * 1.62, fy + .23 * R, (sm ? .1 : .135) * R * faceK, (sm ? .095 : .085) * R * faceK, 14), { wash: sm ? C.berry : C.cheek, ink: null });
        boilSeed(key + 'eye' + s);
        eye(o.eyes || 'dot', fx + s * g, fy, R, open * faceK, s, look);
      }
      boilSeed(key + 'mouth');
      if (faceK > .9) mouth(o.mouth, fx, fy + .22 * R, R);
    }
    pop();
  }
  // Face keys [[t, { eyes, mouth }], ...]: the eyes close into each change and open out of it. blinks = extra blink times.
  function acting(t, keys, blinks = []) {
    let cur = keys[0][1], open = 1;
    for (const [k, v] of keys) { if (t >= k) cur = v; if (k > keys[0][0]) open = Math.min(open, Math.abs(t - k) / .08); }
    for (const b of blinks) open = Math.min(open, Math.abs(t - b) / .07);
    return { ...cur, open: clamp(open) };
  }

  // ---------- the snowball ----------
  function snowball(x, r, ang, sq = 0) {
    boilSeed('ballshadow');
    paint(ellPts(x, G + .02 * r, r * .95, .1 * r, 20), { wash: C.shade, ink: null });
    push(); translate(x, G);
    boilSeed('ball');
    const p = boiled(ballPts(r, ang, sq), .004 * r + .3);
    paint(p, { wash: C.snow, ink: null });
    underShade(p, .3 * r, C.snowDk);
    for (let i = 0; i < 6; i++) {      // packed-snow creases that turn with the ball
      boilSeed('crease' + i);
      const a = ang + i * TAU / 6 + hash(i) * .6, q = r * (.25 + .5 * hash(i + 20)), d = ang + hash(i + 40) * TAU, L = r * .13, mx = Math.cos(a) * q, my = Math.sin(a) * q;
      inkLine([-1, 0, 1].map(k => [(mx + Math.cos(d + k * .5) * k * L) * (1 + .5 * sq), (-r + my + Math.sin(d + k * .5) * k * L) * (1 - sq)]), clamp(r / 170, .35, 1.1), '#8FAECF', 'ink', .5);
    }
    boilSeed('ballink');
    paint(p, { sw: clamp(r / 150, .6, 1.3), curv: .3 });
    pop();
  }
  // Mochi's hands meet the ball at height hh; everything else is placed from that contact.
  function pushing(bx, r, R) {
    const hh = clamp(r * 1.05, .42 * R, .85 * R), edge = bx - Math.sqrt(Math.max(0, r * r - (hh - r) ** 2));
    return { x: edge - 1.38 * R, hands: [edge - .06 * R, G - hh] };
  }

  // ---------- set ----------
  function pine(key, x, y, s) {
    boilSeed('pine' + key);
    paint(rectPts(x - .07 * s, y - .2 * s, .14 * s, .24 * s), { wash: C.trunk, sw: .6 });
    paint([[x - .42 * s, y - .16 * s], [x - .2 * s, y - .52 * s], [x - .3 * s, y - .52 * s], [x, y - 1.15 * s], [x + .3 * s, y - .52 * s], [x + .2 * s, y - .52 * s], [x + .42 * s, y - .16 * s], [x, y - .1 * s]], { wash: C.pine, sw: .7 });
    paint([[x, y - 1.17 * s], [x + .17 * s, y - .8 * s], [x + .07 * s, y - .85 * s], [x, y - .76 * s], [x - .08 * s, y - .85 * s], [x - .17 * s, y - .8 * s]], { wash: C.flake, ink: null });
  }
  // cx = camera centre: far layers slide with it (parallax). warm 0..1 turns the sky from cold blue to rose.
  // gap: no pines within this distance of the centre.
  function set(cx, warm, gap = 0) {
    const x0 = cx - 1300, w = 2600;
    boilSeed('sky');
    paint(rectPts(x0, -500, w, 1300), { wash: mixCol(C.sky, C.skyWarm, warm), ink: null });
    const ridge = (f, y, amp, len, ph) => { const p = []; for (let i = 0; i <= 26; i++) { const x = x0 + w * i / 26, q = (x - cx * f) / len + ph; p.push([x, y - amp * (Math.sin(q) + .45 * Math.sin(q * 2.3 + 1))]); } return p; };
    const land = (p, col) => paint([...p, [x0 + w, 1500], [x0, 1500]], { wash: col, ink: null });
    land(ridge(.95, 420, 40, 330, 0), mixCol(C.low, C.lowWarm, warm));
    land(ridge(.8, 565, 62, 260, 2), mixCol(C.far, '#C3A3C4', warm * .6));
    land(ridge(.6, 660, 26, 300, 4), mixCol(C.mid, '#D2BBD6', warm * .5));
    for (let i = 0; i < 9; i++) {
      const x = -200 + i * 330 + 130 * hash(i + 3) + cx * .4;
      if (Math.abs(x - cx) < 1150 && Math.abs(x - cx) > gap) pine(i, x, 700 + 14 * hash(i + 9), 150 + 90 * hash(i + 60));
    }
    boilSeed('ground');
    const g = ridge(0, 712, 9, 240, 1); land(g, C.ground);
    inkLine(g, .7, '#7F98B8', 'inkfine', .5);
    for (let i = 0; i < 12; i++) {     // little drifts in the snow
      const x = -300 + i * 260 + 160 * hash(i + 80), y = i % 2 ? 765 + 30 * hash(i) : 930 + 70 * hash(i);
      if (Math.abs(x - cx) > 1100) continue;
      boilSeed('drift' + i); inkLine([[x - 45, y], [x, y - 10], [x + 50, y]], .7, '#9DB6D2', 'inkfine', .6);
    }
  }
  function snowfall(t) {               // call inside the camera, before the characters: flakes keep their screen positions
    for (let i = 0; i < 16; i++) {
      boilSeed('flake' + i);
      const v = 90 + 80 * hash(i + 5), y = frac(hash(i) + t * v / 1180) * 1180 - 50, x = hash(i + 30) * W + 28 * wob(t, .4, hash(i + 50));
      const r = (5 + 6 * hash(i + 70)) / CAM.zoom;
      paint(ellPts(CAM.cx + (x - W / 2) / CAM.zoom, CAM.cy + (y - H / 2) / CAM.zoom, r, r, 8), { wash: C.flake, ink: null });
    }
  }
  // Snow clump thrown from (x, y) at t0, falling back under gravity.
  function clump(key, t, t0, x, y, vx, vy, r, life = .5) {
    const a = t - t0; if (a <= 0 || a >= life) return;
    boilSeed('clump' + key);
    const q = r * (1 - .75 * a / life);
    paint(ellPts(x + vx * a, Math.min(G + 8, y + vy * a + 1100 * a * a), q, q * .88, 10, q * .06), { wash: C.flake, ink: '#8FAECF', sw: .5 });
  }

  // ---------- transitions (screen space) ----------
  // A bank of snow sweeps left to right: covers the frame at p = .5, uncovers it by p = 1.
  function snowWipe(p) {
    if (p <= 0 || p >= 1) return;
    for (const [i, col] of [[0, C.shade], [1, C.flake]]) {
      boilSeed('wipe' + i);
      const lag = i ? 170 : 0, front = p < .5 ? lerp(-420, W + 420, easeOut(p * 2)) - lag : W + 700, back = p < .5 ? -700 : lerp(-420, W + 420, easeIn((p - .5) * 2) * .5 + (p - .5)) + (i ? 170 : 0);
      const edge = (x, s, ph) => { const e = []; for (let k = 0; k <= 32; k++) e.push([x + s * 95 * Math.abs(Math.sin(k / 32 * Math.PI * 4 + ph)) - 120 * (k / 32 - .5) + jit(4), -80 + k / 32 * (H + 160)]); return e; };
      paint(edge(front, 1, i).concat(edge(back, -1, i + 1).reverse()), { wash: col, ink: null });
    }
  }
  // Everything outside a hole, as a left and a right half. hole = outline starting at the top centre, clockwise.
  function mask(hole, col = PAL.ink) {
    const n = hole.length, m = n / 2, cx = hole[0][0], B = 100;
    boilSeed('mask');
    paint([[cx - 2, -B], [W + B, -B], [W + B, H + B], [cx - 2, H + B], ...hole.slice(0, m + 1).reverse()], { wash: col, ink: null });
    paint([[cx + 2, -B], [-B, -B], [-B, H + B], [cx + 2, H + B], ...hole.slice(m), hole[0]], { wash: col, ink: null });
  }
  const shut = () => paint(rectPts(-60, -60, W + 120, H + 120), { wash: PAL.ink, ink: null });
  const circleHole = (x, y, r) => Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU; return [x + Math.sin(a) * r, y - Math.cos(a) * r]; });
  const heartHole = (x, y, r) => Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU, s = Math.sin(a); return [x + r * 1.08 * s * s * s, y - r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 15]; });

  // ---------- shot A: rolling it bigger ----------
  function shotRoll(t, lt, dur) {
    const R = 125, r0 = 36, grow = .115, step = lt * 3.4;
    const s = Math.max(0, 1150 * lt / dur + 9 * Math.sin(step * 2 * TAU)), r = r0 + grow * s, ang = Math.log(r / r0) / grow;   // rolls without slipping
    const bx = 520 + s, hold = pushing(bx, r, R), k = lt / dur;
    const zoom = lerp(1.5, 1.12, ease(k)), cx = (hold.x - R + bx + r) / 2 + lerp(20, 60, k);
    camBegin(cx, G - 270 / zoom, zoom);
    set(cx, 0);
    snowfall(t);
    boilSeed('track');
    paint([[cx - 1300, G - 5], [520, G - 5], [bx, G - .13 * r], [bx, G + .13 * r], [520, G + 6], [cx - 1300, G + 6]], { wash: C.track, ink: null });
    for (let i = 0; i < 22; i++) {     // snow kicked up where the ball bites
      const t0 = i * .07, sx = 520 + 1150 * t0 / dur, q = r0 + grow * (sx - 520);
      clump('k' + i, lt, t0, sx + q * .5, G - 8, 860 + 280 * hash(i), -170 - 190 * hash(i + 9), 7 + q * .075, .34);
    }
    snowball(bx, r, ang);
    mochi('m', hold.x, G + 6, R, {
      ...acting(lt, [[0, { eyes: 'dot', mouth: 'smile' }], [.72, { eyes: 'squeeze', mouth: 'effort' }]]),
      look: .75, lookY: -.3, lean: lerp(.16, .42, ease(k)), sq: .05 + .05 * Math.sin(step * 2 * TAU), dy: -.05 * Math.abs(Math.sin(step * TAU)), walk: step, hands: hold.hands,
    });
    const at = toScreen((hold.x + bx) / 2, G - 100);
    camEnd();
    if (lt < .5) mask(circleHole(...at, lt < .16 ? lerp(230, 400, easeOut(lt / .16)) : lerp(400, 1700, easeIn(seg(lt, .16, .5)))));
    if (lt > dur - WIPE) snowWipe((lt - (dur - WIPE)) / (2 * WIPE));
  }

  // ---------- shot B: the friend ----------
  const B = { stop: .5, back: .62, away: .86, shake: .8, crouch: .98, pop: 1.09, eyes: 1.44, meet: 1.58, joy: 2.2, copy: 2.52, iris: 2.92 };
  function shotFriend(t, lt, dur) {
    const R = 155, RS = 185, r = 210, X = 1200;
    const warm = ease(seg(lt, B.meet, B.joy + .4)), cx = 925;
    camBegin(cx + 8 * Math.sin(lt), G - 240, lerp(1.14, 1.3, ease(lt / dur)));
    set(cx, warm, 400);
    snowfall(t);

    const roll = easeOut(seg(lt, 0, B.stop)), rock = 7 * spring(lt, B.stop - .08, 7, 20), bx = X - 430 * (1 - roll) + rock;
    boilSeed('track');
    paint([[cx - 1300, G - 25], [bx, G - 27], [bx + 55, G - 18], [bx + 80, G], [bx + 55, G + 18], [bx, G + 27], [cx - 1300, G + 25]], { wash: C.track, ink: null });

    // ---- the ball, then the snowman it becomes
    if (lt < B.pop) {
      const q = seg(lt, B.shake, B.crouch), trem = Math.sin((lt - B.shake) * 62) * 9 * q * (1 - seg(lt, B.crouch, B.crouch + .05));
      snowball(bx + trem, r, (bx - X) / r + .25 * q * Math.sin((lt - B.shake) * 31), .24 * ease(seg(lt, B.crouch, B.pop)));
    } else {
      const a = lt - B.pop, m = backOut(seg(a, 0, .2)), hop = jump(lt, B.copy + .1, B.copy + .42, .32), ball = ballPts(r, 0, .24 * (1 - seg(a, 0, .08)));
      const sq = -.24 * Math.exp(-6 * a) * Math.cos(17 * a) + hop.sq * .7 + .012 * Math.sin(lt * 7);
      const body = mochiPts(RS, sq).map((p, i) => [lerp(ball[i][0], p[0], m), lerp(ball[i][1], p[1], m)]);
      const joy = ease(seg(lt, B.copy, B.copy + .16)), tilt = ease(seg(lt, B.meet + .1, B.meet + .3)) * (1 - joy);
      mochi('s', X, G + 6, RS, {
        ...acting(lt, [[0, { eyes: 'dot', mouth: 'flat' }], [B.copy, { eyes: 'happy', mouth: 'laugh' }]], [B.eyes - .06, B.meet + .36]),
        snowman: true, body, sq, dy: hop.dy, rot: -.07 * tilt + .04 * joy * wob(lt, 2.2),
        feet: backOut(seg(a, .08, .24)), arms: backOut(seg(a, .16, .34)), face: backOut(seg(lt, B.eyes - .12, B.eyes)),
        look: -.95 * ease(seg(lt, B.meet - .1, B.meet + .06)), aL: lerp(-.1, .75, joy) + .16 * spring(lt, B.pop + .3, 5, 22) + .2 * joy * wob(lt, 2.7), aR: lerp(.1, .95, joy) + .22 * spring(lt, B.pop + .26, 5, 19) + .2 * joy * wob(lt, 2.7, .3),
      });
    }
    for (let i = 0; i < 14; i++) {     // the burst
      const a = Math.PI * (1.08 + .84 * (i + .5 * hash(i)) / 14 + (i % 2 ? .02 : 0)), v = 260 + 620 * hash(i + 7), q = r * (.55 + .45 * hash(i + 21));
      clump('b' + i, lt, B.pop - .01, X + Math.cos(a) * q, G - r + Math.sin(a) * q, Math.cos(a) * v, Math.sin(a) * v, 16 + 46 * hash(i + 3) ** 2, .45 + .2 * hash(i + 33));
    }
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) clump('d' + d + i, lt, B.pop, X + d * (150 + 30 * i), G - 12, d * (300 + 130 * i), -90 - 60 * i, 46 - 9 * i, .42);

    // ---- Mochi: pushes, bumps, steps back, is startled, looks, is overjoyed
    const hold = pushing(bx, r, R), away = ease(seg(lt, B.back, B.away)), free = lt > B.back;
    const j1 = jump(lt, B.joy + .16, B.joy + .48, .75), j2 = jump(lt, B.joy + .62, B.joy + .92, .55), jp = lt < B.joy + .5 ? j1 : j2;
    const tk = take(lt, B.pop + .08, .8), hopBack = -.22 * Math.sin(Math.PI * seg(lt, B.back, B.away));
    const joy = ease(seg(lt, B.joy + .06, B.joy + .24)), tilt = ease(seg(lt, B.meet + .22, B.meet + .4)) * (1 - joy);
    const bump = .2 * Math.exp(-9 * Math.max(0, lt - B.stop)) * seg(lt, B.stop - .16, B.stop);
    const startle = ease(seg(lt, B.pop, B.pop + .1)) * (1 - ease(seg(lt, B.eyes, B.meet + .2)));
    mochi('m', lerp(hold.x, 640, away) - 30 * startle, G + 6, R, {
      ...acting(lt, [[0, { eyes: 'squeeze', mouth: 'effort' }], [B.back, { eyes: 'dot', mouth: 'flat' }], [B.pop + .06, { eyes: 'wide', mouth: 'o' }], [B.meet + .06, { eyes: 'dot', mouth: 'smile' }], [B.joy + .08, { eyes: 'happy', mouth: 'laugh' }]]),
      look: lerp(lerp(.75, .95, tilt), .5, joy), lookY: lerp(-.3, .35, away) * (1 - joy), lean: lerp(.42, .06, away) - .26 * startle + .1 * tilt,
      sq: bump + tk.sq + jp.sq + .012 * Math.sin(lt * 8 + 1) + .1 * ease(seg(lt, B.joy - .06, B.joy + .06)) * (1 - joy), dy: tk.dy * .16 + jp.dy + hopBack,
      rot: .09 * tilt + .05 * joy * wob(lt, 1.9), walk: free ? null : bx / 260, hands: free ? null : hold.hands,
      aL: lerp(-.5 + .7 * startle, 1.05 + .25 * wob(lt, 3), joy), aR: lerp(-.5 + 1.1 * startle, 1.2 + .25 * wob(lt, 3, .35), joy),
    });

    // hearts rise between them, one after another
    for (let i = 0; i < 4; i++) {
      const a = lt - (B.joy + .24 + i * .11); if (a <= 0) continue;
      boilSeed('heart' + i);
      const z = [34, 25, 40, 24][i] * backOut(seg(a, 0, .18)) * (1 - easeIn(seg(lt, B.iris - .06, B.iris + .1))), hx = 890 + [-10, -85, 68, 5][i] + 10 * Math.sin(a * 6 + i), hy = G - 330 - [0, 35, 50, 105][i] - 70 * easeOut(a / 1.1);
      if (z > 2) paint(heartHole(hx, hy, z), { wash: C.heart, sw: .7 });
    }
    const at = toScreen(925, G - 150);
    camEnd();
    if (lt < WIPE) snowWipe(.5 + lt / (2 * WIPE));
    if (lt > B.iris) {
      const q = lt < B.iris + .25 ? lerp(1900, 700, easeOut(seg(lt, B.iris, B.iris + .25))) : lerp(700, 0, easeIn(seg(lt, B.iris + .25, dur - .06)));
      if (q < 8) shut(); else mask(heartHole(...at, q));
    }
  }

  shots([[0, shotRoll], [CUT, shotFriend]]);
})();
