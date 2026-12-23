// 同腳本比對：字面（字元 bigram＋最長共同片段）與聲音地標指紋。瀏覽器與 Node 共用，不連網。
const SR = 8000, N = 1024, HOP = 256;

export const normalize = (s) => [...s.normalize('NFKC')].filter((c) => !/[\p{P}\p{S}\p{Z}\p{C}]/u.test(c));

const bigrams = (c) => new Set(c.slice(1).map((x, i) => c[i] + x));

function longestCommon(a, b) {
  let best = 0, prev = new Uint16Array(b.length + 1);
  for (const x of a) {
    const cur = new Uint16Array(b.length + 1);
    b.forEach((y, j) => { if (x === y) { cur[j + 1] = prev[j] + 1; if (cur[j + 1] > best) best = cur[j + 1]; } });
    prev = cur;
  }
  return best;
}

export function lexical(s, t) {
  const a = normalize(s), b = normalize(t), A = bigrams(a), B = bigrams(b);
  if (!A.size || !B.size) return 0;
  const shared = [...A].filter((x) => B.has(x)).length, run = longestCommon(a, b);
  return Math.max(shared / Math.min(A.size, B.size), run / Math.min(a.length, b.length)) * (run >= 4 ? 1 : 0.5);
}

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const h = len >> 1, w = (-2 * Math.PI) / len;
    for (let k = 0; k < h; k++) {
      const c = Math.cos(w * k), s = Math.sin(w * k);
      for (let i = k; i < n; i += len) {
        const p = i + h, r = re[p] * c - im[p] * s, q = re[p] * s + im[p] * c;
        re[p] = re[i] - r; im[p] = im[i] - q; re[i] += r; im[i] += q;
      }
    }
  }
}

function slidingMax(src, rows, cols, half, alongCols) {
  const out = new Float32Array(src.length), len = alongCols ? cols : rows, other = alongCols ? rows : cols;
  for (let o = 0; o < other; o++) for (let i = 0; i < len; i++) {
    let m = -Infinity;
    for (let k = Math.max(0, i - half); k <= Math.min(len - 1, i + half); k++) {
      const v = src[alongCols ? o * cols + k : k * cols + o];
      if (v > m) m = v;
    }
    out[alongCols ? o * cols + i : i * cols + o] = m;
  }
  return out;
}

/** 單聲道 8 kHz 波形 → [hash, 時間格] 清單 */
export function fingerprint(pcm) {
  if (pcm.length < SR) return [];
  const bins = N / 2 + 1, frames = Math.floor((pcm.length + N) / HOP), S = new Float32Array(frames * bins);
  const win = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)), sum = N / 2;
  for (let t = 0; t < frames; t++) {
    const re = new Float64Array(N), im = new Float64Array(N), at = t * HOP - N / 2;
    for (let i = 0; i < N; i++) re[i] = (pcm[at + i] || 0) * win[i];
    fft(re, im);
    for (let f = 0; f < bins; f++) S[t * bins + f] = Math.log1p((1000 * Math.hypot(re[f], im[f])) / sum);
  }
  const floor = Math.max(0.05, Float32Array.from(S).sort()[Math.floor(0.85 * (S.length - 1))]);
  const top = slidingMax(slidingMax(S, frames, bins, 12, true), frames, bins, 5, false), peaks = [];
  for (let t = 0; t < frames; t++) for (let f = 0; f < bins; f++) {
    const v = S[t * bins + f];
    if (v > floor && v === top[t * bins + f]) peaks.push([t, f]);
  }
  const marks = [];
  peaks.forEach(([t1, f1], i) => {
    for (let j = i + 1, n = 0; j < peaks.length && n < 8; j++) {
      const [t2, f2] = peaks[j], dt = t2 - t1;
      if (dt > 60) break;
      if (dt >= 2 && Math.abs(f2 - f1) < 120) { marks.push([(f1 * 1024 + f2) * 64 + dt, t1]); n++; }
    }
  });
  return marks;
}

/** 兩份指紋落在同一個時間差的 hash 數，以及那個時間差（秒，正值＝a 比 b 晚） */
export function matchAudio(a, b) {
  const index = new Map(), hist = new Map();
  for (const [h, t] of b) index.has(h) ? index.get(h).push(t) : index.set(h, [t]);
  for (const [h, t] of a) for (const u of index.get(h) || []) {
    const k = Math.floor((t - u) / 2);
    hist.set(k, (hist.get(k) || 0) + 1);
  }
  let hits = 0, at = 0;
  for (const [k, v] of hist) { const s = v + (hist.get(k + 1) || 0); if (s > hits) { hits = s; at = k; } }
  return { hits, offset: ((at + 1) * 2 * HOP) / SR };
}
