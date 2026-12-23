import sys,re
src=open(sys.argv[1],encoding='utf-8').read()
def rep(old,new,count=1):
    global src
    assert src.count(old)>=1, old[:60]
    src=src.replace(old,new,count)
rep("<title>Harbor Lights Baseball · 運鏡打擊 POC</title>","<title>Hitstop Lab · 打擊停頓盲測</title>")
rep("const AUTO = params.has('auto');","""const AB = params.has('ab');
const AUTO = params.has('auto') || AB;
const MANUAL = params.has('manual');
const PERFECT = params.has('perfect') || AB;
let HS = params.has('hs') ? Number(params.get('hs')) / 1000 : 0.12;
const FX = params.get('fx') !== '0';""")
rep("""  if (AUTO) {
    const willSwing""","""  if (AUTO && PERFECT) { rand(); rand(); rand(); autoPlan = { aim: new THREE.Vector2(tx, ty), swingAt: 0.8 + T - 0.12 }; }
  else if (AUTO) {
    const willSwing""")
rep("launchHit(c); hitStop = 0.12; shake = 0.12; fovKick = 8;","launchHit(c); hitStop = HS; shake = FX ? 0.12 : 0; fovKick = FX ? 8 : 0; log({ ev: 'contact', hs: Math.round(HS * 1000) });")
rep("""function frame(now) {
  requestAnimationFrame(frame);""","""function frame(now) {
  if (!MANUAL) requestAnimationFrame(frame);""")
rep("""  } else if (S === 'hit') {
    fly.t += dt;""","""  } else if (S === 'abwait') {
    // A/B clip finished, waiting
  } else if (S === 'hit') {
    fly.t += dt;
    if (AB && fly.t > 1.5) { abEndClip(); }""")
rep("""  } else if (S === 'caught') {
    if (stateT > 0.9) toReturn();""","""  } else if (S === 'caught') {
    if (AB) abEndClip(); else if (stateT > 0.9) toReturn();""")
rep("""function toReturn() {
  setState('return');""","""function toReturn() {
  if (AB) return;
  setState('return');""")
rep("""updateHud();
requestAnimationFrame(frame);""","""updateHud();
if (!MANUAL) requestAnimationFrame(frame);
let simNow = 0;
window.__lab = {
  start: startGame,
  tick(ms) { simNow += ms; last = simNow - ms; frame(simNow); },
  state: () => ({ state: G.state, cam: G.cam, flyT: fly.t, timeScale, hitStop, ball: ball.position.toArray(), screen: (() => { const v = ball.position.clone().project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; })() }),
  setHS(ms) { HS = ms / 1000; },
};
// ---------- A/B blind test ----------
const LEVELS = [0, 50, 100, 150];
const ab = { trials: [], i: 0, phase: '', votes: [] };
function abInit() {
  const pairs = [];
  for (let a = 0; a < LEVELS.length; a++) for (let b = a + 1; b < LEVELS.length; b++) pairs.push(Math.random() < 0.5 ? [LEVELS[a], LEVELS[b]] : [LEVELS[b], LEVELS[a]]);
  for (let i = pairs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pairs[i], pairs[j]] = [pairs[j], pairs[i]]; }
  ab.trials = pairs.map(p => ({ a: p[0], b: p[1], seed: 1000 + Math.floor(Math.random() * 90000) }));
  ab.i = 0; ab.votes = [];
  abPanel.style.display = 'none';
  abShowLabel('準備');
  setTimeout(() => abPlay('A'), 900);
}
function abPlay(which) {
  const t = ab.trials[ab.i]; ab.phase = which;
  HS = (which === 'A' ? t.a : t.b) / 1000;
  seed = t.seed;
  G.balls = G.strikes = G.outs = 0; G.bases = [0, 0, 0]; updateHud();
  trailPts.length = 0; fly.finished = false; hitStop = 0; timeScale = 1; shake = 0; fovKick = 0;
  aim.set(0, 0.78);
  setCam('bat'); camPos.set(0.35, 1.95, 4.6); camLook.set(0, 1.05, -18);
  document.getElementById('intro').style.opacity = 0;
  abShowLabel(`第 ${ab.i + 1} / ${ab.trials.length} 組 · 版本 ${which}`);
  toWindup();
}
function abEndClip() {
  if (G.state === 'abwait') return;
  setState('abwait');
  if (ab.phase === 'A') { abShowLabel('接著看版本 B'); setTimeout(() => abPlay('B'), 900); }
  else { abShowLabel(''); abAsk(); }
}
const abLabel = document.createElement('div');
abLabel.style.cssText = 'position:fixed;left:50%;top:70px;transform:translateX(-50%);font-size:22px;font-weight:800;background:rgba(10,16,28,.8);padding:6px 18px;border-radius:999px;pointer-events:none';
document.body.appendChild(abLabel);
function abShowLabel(t) { abLabel.textContent = t; abLabel.style.display = t ? 'block' : 'none'; }
const abPanel = document.createElement('div');
abPanel.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);background:#0f1a2e;border:2px solid #f97316;border-radius:14px;padding:22px 26px;font-size:16px;line-height:1.7;max-width:min(92vw,520px);display:none;z-index:9';
document.body.appendChild(abPanel);
const btn = (label, fn) => { const b = document.createElement('button'); b.textContent = label; b.style.cssText = 'margin:6px 6px 0 0;padding:10px 16px;font-size:16px;border-radius:10px;border:0;background:#f97316;color:#111;font-weight:800;cursor:pointer'; b.onclick = fn; return b; };
function abAsk() {
  abPanel.innerHTML = `<b>第 ${ab.i + 1} 組：哪一版打下去比較有「打中」的感覺？</b><br><small>同一球、同一個揮棒，只差擊中瞬間的停頓長度。</small><br>`;
  abPanel.append(btn('版本 A', () => abVote('A')), btn('版本 B', () => abVote('B')), btn('分不出來', () => abVote('=')), btn('再看一次', () => { abPanel.style.display = 'none'; abPlay('A'); }));
  abPanel.style.display = 'block';
}
function abVote(v) {
  const t = ab.trials[ab.i];
  ab.votes.push({ a: t.a, b: t.b, pick: v === 'A' ? t.a : v === 'B' ? t.b : null });
  ab.i++;
  abPanel.style.display = 'none';
  if (ab.i < ab.trials.length) { abShowLabel('下一組'); setTimeout(() => abPlay('A'), 700); }
  else abResult();
}
function abResult() {
  const wins = Object.fromEntries(LEVELS.map(l => [l, 0])), seen = Object.fromEntries(LEVELS.map(l => [l, 0]));
  ab.votes.forEach(v => { seen[v.a]++; seen[v.b]++; if (v.pick === null) { wins[v.a] += 0.5; wins[v.b] += 0.5; } else wins[v.pick]++; });
  const top = Math.max(...LEVELS.map(l => wins[l])); const best = LEVELS.filter(l => wins[l] === top).join(' / ');
  const all = JSON.parse(localStorage.getItem('hitstop-ab-v1') || '[]'); all.push({ at: new Date().toISOString(), votes: ab.votes }); localStorage.setItem('hitstop-ab-v1', JSON.stringify(all));
  const rows = LEVELS.map(l => `<tr><td>${l} ms</td><td style="text-align:right">${wins[l]} / ${seen[l]}</td></tr>`).join('');
  const text = 'hitstop 盲測：' + LEVELS.map(l => `${l}ms ${wins[l]}/${seen[l]}`).join('，') + `，最喜歡 ${best}ms`;
  abPanel.innerHTML = `<b>你的盲測結果</b><table style="margin:8px 0;border-collapse:collapse;width:100%">${rows}</table>你最常選的停頓長度：<b>${best} ms</b><br><small>勝場 = 該長度在 3 次配對中被選中的次數（分不出來各記 0.5）。</small><br>`;
  abPanel.append(btn('複製結果', () => navigator.clipboard && navigator.clipboard.writeText(text)), btn('再測一輪', abInit));
  abPanel.style.display = 'block';
  window.__abResult = { wins, seen, best, text };
}
window.__ab = ab;
if (AB) {
  document.getElementById('help').textContent = '盲測模式：每組播兩次同一球，只差擊中瞬間停頓長度（0／50／100／150 ms 隨機配對）';
  abPanel.innerHTML = '<b>打擊停頓盲測</b><br>接下來 6 組，每組同一球播兩次（A、B），只差擊中那一下的停頓長度。看完選比較有打中感的那版，約 2 分鐘。<br>';
  abPanel.append(btn('開始', abInit));
  abPanel.style.display = 'block';
}""")
# AB mode should not auto-start game via intro timer
rep("if (AUTO) setTimeout(startGame, Number(params.get('introMs') || 2500));","if (AUTO && !AB && !MANUAL) setTimeout(startGame, Number(params.get('introMs') || 2500));")
rep("if (e.button !== 0) return; if (G.state === 'intro') return startGame(); setInput('mouse');","if (e.button !== 0 || AB) return; if (G.state === 'intro') return startGame(); setInput('mouse');")
rep("if (e.code === 'Space') { e.preventDefault();","if (e.code === 'Space' && !AB) { e.preventDefault();")
rep("if (a && !padPrevA) { if (G.state === 'intro') startGame();","if (a && !padPrevA && !AB) { if (G.state === 'intro') startGame();")
open(sys.argv[2],'w',encoding='utf-8',newline='\n').write(src)
print('ok', len(src))
