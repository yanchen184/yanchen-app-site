export const CHARS_PER_SEC = 4.5, HOOK_WINDOW = 3, FEED_WINDOW = 125, HASHTAG_CAP = 5, CAPTION_LIMIT = 2200;
const OPENING = 14, NW = '[^\\p{L}\\p{N}_]*';
const HAN = /[\u3400-\u9fff\uf900-\ufaff]/g, LATIN = /[A-Za-z][A-Za-z'’-]*/g, DIGIT = /[0-9０-９]/g, CN = '一二兩三四五六七八九十百千萬億半幾';
const NUM = new RegExp(`[0-9０-９][0-9０-９,]*(?:\\.[0-9０-９]+)?|百分之[${CN}]+|[二兩三四五六七八九十百千萬億]+(?:個|次|年|天|分鐘|小時|秒|行|倍|元|塊|歲|支|套|集|種|招|步|月|號|成|件|句|名|人|張|本|家|公斤|公分)`, 'g');
const NAME = /(?<![A-Za-z])[A-Z][A-Za-z]+/g, TAG = /[#＃][^\s#＃]+/g, URLS = /https?:\/\/\S+/g, EMOJI = /[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u;
const BLOCKS = [
  ['打招呼', OPENING, new RegExp(`^${NW}(?:ok|好|嗯|欸)?${NW}(?:哈囉|哈啰|嗨|(?:hello|hi|hey)(?![a-z])|大家好|各位|早安|晚安|午安|新年快樂|你們好|歡迎(?:來到|回到|收看))|大家好|歡迎(?:來到|回到|收看)`, 'iu')],
  ['自報家門', OPENING, /(?:^|[\s,，。!！])我是[^,，。!！?？]{1,12}|^[^,，。]{1,5}(?:姐|哥|老師|醫師|教練)說/],
  ['前言', 40, /今天[^,，。!！?？]{0,6}(?:要|想|來)[^,，。!！?？]{0,4}(?:跟|教|和|為|分享|講|聊|說|介紹|談)|(?:這支|這部|本|這)(?:影片|集)|在今天的影片|(?:上一|上)(?:集|段|支|期)|延續/],
  ['要求注意力', 40, /停止滑動|(?:先|不要|別)(?:別|再)?滑(?:走|掉|開)?|等等先別走|看到最後/],
  ['開場放 hashtag', 400, /[#＃][^\s#＃]+/],
  ['開場放 emoji', 400, EMOJI],
];
const CTA = [
  ['留言', /(?<!不用)(?<!置頂)(?<!要)留言(?!才|區(?!分享|告訴)|處|喇|數|破)/],
  ['私訊', /(?<!多人)(?<!不用)私訊(?!給你|數)/],
  ['點連結', /(?:點|按|選擇)[^，。\n]{0,8}(?:連結|鏈接)|連結在(?:首頁|簡介|留言)|(?:首頁|簡介)(?:的)?連結/],
  ['收藏', /(?:先|記得|趕快|快|建議|點讚|按讚)[^，。\n]{0,3}收藏|值得收藏|收藏(?:起來|這)/],
  ['分享', /分享給(?!大家)|分享出去|轉(?:發|傳)給/],
  ['追蹤', /(?:^|[^\u3400-\u9fffA-Za-z0-9#＃]|記得|可以|歡迎|快|先|請)追蹤(?!氣味|獵物)/m],
  ['按讚', /(?<![#＃])(?:按|點)(?:個)?讚(?!數|破)/],
];
const all = (t, r) => t.match(r) ?? [];
export const units = (t) => all(t, HAN).length + all(t, DIGIT).length + 1.5 * all(t, LATIN).length;
export const seconds = (t, cps = CHARS_PER_SEC) => units(t) / cps;
export const hashtags = (t) => all(t.replace(URLS, ''), TAG);
export const concrete = (t) => [...all(t, NUM), ...all(t, NAME)];
export const blocks = (t) => BLOCKS.filter(([, n, r]) => r.test([...t].slice(0, n).join(''))).map(([n]) => n);
export function ctas(t) {
  const h = CTA.filter(([, r]) => r.test(t)).map(([n]) => n);
  return h.includes('留言') ? h.filter((x) => x !== '私訊') : h;
}
export function checkHook(hook, cps = CHARS_PER_SEC) {
  const first = seconds(hook.trim().split(/[。！？!?，]|,(?!\d)/)[0], cps), notes = [], hit = blocks(hook);
  if (first > HOOK_WINDOW) notes.push(`第一個停頓在 ${first.toFixed(1)} 秒，超過 ${HOOK_WINDOW} 秒`);
  if (!concrete(hook).length) notes.push('沒有數字或英文專有名詞');
  return { verdict: hit.length ? '擋下' : notes.length ? '提醒' : '通過', blocks: hit, notes, secs: seconds(hook, cps) };
}
export function checkCaption(text) {
  const body = text.trim(), chars = [...body], tags = hashtags(body), visible = chars.slice(0, FEED_WINDOW).join(''), folded = chars.length > FEED_WINDOW;
  const asks = ctas(body), found = concrete(visible.replace(TAG, '')), early = folded && tags.some((t) => visible.includes(t)), first = [...(body.split('\n')[0] ?? '')].length;
  return { visible, folded, tags, checks: [
    [chars.length <= CAPTION_LIMIT ? 'PASS' : 'FAIL', '長度', `${chars.length} / ${CAPTION_LIMIT} 字元`],
    [first <= FEED_WINDOW ? 'PASS' : 'WARN', '首行', `${first} 字元`],
    [found.length ? 'PASS' : 'WARN', '可見區具體度', `${found.length} 個數字或英文專有名詞`],
    [tags.length <= HASHTAG_CAP ? 'PASS' : 'FAIL', 'Hashtag 數', `${tags.length} 個，上限 ${HASHTAG_CAP}`],
    [early ? 'WARN' : 'PASS', 'Hashtag 位置', early ? '在摺疊前' : '在摺疊後或全文可見'],
    [asks.length === 1 ? 'PASS' : 'WARN', '行動呼籲', asks.length ? asks.join('、') : '沒有'],
  ] };
}
