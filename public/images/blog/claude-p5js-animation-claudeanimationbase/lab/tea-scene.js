// my_video.js：等一杯茶（5 秒、2 個鏡頭，分鏡見 STORYBOARD.md）
// 形狀一律用 flat()（p5 純色填色），線條用 p5.brush 墨線。
(() => {
  const CUT = 1.9;
  const C = {
    wallCool: '#4C7C86', wallMid: '#93749A', wallWarm: '#B9775F', table: '#9A6547', tableLt: '#B57C58',
    cup: '#C9553F', cupLt: '#E07A5C', tea: '#C98A35', mochi: '#FFF8EA', mochiSh: '#E6D6CB',
    steam: '#F6F3EA', steamEdge: '#8FB4BC', blush: '#F2A0A6', bubble: '#BFE3EA',
  };
  const G = 890;                                  // 桌面上物件的落地線
  const MO = { x: 660, R: 215 }, CUP = { x: 1200, s: 215 }, TIMER_X = 1540;

  // ---------- 畫圖工具 ----------
  // 墨線由 p5.brush 延後合成；填色前先 flush，後畫的形狀才會蓋住先畫的線。
  let pending = false;
  function flat(pts, col, a = 255) {
    if (pending) { flushBrush(); pending = false; }
    const c = color(col); c.setAlpha(a);
    push(); noStroke(); fill(c); beginShape(); for (const p of pts) vertex(p[0], p[1]); endShape(CLOSE); pop();
  }
  const outline = (pts, sw = 1, col = PAL.ink) => { paint(pts, { ink: col, sw }); pending = true; };
  const line_ = (pts, sw = 1, col = PAL.ink, curv = .5) => { inkLine(pts, sw, col, 'ink', curv); pending = true; };
  const shape = (pts, col, sw = 1) => { flat(pts, col); outline(pts, sw); };
  const light = (...a) => { glow(...a); pending = false; };
  const oval = (cx, cy, rx, ry, rot = 0, n = 32) => {
    const c = Math.cos(rot), s = Math.sin(rot);
    return ellPts(0, 0, rx, ry, n).map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  };
  const mix2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  function irisFlat(pts, col = PAL.ink) {         // pts 圍成的洞以外全部塗滿；洞須為星形區域
    let cx = 0, cy = 0; for (const p of pts) { cx += p[0] / pts.length; cy += p[1] / pts.length; }
    const out = p => { const dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy) || 1; return [cx + dx / d * 3000, cy + dy / d * 3000]; };
    pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; flat([a, b, out(b), out(a)], col); });
  }
  function catHead(cx, cy, r) {                   // 貓頭輪廓：圓加兩隻耳朵
    const P = [];
    for (let i = 0; i < 72; i++) {
      const a = i / 72 * TAU, d = Math.abs(Math.abs(a - TAU * .75) - .68);
      P.push([cx + Math.cos(a) * r * (1 + .5 * Math.max(0, 1 - d / .3)), cy + Math.sin(a) * r * (.9 + .5 * Math.max(0, 1 - d / .3))]);
    }
    return P;
  }

  // ---------- Mochi ----------
  // (x, y) = 兩腳中間的落地點，R = 單位（身體約 2.2R 寬、1.55R 高）。
  // o: sq 壓扁, lean 前傾, dy 離地(R), face 臉往右偏(R), lookX/lookY 眼神, lid 0..1 閉眼, wide 眼睛放大, happy 0..1 笑眼,
  //    mouth 'flat'|'sleep'|'o'|'smile'|null, blush 0..1, tap 0..1 右腳點地, noHands
  function mochiMap(x, y, R, o) {
    const sq = o.sq || 0, ln = o.lean || 0;
    return (px, py) => {
      const h = Math.max(0, -py);
      return [x + (px * (1 + sq * .7) + ln * Math.pow(h, 1.6) * .75) * R, y + ((py + Math.abs(ln) * h * .12) * (1 - sq) + (o.dy || 0)) * R];
    };
  }
  function mochiBody(k = 1, ox = 0, oy = 0) {
    const P = [];
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * TAU, c = Math.cos(a), s = Math.sin(a), e = s > 0 ? .62 : .92;
      P.push([(Math.sign(c) * Math.pow(Math.abs(c), .88) * 1.06 * (1 + .07 * s)) * k + ox, -.77 + Math.sign(s) * Math.pow(Math.abs(s), e) * .75 * k + oy]);
    }
    return P;
  }
  function mochi(x, y, R, o = {}) {
    const M = mochiMap(x, y, R, o), at = P => P.map(p => M(p[0], p[1])), sw = R / 170;
    const lift = 1 - Math.min(.5, Math.abs(o.dy || 0));
    flat(oval(x, y + R * .06, R * 1.2 * lift * (1 + (o.sq || 0) * .7), R * .13 * lift), mixCol(C.table, PAL.ink, .35));
    for (const s of [-1, 1]) {
      boilSeed('foot' + s);
      const up = s > 0 ? (o.tap || 0) * .1 : 0;
      shape(at(oval(s * .4 + .08, -.01 - up, .22, .11, -up * 2, 20)), C.mochiSh, sw * .8);
    }
    if (!o.noHands) for (const s of [-1, 1]) { boilSeed('hand' + s); shape(at(oval(s * 1.02, -.5, .17, .12, s * .6, 18)), C.mochi, sw * .8); }
    boilSeed('mbody');
    const body = at(mochiBody());
    flat(body, C.mochiSh); flat(at(mochiBody(.91, -.05, -.045)), C.mochi); outline(body, sw * 1.15);
    boilSeed('mface');
    const f = o.face || 0, lid = clamp(o.lid || 0), hp = clamp(o.happy || 0), wd = o.wide || 1;
    for (const s of [-1, 1]) flat(at(oval(f + s * .5, -.7, .14 + .03 * (o.blush || 0), .085 + .02 * (o.blush || 0), 0, 20)), mixCol(C.mochi, C.blush, .65 + .35 * (o.blush || 0)));
    for (const s of [-1, 1]) {
      const ex = f + s * .29 + (o.lookX || 0) * .04, ey = -.88 + (o.lookY || 0) * .04, r = .068 * wd;
      const arc = d => at([[ex - .09, ey], [ex, ey + d], [ex + .09, ey]]);
      if (hp > .5) line_(arc(-.09 * hp), sw * 1.5);
      else if (lid > .82) line_(arc(.05), sw * 1.4);
      else {
        const ry = r * 1.2 * (1 - lid) * (1 - hp);
        flat(at(oval(ex, ey + r * lid * .6, r, Math.max(.014, ry), 0, 18)), PAL.ink);
        if (lid < .4) flat(at(oval(ex - r * .3, ey - r * .4, r * .3, r * .3, 0, 10)), C.mochi);
      }
    }
    const my = -.72;
    if (o.mouth === 'flat') line_(at([[f - .05, my], [f + .05, my]]), sw * 1.1, PAL.ink, 0);
    if (o.mouth === 'sleep') line_(at([[f - .06, my + .02], [f, my - .01], [f + .06, my + .02]]), sw * 1.1);
    if (o.mouth === 'smile') line_(at([[f - .09, my - .02], [f, my + .05], [f + .09, my - .02]]), sw * 1.2);
    if (o.mouth === 'o') shape(at(oval(f, my + .03, .06, .08, 0, 16)), '#8C3B44', sw * .8);
    return M;
  }
  function hand(from, to, w, bend = 0) {          // 拉長的麻糬手：從身體 from 伸到 to
    const mid = mix2(from, to, .5); mid[1] += bend;
    for (const [e, col] of [[5, PAL.ink], [0, C.mochi]]) {
      flat(ribbon([from, mid, to], w + e * 2, w * .8 + e * 2), col);
      flat(oval(...to, w * .55 + e, w * .5 + e, 0, 20), col);
    }
  }

  // ---------- 道具 ----------
  // 茶杯：(x, y) = 杯底中央。tag = 茶包標籤的擺動角度。
  function cup(x, y, s, rot = 0, tag = 0) {
    boilSeed('cup');
    push(); translate(x, y); rotate(rot);
    const L = .5 * s, B = .36 * s, H_ = .86 * s;
    const body = [[-L, -H_], [-L * .98, -H_ * .5], [-B * 1.08, -s * .1], [-B * .8, 0], [B * .8, 0], [B * 1.08, -s * .1], [L * .98, -H_ * .5], [L, -H_]];
    flat(body, C.cup);
    flat([[-L * .98, -H_ * .62], [L * .98, -H_ * .62], [L * .97, -H_ * .46], [-L * .97, -H_ * .46]], PAL.cream);
    flat([[-L * .82, -H_ * .92], [-L * .66, -H_ * .92], [-L * .6, -H_ * .2], [-L * .72, -H_ * .2]], C.cupLt);
    outline(body, s / 170);
    shape(oval(0, -H_, L, s * .1), C.cupLt, s / 190);
    flat(oval(0, -H_ + s * .014, L * .86, s * .07), C.tea);
    line_([[L * .3, -H_ + s * .06], [L * .42, -H_ + s * .1], [L * .42, -H_ * .72]], .7, PAL.cream, 0);
    push(); translate(L * .42, -H_ * .72); rotate(tag);
    shape(rrPts(-s * .075, 0, s * .15, s * .18, s * .02), PAL.cream, .8);
    flat(oval(0, s * .09, s * .03, s * .055, .5, 14), PAL.sap);
    pop(); pop();
  }
  function timer(t) {                             // 沙漏：1.7 秒時漏完
    boilSeed('timer');
    const x = TIMER_X, y = G - 25, h = 230, w = 66, k = seg(t, 0, 1.7), mid = y - h / 2;
    flat(oval(x, y + 8, 92, 14), mixCol(C.table, PAL.ink, .35));
    const glass = [[x - w, y - h + 14], [x + w, y - h + 14], [x + w * .85, mid - 40], [x + 7, mid], [x + w * .85, mid + 40], [x + w, y - 14], [x - w, y - 14], [x - w * .85, mid + 40], [x - 7, mid], [x - w * .85, mid - 40]];
    flat(glass, '#A9CDD0');
    const top = lerp(62, 2, k), wt = w * .8 * top / 62, bot = lerp(4, 62, k);
    if (k < .98) { flat([[x - wt, mid - top], [x + wt, mid - top], [x + 4, mid], [x - 4, mid]], PAL.ochre); flat(rectPts(x - 3, mid, 6, h / 2 - 16), PAL.ochre); }
    flat([[x - w * .9, y - 15], [x + w * .9, y - 15], [x + w * .5, y - 15 - bot * .6], [x, y - 15 - bot], [x - w * .5, y - 15 - bot * .6]], PAL.ochre);
    outline(glass, .9);
    for (const yy of [y - h, y - 16]) shape(rrPts(x - w - 14, yy, 2 * w + 28, 18, 6), '#6E4436', .9);
  }
  function room(t, warm) {
    const wall = warm < .5 ? mixCol(C.wallCool, C.wallMid, warm * 2) : mixCol(C.wallMid, C.wallWarm, warm * 2 - 1);
    boilSeed('room');
    flat(rectPts(-300, -300, W + 600, H + 600), wall);
    for (let i = 0; i < 9; i++) flat(rectPts(-160 + i * 260, -300, 90, 1100), mixCol(wall, PAL.cream, .06));
    // 窗戶：傍晚的天空、月亮、飄過的雲
    flat(rrPts(195, 60, 430, 400, 16), '#6E4436');
    flat(rectPts(220, 85, 380, 350), mixCol('#2F4A78', '#E59A72', warm * .8));
    flat(oval(500, 165, 38, 38), PAL.cream);
    const cl = 300 + t * 14;
    flat(oval(cl, 235, 62, 18), mixCol('#5B77A0', '#F6C9A0', warm)); flat(oval(cl + 38, 222, 40, 20), mixCol('#5B77A0', '#F6C9A0', warm));
    flat(rectPts(402, 85, 16, 350), '#6E4436'); flat(rectPts(220, 252, 380, 14), '#6E4436');
    outline(rrPts(195, 60, 430, 400, 16), .9);
    // 桌子
    boilSeed('table');
    flat(rectPts(-300, 790, W + 600, 700), C.tableLt); flat(rectPts(-300, 965, W + 600, 700), C.table);
    line_([[0, 790], [W / 2, 788], [W, 791]], 1.1, PAL.ink, .3);
    line_([[0, 965], [W / 2, 967], [W, 964]], .9, mixCol(C.table, PAL.ink, .6), .3);
    for (let i = 0; i < 7; i++) { const x = hash(i) * W, y = 815 + hash(i + 40) * 130; line_([[x, y], [x + 70, y + 3], [x + 150, y]], .5, mixCol(C.table, PAL.ink, .15)); }
  }

  // ---------- 熱氣 ----------
  function wisps(t, x, y, amt = 1, h = 250) {     // 杯口上方飄動的熱氣
    if (amt < .03) return;
    for (let i = 0; i < 3; i++) {
      const P = [], hh = h * (.75 + .3 * hash(i + 3)) * amt;
      for (let k = 0; k <= 7; k++) { const q = k / 7; P.push([x + (i - 1) * 52 + Math.sin(q * 5 - t * 5 + i * 2) * 26 * q, y - q * hh]); }
      flat(ribbon(P, 26 * amt, 3), C.steam, 190);
    }
  }
  function puff(x, y, r, a = 255) { for (const [dx, dy, q] of [[-.6, .1, .6], [.6, .15, .55], [0, -.2, .8]]) flat(oval(x + dx * r, y + dy * r, q * r, q * r * .85, 0, 20), C.steam, a); }
  // 熱氣轉場：p 0→.5 由下往上蓋滿，.5→1 往上散開。
  function steamWipe(p) {
    if (p <= 0 || p >= 1) return;
    [['#CFE0DF', 0], [C.steam, .14]].forEach(([col, d], j) => {
      const edge = (q, s) => { const P = []; for (let i = 0; i <= 60; i++) { const x = -100 + i / 60 * (W + 200); P.push([x, lerp(H + 160, -190, q) - s * Math.abs(Math.sin(i / 60 * Math.PI * 5 + j * 1.3)) * 120]); } return P; };
      if (p < .5) flat([...edge(easeOut(clamp((p * 2 - d) / (1 - d))), 1), [W + 100, H + 300], [-100, H + 300]], col);
      else flat([...edge(ease(clamp(((p - .5) * 2 - (.14 - d)) / .86)), 1).map(([x, y]) => [x, y + 160]), [W + 100, -500], [-100, -500]], col);
    });
  }
  // 熱氣貓：(x, y) = 身體中心，s = 單位。k 形成進度，gone 散去進度，paw = 掌尖的世界座標（null = 收著）。
  function steamCat(t, x, y, s, k, gone, from) {
    const g = ease(gone * 2.2), part = (a, b) => backOut(seg(k, a, b)) * (1 - g);
    const br = 1 + .035 * Math.sin(t * 5), B = part(.42, .68), Hd = part(.56, .8), E = part(.68, .92), Tl = ease(seg(k, .6, 1)) * (1 - g);
    y -= g * 30;
    const hx = x - (.84 + (gone > 0 ? 0 : .3 * (1 - clamp(Hd)))) * s, hy = y + .12 * s + Math.sin(t * 5) * 3;
    const ear = (sd, e) => { const bx = hx + sd * .27 * s, by = hy - .27 * s, H1 = .34 * s * E; return [[bx - .17 * s - e, by + .08 * s], [bx + sd * .07 * s, by - H1 - e * 1.6], [bx + .17 * s + e, by + .08 * s]]; };
    const flick = .12 * Math.sin(t * 6) * seg(k, .95, 1);
    const tail = []; for (let i = 0; i <= 8; i++) { const q = i / 8 * Tl, a = lerp(-.35, 2.2 + flick, q); tail.push([x + Math.cos(a) * 1.12 * s, y + .06 * s + Math.sin(a) * .66 * s]); }
    // 從杯口往上捲的熱氣，先畫出渦卷，再長成身體
    const curl = ease(seg(k, 0, .55)), P = [], n = 36;
    for (let i = 0; i <= n; i++) {
      const q = i / n * curl;
      if (q < .4) { const u = q / .4; P.push([lerp(from[0], x - .75 * s, ease(u)) + Math.sin(u * 5 - t * 4) * 14 * (1 - u), lerp(from[1], y + .15 * s, u)]); }
      else { const u = (q - .4) / .6, a = .25 - u * 9.5, r = lerp(.76, .1, u) * s; P.push([x - Math.cos(a) * r, y + Math.sin(a) * r * .75]); }
    }
    const spiral = curl > .04 && B < .95 && g < .01 ? P : null;
    const stalk = curl > .4 && g < .9 ? [from, [lerp(from[0], x, .3) + Math.sin(t * 4) * 12, lerp(from[1], y, .35)], [x + lerp(-.72, .35, ease(seg(k, .5, .75))) * s, y + lerp(.08, .35, seg(k, .5, .65)) * s]] : null;
    const loop = spiral && (B > .3 ? P.filter((_, i) => i / n * curl >= .4) : P);   // 身體長出來後，渦卷的莖交給 stalk
    for (const [e, col] of [[6, C.steamEdge], [0, C.steam]]) {
      if (stalk && B > .3) flat(ribbon(stalk, 14 * (1 - g) + e * 2, 60 * (1 - g) + e * 2), col);
      if (loop) { flat(ribbon(loop, (B > .3 ? 26 : 14) + e * 2, 46 + e * 2), col); flat(oval(...P[n], 23 + e, 23 + e, 0, 18), col); }
      if (B > .02) flat(oval(x, y, s * B + e, s * .58 * B * br + e, 0, 40), col);
      if (Tl > .1) { flat(ribbon(tail, .2 * s + e * 2, .15 * s + e * 2), col); flat(oval(...tail[8], .085 * s + e, .085 * s + e, 0, 16), col); }
    }
    for (const [e, col] of [[6, C.steamEdge], [0, C.steam]]) {   // 頭獨立一層，疊在身體上仍看得到輪廓
      if (E > .05) for (const sd of [-1, 1]) flat(ear(sd, e), col);
      if (Hd > .02) flat(oval(hx, hy, .5 * s * Hd + e, .41 * s * Hd + e, 0, 32), col);
    }
    const face = seg(k, .85, 1) * (gone > .05 ? 0 : 1);
    if (face > .3) {
      boilSeed('catface');
      const col = '#4E6F7C';
      for (const sd of [-1, 1]) {
        const ex = hx - .05 * s + sd * .2 * s, ey = hy - .02 * s;
        line_([[ex - .09 * s, ey], [ex, ey + .06 * s * face], [ex + .09 * s, ey]], 1.3, col);
        line_([[hx + sd * .34 * s, hy + .12 * s], [hx + sd * .56 * s, hy + .09 * s]], .7, col, 0);
      }
      const nx = hx - .05 * s, ny = hy + .11 * s;
      flat([[nx - 9, ny - 5], [nx + 9, ny - 5], [nx, ny + 6]], PAL.rose);
      line_([[nx - .1 * s, ny + .07 * s], [nx - .05 * s, ny + .1 * s], [nx, ny + .04 * s], [nx + .05 * s, ny + .1 * s], [nx + .1 * s, ny + .07 * s]], .9, col);
      line_([[x + .28 * s, y + .4 * s], [x + .25 * s, y + .05 * s], [x + .55 * s, y - .18 * s]], .9, C.steamEdge);
    }
    if (gone > 0 && gone < 1) for (let i = 0; i < 9; i++) {   // 大朵熱氣先蓋住貓，再各自上飄縮小；最後兩朵補中間
      const a = i / 7 * TAU + .4, q = easeOut(gone), size = Math.min(1, gone * 6) * (1 - easeIn(seg(gone, .15 + .1 * hash(i), 1)));
      const ox = i < 7 ? Math.cos(a) * (.75 + .45 * q) : (i - 7.5) * (.7 + .3 * q), oy = i < 7 ? Math.sin(a) * (.3 + .3 * q) : .05;
      puff(x - .2 * s + ox * s, y + oy * s - 110 * q, s * .42 * size * (.8 + .4 * hash(i)));
    }
    return [hx + .1 * s, hy + .33 * s];           // 貓掌的根部
  }
  function catPaw(root, tip, s) {
    const mid = mix2(root, tip, .5); mid[1] += 26;
    for (const [e, col] of [[6, C.steamEdge], [0, C.steam]]) { flat(ribbon([root, mid, tip], .24 * s + e * 2, .17 * s + e * 2), col); flat(oval(...tip, .135 * s + e, .12 * s + e, 0, 20), col); }
    for (const d of [-.045, .045]) line_([[tip[0] - .12 * s, tip[1] + d * s], [tip[0] - .05 * s, tip[1] + d * s]], .8, C.steamEdge, 0);
  }
  function bubble(p, r) {                         // 鼻涕泡泡：p = 與鼻子相接的點
    if (r < 3) return;
    boilSeed('bubble');
    const c = [p[0] + r * .8, p[1] + r * .5];
    flat(oval(...c, r, r), C.bubble, 215); outline(oval(...c, r, r), .8, '#4E6F7C');
    flat(oval(c[0] - r * .35, c[1] - r * .4, r * .2, r * .13, -.6, 12), '#FFFDF6');
  }

  // ---------- 鏡頭 A：等到睡著 ----------
  function shotWait(t, lt, dur) {
    camBegin(kf(lt, [[0, 1010], [dur, 965]]), kf(lt, [[0, 585], [dur, 600]]), lerp(1.04, 1.13, ease(lt / dur)));
    room(t, 0); timer(t);
    cup(CUP.x, G, CUP.s, 0, .1 * wob(t, .9));
    wisps(t, CUP.x, G - CUP.s * .86, 1);
    const z = ease(seg(lt, 1.2, 1.55)), breath = Math.sin((lt - 1.2) * 5) * z;
    const lean = kf(lt, [[0, .1], [.7, .1], [1.0, .34], [1.1, .16], [1.45, .42]]);
    const lid = kf(lt, [[.6, 0], [.95, .8], [1.02, .8], [1.12, .3], [1.38, 1]]);
    const blink = seg(lt, .4, .44) * (1 - seg(lt, .48, .53));
    const pose = { lean, face: .28 + .1 * seg(lt, .7, 1.4), lid: Math.max(lid, blink), lookX: kf(lt, [[.05, 1], [.3, .8]]), lookY: kf(lt, [[0, -.6], [.5, .5]]),
      sq: .02 * wob(t, 2) * (1 - z) + .13 * z + .035 * breath, tap: Math.max(0, wob(t, 4)) * (1 - seg(lt, .6, .8)), mouth: z > .4 ? 'sleep' : 'flat', blush: .2 };
    const M = mochi(MO.x, G, MO.R, pose);
    bubble(M(pose.face + .03, -.76), 48 * ease(seg(lt, 1.32, 1.65)) * (1 + .15 * breath));
    const eye = toScreen(CUP.x, G - 130);
    camEnd();
    if (lt < .4) irisFlat(ellPts(...eye, ...Array(2).fill(lerp(90, 1500, easeIn(lt / .4))), 48));
    steamWipe((lt - (dur - .25)) / .5);
  }

  // ---------- 鏡頭 B：熱氣貓、戳醒、喝茶 ----------
  function shotBoop(t, lt, dur) {
    const tCat = .1, tMade = .9, tBack = 1.08, tReach = 1.18, tBoop = 1.34, tWake = 1.46, tGone = 1.72, tGrab = 1.86, tPull = 2.04, tSip = 2.3, tIris = 2.64;
    const warm = ease(seg(lt, tWake, 2.0)), sip = ease(seg(lt, tSip - .06, tSip + .1));
    const push_ = ease(seg(lt, tPull, tSip + .15));
    camBegin(kf(lt, [[0, 975], [tPull, 965], [tSip + .15, 690]]), kf(lt, [[0, 590], [tBoop, 580], [tPull, 590], [tSip + .15, 680]]), 1.17 + .03 * lt + .3 * push_);
    room(t, warm); timer(t);
    if (warm > 0) light(MO.x, 560, 620, '#FFB870', .45 * warm);

    // Mochi 的姿勢
    const awake = lt > tWake, popped = lt > tBoop, a = lt - tBoop, breath = Math.sin((t - 1.2) * 5);
    const poke = ease(seg(lt, tBoop, tBoop + .06)) * (1 - seg(lt, tWake, tWake + .05));
    const tk = take(lt, tWake + .08, 1.15), wake = easeOut(seg(lt, tWake, tWake + .14));
    const calm = ease(seg(lt, 1.8, 1.92)), reach = ease(seg(lt, tGrab, tPull)), pull = ease(seg(lt, tPull, tSip));
    const gulp = sip * Math.sin((lt - tSip) * 12);
    const pose = {
      lean: lerp(.42, -.1, wake) - .16 * poke + .25 * reach * (1 - pull),
      face: lerp(.38, .1, ease(seg(lt, tPull, tSip))),
      sq: (awake ? 0 : .13 + .035 * breath) + tk.sq + .025 * gulp + .1 * spring(lt, tSip - .03, 9, 20),
      dy: tk.dy * .22, lid: awake ? 0 : 1, wide: awake ? lerp(1.5, 1, calm) : 1, happy: ease(seg(lt, tSip - .1, tSip + .02)),
      lookX: 1, lookY: lerp(-.9, .3, calm), blush: .2 + .8 * sip, mouth: !awake ? 'sleep' : sip > .3 ? null : calm > .5 ? 'smile' : 'o', noHands: lt > tGrab,
    };
    const M0 = mochiMap(MO.x, G, MO.R, pose), nose = M0(pose.face + .03, -.77);

    // 杯子：桌上 → 被手拉回來 → 嘴邊
    const home = [CUP.x, G], sipAt = M0(pose.face + .02, -.03 * gulp), held = arcPt(home, sipAt, 45, pull), onTable = lt < tPull;
    const cs = CUP.s * lerp(1, .76, pull), tilt = -.12 * Math.sin(pull * Math.PI) + sip * (.05 + .03 * gulp), tag = .1 * wob(t, .9) + .5 * spring(lt, tPull, 4, 14) + .6 * spring(lt, tSip, 4, 14);
    const rim = [CUP.x, G - CUP.s * .86];
    if (onTable) cup(...home, CUP.s, 0, tag);

    const catK = seg(lt, tCat, tMade), gone = seg(lt, tGone, tGone + .32);
    wisps(t, ...rim, onTable ? Math.max(1 - seg(lt, .05, .3), .5 * seg(lt, tGone + .1, tGone + .25)) : 0);
    let root = null;
    if (gone < 1) root = steamCat(t, 1215, 430, 215, catK, gone, [CUP.x, rim[1] + 4]);
    mochi(MO.x, G, MO.R, pose);
    if (!popped) bubble(nose, 48 * (1 + .15 * breath));
    if (popped && a < .22) {                       // 泡泡破掉的水花
      boilSeed('pop');
      for (let i = 0; i < 7; i++) { const an = i / 7 * TAU, q = easeOut(a / .22), r = 50 + 45 * q; line_([[nose[0] + 40 + Math.cos(an) * r, nose[1] + 24 + Math.sin(an) * r], [nose[0] + 40 + Math.cos(an) * (r + 24 * (1 - q) + 4), nose[1] + 24 + Math.sin(an) * (r + 24 * (1 - q) + 4)]], 1.2, C.bubble, 0); }
    }
    if (root && lt > tBack && gone < .12) {       // 貓掌：先縮，再伸，碰住，最後收回
      const rest = [root[0] - 40, root[1] + 30], wind = [root[0] + 5, root[1] - 5], tip0 = [nose[0] + 28, nose[1]];
      const tip = lt < tReach ? mix2(rest, wind, ease(seg(lt, tBack, tReach))) : mix2(wind, tip0, easeIn(seg(lt, tReach, tBoop)) * (1 - .6 * easeOut(seg(lt, tWake - .02, tWake + .16))));
      catPaw(root, tip, 215);
    }
    if (lt >= tGrab) {
      const sR = M0(.92, -.5), sL = M0(-.92, -.5);
      if (onTable) {
        hand(sR, mix2(sR, [home[0] - CUP.s * .44, home[1] - CUP.s * .42], backOut(reach)), 62, 20 * (1 - reach));
        hand(sL, M0(-1.1, -.55), 50);
      } else {
        const c = Math.cos(tilt), s = Math.sin(tilt), grip = sd => [held[0] + sd * .45 * cs * c + .42 * cs * s, held[1] + sd * .45 * cs * s - .42 * cs * c];
        cup(...held, cs, tilt, tag);
        hand(sR, grip(pull < .5 ? -1 : 1), lerp(56, 62, pull), 30 * pull);
        hand(sL, mix2(M0(-1.1, -.55), grip(-1), ease(seg(pull, .5, 1))), 58, 30 * pull);
        wisps(t, held[0], held[1] - cs * .9, .45, 200);
      }
    }
    for (let i = 0; i < 3; i++) {                 // 喝到茶的愛心
      const q = seg(lt, tSip + .04 + i * .06, tSip + .37 + i * .02); if (q <= 0 || q >= 1) continue;
      boilSeed('heart' + i);
      shape(heartPts(MO.x + [215, -190, 270][i] + 14 * Math.sin(q * 7 + i), 600 - 120 * easeOut(q) - [30, 0, -70][i], 38 * backOut(q * 4) * (1 - easeIn(seg(q, .6, 1))) + 1), PAL.rose, .8);
    }
    const eye = toScreen(MO.x + 20, G - 165);
    camEnd();
    steamWipe(.5 + lt / .5);
    if (lt > tIris) irisFlat(catHead(...eye, kf(lt, [[tIris, 1500], [tIris + .17, 365], [tIris + .27, 355], [dur - .06, 1]])));
  }

  shots([[0, shotWait], [CUT, shotBoop]]);
})();
