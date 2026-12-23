export const CPS = 4.5, SLOW = 3.0, FAST = 5.8, HOOK_MAX = 3, BEAT_MAX = 4;
const UNIT = /[\u3400-\u9fff]|[A-Za-z][A-Za-z'’-]*|[0-9]/g;
const SENTENCE = /[^。！？!?]+[。！？!?]*/g;
const CLAUSE = /(?:[^，；;,]|,(?=[0-9]))+[，；;,]*/g;
const count = (text, rx) => (text.match(rx) ?? []).length;
export const units = (text) => count(text, UNIT);

export function splitBeats(script, cps = CPS) {
  const limit = BEAT_MAX * cps;
  return script.split(/\r?\n/).map((x) => x.trim())
    .flatMap((line) => (units(line) <= limit ? [line] : line.match(SENTENCE) ?? []))
    .flatMap((part) => (units(part) <= limit ? [part] : part.match(CLAUSE) ?? []))
    .map((x) => x.trim()).filter((x) => units(x));
}

export function plan(script, cps = CPS) {
  let start = 0;
  return splitBeats(script, cps).map((text, i) => {
    const secs = units(text) / cps, at = start;
    start += secs;
    const note = i === 0 && secs > HOOK_MAX ? `開場超過 ${HOOK_MAX} 秒` : secs > BEAT_MAX ? `這一拍超過 ${BEAT_MAX} 秒` : '';
    return { start: at, secs, text, note };
  });
}

const HAN = /[\u3400-\u9fff]/g;
const STOCK = /可以幫助|能夠幫助|需要注意|值得注意|建議你|建議您|此外|總之|總的來說|總而言之|例如|比如說|首先|其次|最後，|同時，|因此，|重要的是|非常重要|有助於|更好地|提供支援|提供支持|有效地|不僅|可能會|可能是由於|如果您|如果你|以下|確保|專業的|積極/g;
const ORAL = /[啊吧呢嘛喔哦啦唉嗯呀欸]|其實|反正|真的|就是|覺得|感覺|怎麼|什麼的/g;
const LISTING = /^\s*(?:[0-9]+[.、)）]|[-*•]|[一二三四五六七八九十]、)/gm;
export const NAMES = ['句長變化', '短句比例', '固定用語', '口語詞', '具體數字', '條列'];
const WEIGHTS = [-1.480065, -0.838243, 1.869657, -1.072941, -0.229302, 0.440799], BIAS = -0.626628;

export function analyze(text) {
  const han = count(text, HAN), stock = text.match(STOCK) ?? [];
  if (han < 60) return { han, resemblance: null, signals: null, stock };
  const lengths = (rx) => (text.match(rx) ?? []).map((x) => count(x, HAN)).filter(Boolean);
  const s = lengths(/[^。！？!?\n]+/g), c = lengths(/[^。！？!?，,、；;：:\n]+/g);
  const mean = s.reduce((a, b) => a + b, 0) / s.length;
  const sd = Math.sqrt(s.reduce((a, b) => a + (b - mean) ** 2, 0) / s.length);
  const per = 100 / han;
  const signals = [sd / mean, c.filter((n) => n <= 6).length / c.length, stock.length * per, count(text, ORAL) * per, count(text, /[0-9]+/g) * per, count(text, LISTING) * per];
  const z = signals.reduce((a, v, i) => a + v * WEIGHTS[i], BIAS);
  return { han, resemblance: 1 / (1 + Math.exp(-z)), signals, stock };
}
