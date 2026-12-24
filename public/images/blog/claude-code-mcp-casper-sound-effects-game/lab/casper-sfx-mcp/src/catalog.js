const SITE = 'https://www.casper.tw';
const AUDIO_BASE = 'https://sound-effects.casper.tw/audio/';
const INDEX_URLS = {
  en: `${SITE}/sound-effects/data/search-en.json`,
  zh: `${SITE}/sound-effects/data/search-zh-tw.json`,
};
const USER_AGENT = 'casper-sfx-mcp/0.1';
const HASH_RE = /^[0-9a-f]{8}$/;
const ID_RE = /^[a-z0-9-]+$/;

export const LICENSE_NOTE =
  'casper.tw/sound-effects：可商用、可放進遊戲與 App，標示出處非必要（建議寫「音效：www.casper.tw/sound-effects」）。' +
  '禁止拿去訓練或微調生成式 AI、禁止重新包裝成自己的音效包或音效庫、禁止登記 Content ID。' +
  '條款：https://www.casper.tw/sound-effects/zh-tw/license/';

function rowsToObjects(index) {
  const pos = Object.fromEntries(index.fields.map((f, i) => [f, i]));
  return index.rows.map((r) => ({
    id: r[pos.id],
    name: r[pos.name],
    category: r[pos.category],
    concept: r[pos.concept],
    seconds: r[pos.seconds],
    hash: r[pos.hash],
  }));
}

export function buildCatalog(enIndex, zhIndex) {
  const zhNames = new Map(rowsToObjects(zhIndex).map((s) => [s.id, s.name]));
  const concepts = {};
  for (const [key, [nameEn, pathEn]] of Object.entries(enIndex.concepts)) {
    const zh = zhIndex.concepts[key];
    concepts[key] = { nameEn, nameZh: zh?.[0] ?? null, pageEn: pathEn, pageZh: zh?.[1] ?? null };
  }
  const sounds = rowsToObjects(enIndex)
    .filter((s) => ID_RE.test(s.id) && HASH_RE.test(s.hash))
    .map((s) => ({ ...s, nameEn: s.name, nameZh: zhNames.get(s.id) ?? null }));
  const categories = Object.fromEntries(
    Object.entries(enIndex.categories).map(([k, v]) => [k, { nameEn: v[0], nameZh: zhIndex.categories[k]?.[0] ?? null }]),
  );
  return { sounds, concepts, categories, byId: new Map(sounds.map((s) => [s.id, s])) };
}

export function audioUrl(sound) {
  return `${AUDIO_BASE}${sound.id}.${sound.hash}.mp3`;
}

function pageUrl(catalog, sound) {
  const c = catalog.concepts[sound.concept];
  const path = c?.pageZh ?? c?.pageEn ?? `/sound-effects/zh-tw/search/?q=${encodeURIComponent(sound.nameEn)}`;
  return `${SITE}${path}`;
}

function tokenize(text) {
  return text.toLowerCase().split(/[\s,，、/_-]+/).filter(Boolean);
}

function scoreSound(catalog, sound, query, tokens) {
  const concept = catalog.concepts[sound.concept] ?? {};
  const en = `${sound.nameEn} ${sound.concept} ${concept.nameEn ?? ''}`.toLowerCase();
  const zh = `${sound.nameZh ?? ''} ${concept.nameZh ?? ''}`;
  let score = 0;
  if (sound.concept === query.replace(/\s+/g, '-')) score += 10;
  if (concept.nameZh && concept.nameZh === query) score += 10;
  for (const t of tokens) {
    if (sound.concept.split('-').includes(t)) score += 4;
    if (tokenize(sound.nameEn).includes(t)) score += 3;
    else if (en.includes(t)) score += 1;
    if (zh.includes(t)) score += 3;
  }
  return score;
}

export function searchSounds(catalog, { query, category, maxSeconds, limit = 8 }) {
  const q = query.trim().toLowerCase();
  const tokens = tokenize(q);
  if (tokens.length === 0) return [];
  return catalog.sounds
    .filter((s) => (!category || s.category === category) && (!maxSeconds || s.seconds <= maxSeconds))
    .map((s) => ({ s, score: scoreSound(catalog, s, q, tokens) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.s.seconds - b.s.seconds)
    .slice(0, limit)
    .map(({ s, score }) => ({
      id: s.id,
      nameEn: s.nameEn,
      nameZh: s.nameZh,
      category: s.category,
      concept: s.concept,
      seconds: s.seconds,
      score,
      previewUrl: audioUrl(s),
      pageUrl: pageUrl(catalog, s),
    }));
}

async function fetchJson(url, fetchImpl) {
  const res = await fetchImpl(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`下載索引失敗 ${url}：HTTP ${res.status}`);
  return res.json();
}

export function createCatalogLoader(fetchImpl = fetch, ttlMs = 60 * 60 * 1000) {
  let cached = null;
  let loadedAt = 0;
  return async function loadCatalog() {
    if (cached && Date.now() - loadedAt < ttlMs) return cached;
    const [en, zh] = await Promise.all([fetchJson(INDEX_URLS.en, fetchImpl), fetchJson(INDEX_URLS.zh, fetchImpl)]);
    cached = buildCatalog(en, zh);
    loadedAt = Date.now();
    return cached;
  };
}

export { USER_AGENT };
