// Cursor/touch-following avatar drawn from a sprite sheet built by tools/avatar_sprite_builder.py.
// <canvas data-sprite="v95/"> loads v95/sprite.json; the sheet image comes from <picture id="sheet-...">.
// data-fade="ms" cross-fades between cells (used by the 21-frame variant).
(() => {
  const SMOOTH = 0.12;
  const DEADZONE = 0.06;
  const REACH = 1.6;
  const IDLE_MS = 6000;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  async function start(canvas) {
    const base = canvas.dataset.sprite;
    const fadeMs = Number(canvas.dataset.fade || 0);
    const sprite = await (await fetch(base + 'sprite.json')).json();
    const img = document.getElementById(canvas.dataset.sheet);
    await img.decode();
    const ctx = canvas.getContext('2d');
    const cell = sprite.cell;
    canvas.width = canvas.height = cell;

    const state = { tx: 0, ty: 0, x: 0, y: 0, lastInput: performance.now(), expr: null, blinkAt: 0, blinkSeq: null };
    const stats = { variant: base, set: 'rest', idx: 0, cell: 0, draws: 0, inputs: 0, format: img.currentSrc.split('.').pop() };
    window.__avatar = stats;
    let shown = sprite.sets.left[0];
    let prev = shown;
    let fadeStart = 0;

    const drawCell = (c, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, (c % sprite.cols) * cell, Math.floor(c / sprite.cols) * cell, cell, cell, 0, 0, cell, cell);
    };

    const aim = (clientX, clientY) => {
      const r = canvas.getBoundingClientRect();
      state.tx = (clientX - (r.left + r.width / 2)) / Math.max(r.width, innerWidth / 2);
      state.ty = (clientY - (r.top + r.height / 2)) / Math.max(r.height, innerHeight / 2);
      state.lastInput = performance.now();
      stats.inputs += 1;
    };

    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) aim(e.clientX, e.clientY); });
    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      aim(e.clientX, e.clientY);
      if (e.pointerType === 'mouse') playExpr();
    });
    canvas.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') { state.tx = state.ty = 0; } });
    document.querySelectorAll('[data-expr]').forEach((b) => b.addEventListener('pointerdown', () => playExpr(b.dataset.expr)));

    function playExpr(name) {
      const pick = name || (Math.random() < 0.5 ? 'smile' : 'surprise');
      state.expr = { name: pick, t0: performance.now() };
    }

    function exprCell(now) {
      const frames = sprite.sets[state.expr.name];
      const t = (now - state.expr.t0) / 1000;
      const up = 0.5, hold = 0.9, down = 0.5;
      let p;
      if (t < up) p = t / up;
      else if (t < up + hold) p = 1;
      else if (t < up + hold + down) p = 1 - (t - up - hold) / down;
      else { state.expr = null; return null; }
      const i = Math.round(p * (frames.length - 1));
      stats.set = state.expr.name; stats.idx = i;
      return frames[i];
    }

    function blinkCell(now) {
      if (reduceMotion) return null;
      if (!state.blinkSeq && now >= state.blinkAt) {
        const b = sprite.sets.blink;
        state.blinkSeq = { cells: [...b, ...b.slice(0, -1).reverse()], t0: now };
      }
      if (!state.blinkSeq) return null;
      const i = Math.floor((now - state.blinkSeq.t0) / 45);
      if (i >= state.blinkSeq.cells.length) {
        state.blinkSeq = null;
        state.blinkAt = now + 2600 + 3200 * Math.random();
        return null;
      }
      return state.blinkSeq.cells[i];
    }

    function gazeCell(now) {
      if (!reduceMotion && now - state.lastInput > IDLE_MS) {
        const t = now / 1000;
        state.tx = 0.35 * Math.sin(t * 0.7);
        state.ty = 0.15 * Math.sin(t * 0.43);
      }
      state.x += (state.tx - state.x) * SMOOTH;
      state.y += (state.ty - state.y) * SMOOTH;
      const mag = Math.hypot(state.x, state.y);
      if (mag < DEADZONE) { stats.set = 'rest'; stats.idx = 0; return null; }
      const horiz = Math.abs(state.x) >= Math.abs(state.y);
      const set = horiz ? (state.x < 0 ? 'left' : 'right') : (state.y < 0 ? 'up' : 'down');
      const frames = sprite.sets[set];
      const level = Math.min(1, (horiz ? Math.abs(state.x) : Math.abs(state.y)) * REACH);
      const i = Math.round(level * (frames.length - 1));
      stats.set = set; stats.idx = i;
      return frames[i];
    }

    state.blinkAt = performance.now() + 1500;
    function frame(now) {
      const target = (state.expr && exprCell(now)) ?? blinkCell(now) ?? gazeCell(now) ?? sprite.sets.left[0];
      if (target !== shown) { prev = shown; shown = target; fadeStart = now; }
      ctx.clearRect(0, 0, cell, cell);
      const k = fadeMs && !reduceMotion ? Math.min(1, (now - fadeStart) / fadeMs) : 1;
      if (k < 1) drawCell(prev, 1);
      drawCell(shown, k);
      ctx.globalAlpha = 1;
      if (!stats.draws) stats.firstDrawMs = Math.round(now);
      stats.cell = shown; stats.draws += 1;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  document.querySelectorAll('canvas[data-sprite]').forEach((c) => start(c).catch((err) => {
    c.replaceWith(Object.assign(document.createElement('p'), { textContent: '素材載入失敗：' + err.message }));
  }));
})();
