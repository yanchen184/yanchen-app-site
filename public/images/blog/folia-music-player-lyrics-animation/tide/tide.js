// 「潮汐」的時間軸與排版。純函式：同樣的歌詞和秒數一定得到同樣的畫面，所以能逐格輸出影片，也能用 node 測。
const seg = new Intl.Segmenter('zh-Hant', { granularity: 'grapheme' })
const glyphs = (s) => [...seg.segment(s)].map((x) => x.segment).filter((c) => c.trim())
const sec = (m, s) => Number(m) * 60 + Number(s)
const clamp = (v) => Math.min(1, Math.max(0, v))
const ease = (v) => 1 - (1 - clamp(v)) ** 3

/** 純文字（每字 0.42 秒）或增強 LRC → [{start,end,words:[{ch,i,start,end}]}] */
export function parse(text) {
  let cursor = 0.5
  return text.split(/\r?\n/).map((raw) => {
    const head = raw.match(/^\s*\[(\d+):(\d+(?:\.\d+)?)\]/), body = raw.replace(/^\s*(\[[^\]]*\])+/, '')
    const tagged = [...body.matchAll(/<(\d+):(\d+(?:\.\d+)?)>([^<]*)/g)]
    let words
    if (tagged.length) {
      words = tagged.flatMap(([, m, s, w], k) => {
        const a = sec(m, s), b = tagged[k + 1] ? sec(tagged[k + 1][1], tagged[k + 1][2]) : a + 0.5, cs = glyphs(w)
        return cs.map((ch, j) => ({ ch, start: a + ((b - a) * j) / cs.length, end: a + ((b - a) * (j + 1)) / cs.length }))
      })
    } else {
      if (head) cursor = sec(head[1], head[2])
      words = glyphs(body.replace(/<[^>]*>/g, '')).map((ch, j) => ({ ch, start: cursor + j * 0.42, end: cursor + (j + 1) * 0.42 }))
    }
    if (!words.length) return null
    const line = { start: words[0].start, end: words.at(-1).end + 0.6, words: words.map((w, i) => ({ ...w, i })) }
    cursor = line.end
    return line
  }).filter(Boolean)
}

/** 用敲拍子得到的秒數重寫每個字的時間 */
export function retime(lines, at) {
  let k = 0
  return lines.map((l) => {
    const words = l.words.map((w) => { const a = at[k++], next = at[k]; return { ...w, start: a, end: Math.min(next ?? a + 0.6, a + 1.2) } })
    return { start: words[0].start, end: words.at(-1).end + 0.6, words }
  })
}

const stamp = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(2).padStart(5, '0')}`
export const toLrc = (lines) => lines.map((l) => `[${stamp(l.start)}]` + l.words.map((w) => `<${stamp(w.start)}>${w.ch}`).join('')).join('\n')

/** 第 t 秒的畫面：還沒唱的字浮在水面，唱到的字躍起發光並倒映，唱完的字沉下去 */
export function sceneAt(lines, t, width, sea, still = false) {
  const amp = still ? 0 : 1
  const wave = (x) => sea + amp * (6 * Math.sin(x * 0.012 + t * 1.1) + 3 * Math.sin(x * 0.031 - t * 1.7))
  const chars = [], ripples = []
  for (const l of lines) {
    if (t < l.start - 0.9 || t > l.end + 1.6) continue
    const n = l.words.length, size = Math.min(64, (width * 0.9) / n), step = size * 1.06, x0 = width / 2 - ((n - 1) * step) / 2
    const inn = ease((t - l.start + 0.9) / 0.8), out = clamp((t - l.end) / 1.4)
    for (const w of l.words) {
      const x = x0 + w.i * step, on = clamp((t - w.start) / 0.12), after = Math.max(0, t - w.end)
      const lift = on * Math.exp(-after * 2.2), sunk = on * ease(after / 2.4)
      const slope = (wave(x + 6) - wave(x - 6)) / 12
      chars.push({ ch: w.ch, x, size: size * (1 + 0.22 * lift), rot: slope * 1.6 * (1 - lift),
        y: wave(x) - size * 0.42 - lift * size * 0.85 + sunk * size * 0.95 + out * size * 1.6 + (1 - inn) * size,
        a: inn * (1 - out) * (0.62 + 0.38 * lift - 0.24 * sunk), glow: lift, mirror: lift * 0.34 * (1 - out) })
      const age = t - w.start
      if (!still && age > 0 && age < 1.6) for (const d of [0, 0.22]) if (age > d) ripples.push({ x, y: wave(x) + 4, r: size * (0.3 + 1.5 * (age - d)), a: 0.55 * (1 - (age - d) / 1.6) })
    }
  }
  return { wave, chars, ripples }
}
