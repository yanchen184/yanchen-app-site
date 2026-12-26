const CONDITIONS = {
  day: ['白天', '原始畫面，不做處理'],
  night: ['夜間', '亮度剩 12%，加感光雜訊，沒有車燈'],
  fog: ['濃霧', '地平線附近 95% 被白霧蓋住，越近越清楚'],
  rain: ['大雨', '亮度剩 55%，每張畫面 900 條雨絲'],
  glare: ['逆光', '正前方一團強光，中心全白'],
  black: ['全黑', '對照組：相機沒有給任何資訊'],
};
const OUTCOME = { kept_lane: '守住車道', left_lane: '離開車道', left_road: '開出路面', stopped: '自己停在路上' };
const $ = (id) => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const el = (name, attrs, text) => {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
};
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name);
const HALF_LANE = 2.25;
const runs = await (await fetch('runs.json')).json();
let current = 'day';
let time = 0;
let frame = 0;
const T_MAX = 60;

// Centre line of the starting lane, shifted sideways by d metres (+ = outward). y is flipped for SVG.
const track = (d) => {
  const r = 115.5 + d;
  return `M0 ${-(4.5 - d)}H110A${r} ${r} 0 0 0 ${225.5 + d} -120V-300A${r} ${r} 0 0 0 110 ${-(415.5 + d)}H-20`;
};
const sample = (run, t) => {
  const p = run.p;
  let i = p.findIndex((q) => q[0] >= t);
  if (i < 0) return p[p.length - 1];
  if (i === 0) return p[0];
  const [a, b] = [p[i - 1], p[i]];
  const k = (t - a[0]) / (b[0] - a[0] || 1);
  return a.map((v, j) => v + (b[j] - v) * k);
};
const X = (t) => 60 + (t / T_MAX) * 820;
const DEV = [-5, 8];
const Y = (d) => 300 - ((d - DEV[0]) / (DEV[1] - DEV[0])) * 280;

function drawMap() {
  const svg = $('map');
  svg.replaceChildren(
    el('path', { d: track(-2.25), fill: 'none', stroke: css('--road'), 'stroke-width': 18 }),
    el('path', { d: track(-2.25), fill: 'none', stroke: '#b8930a', 'stroke-width': 0.8 }),
    el('path', { d: track(2.25), fill: 'none', stroke: '#fff', 'stroke-width': 0.8, 'stroke-dasharray': '3 6' }),
  );
  for (const run of runs.filter((r) => r.c === current)) {
    svg.append(el('path', { d: `M${run.p.map((q) => `${q[1]} ${-q[2]}`).join('L')}`, fill: 'none', stroke: css('--blue'), 'stroke-width': 1.1, opacity: 0.35 }));
    svg.append(el('circle', { r: 5, stroke: '#fff', 'stroke-width': 1.5, 'data-n': run.n }));
  }
}

function drawDev() {
  const svg = $('dev');
  svg.replaceChildren(el('rect', { x: 60, y: Y(HALF_LANE), width: 820, height: Y(-HALF_LANE) - Y(HALF_LANE), fill: css('--lane') }));
  for (const d of [-4, -2, 0, 2, 4, 6, 8]) {
    svg.append(el('line', { x1: 60, x2: 880, y1: Y(d), y2: Y(d), stroke: css('--grid') }));
    svg.append(el('text', { x: 50, y: Y(d) + 5, 'text-anchor': 'end' }, `${d} m`));
  }
  for (const t of [0, 15, 30, 45, 60]) svg.append(el('text', { x: X(t), y: 326, 'text-anchor': 'middle' }, `${t} 秒`));
  for (const run of runs.filter((r) => r.c === current)) {
    const pts = run.p.map((q) => `${X(q[0]).toFixed(1)} ${Y(Math.max(DEV[0], Math.min(DEV[1], q[3]))).toFixed(1)}`);
    svg.append(el('path', { d: `M${pts.join('L')}`, fill: 'none', stroke: css('--blue'), 'stroke-width': 2, 'stroke-linejoin': 'round', opacity: 0.75 }));
    if (run.outcome === 'left_road') {
      const [x, y] = pts.at(-1).split(' ').map(Number);
      svg.append(el('path', { d: `M${x - 6} ${y - 6}l12 12m0 -12l-12 12`, stroke: css('--red'), 'stroke-width': 3 }));
    }
  }
  svg.append(el('line', { id: 'cursor', y1: 20, y2: 300, stroke: css('--ink'), 'stroke-width': 1.5 }));
}

function drawText() {
  const [name, how] = CONDITIONS[current];
  const mine = runs.filter((r) => r.c === current);
  const kept = mine.filter((r) => r.outcome === 'kept_lane').length;
  const warned = mine.filter((r) => Object.keys(r.alerts).length).length;
  $('cam').src = `cam-${current}.webp`;
  $('cam').alt = `${name}：openpilot 收到的相機畫面，${how}`;
  $('camcap').textContent = `openpilot 收到的畫面（${name}）：${how}。`;
  $('verdict').textContent = mine.every((r) => r.outcome === mine[0].outcome) ? `${name}：${mine.length} 次都${OUTCOME[mine[0].outcome]}` : `${name}：${mine.length} 次裡 ${kept} 次守住車道並持續前進`;
  $('detail').textContent = warned ? `有 ${warned} 次在行駛中發出接手警告。` : '行駛中沒有任何一次發出接手警告。';
  const head = '<tr><th>第幾次</th><th>結果</th><th>離開車道</th><th>停車</th><th>結束</th><th>最大偏移</th><th>警告</th></tr>';
  $('table').innerHTML = head + mine.map((r) => {
    const worst = r.worst;
    const bad = r.outcome === 'kept_lane' ? '' : ' class="bad"';
    const alerts = Object.entries(r.alerts).map(([k, t]) => `${t} 秒 ${k}`).join('；') || '無';
    return `<tr><td>${r.n + 1}</td><td${bad}>${OUTCOME[r.outcome]}</td><td>${r.leave === null ? '沒有' : `${r.leave.toFixed(1)} 秒`}</td><td>${r.stop === null ? '沒有' : `${r.stop.toFixed(1)} 秒`}</td><td>${r.end.toFixed(1)} 秒</td><td>${worst.toFixed(2)} m</td><td>${alerts}</td></tr>`;
  }).join('');
  for (const b of $('picker').children) b.setAttribute('aria-pressed', b.dataset.c === current);
}

function show(t) {
  time = t;
  $('time').value = t;
  $('clock').textContent = `${t.toFixed(1)} 秒`;
  for (const dot of $('map').querySelectorAll('circle')) {
    const run = runs.find((r) => r.c === current && r.n === Number(dot.dataset.n));
    const q = sample(run, t);
    dot.setAttribute('cx', q[1]);
    dot.setAttribute('cy', -q[2]);
    dot.setAttribute('fill', Math.abs(q[3]) > HALF_LANE ? css('--red') : css('--blue'));
  }
  $('cursor').setAttribute('x1', X(t));
  $('cursor').setAttribute('x2', X(t));
}

const stop = () => { cancelAnimationFrame(frame); frame = 0; $('play').textContent = '播放'; };
function play() {
  if (time >= T_MAX) show(0);
  let last = performance.now();
  $('play').textContent = '暫停';
  const tick = (now) => {
    const t = Math.min(T_MAX, time + ((now - last) / 1000) * 4);
    last = now;
    show(t);
    if (t < T_MAX) frame = requestAnimationFrame(tick); else stop();
  };
  frame = requestAnimationFrame(tick);
}
function select(c) { current = c; drawMap(); drawDev(); drawText(); show(time); }

for (const [c, [name]] of Object.entries(CONDITIONS)) {
  if (!runs.some((r) => r.c === c)) continue;
  const b = document.createElement('button');
  b.type = 'button'; b.dataset.c = c; b.textContent = name;
  b.addEventListener('click', () => select(c));
  $('picker').append(b);
}
$('play').addEventListener('click', () => (frame ? stop() : play()));
$('time').addEventListener('input', (e) => { stop(); show(Number(e.target.value)); });
$('dev').addEventListener('pointerdown', (e) => { $('dev').setPointerCapture(e.pointerId); scrub(e); });
$('dev').addEventListener('pointermove', (e) => { if (e.buttons) scrub(e); });
function scrub(e) {
  const box = $('dev').getBoundingClientRect();
  stop();
  show(Math.max(0, Math.min(T_MAX, (((e.clientX - box.left) / box.width) * 900 - 60) / 820 * T_MAX)));
}
const wanted = new URLSearchParams(location.search).get('c');
select(wanted in CONDITIONS && runs.some((r) => r.c === wanted) ? wanted : 'day');
show(20);
