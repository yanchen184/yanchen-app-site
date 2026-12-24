import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { buildCatalog, searchSounds, audioUrl, createCatalogLoader } from '../src/catalog.js';
import { downloadSound } from '../src/download.js';

const fixture = JSON.parse(await readFile(new URL('./fixture.json', import.meta.url), 'utf8'));
const catalog = buildCatalog(fixture.en, fixture.zh);

test('合併英中名稱', () => {
  const s = catalog.sounds[0];
  assert.ok(s.nameEn);
  assert.ok(s.nameZh);
});

test('英文概念關鍵字排第一', () => {
  const r = searchSounds(catalog, { query: 'jump' });
  assert.ok(r.length > 0);
  assert.equal(r[0].concept, 'jump');
});

test('多字關鍵字 game over 命中 game-over 概念', () => {
  const r = searchSounds(catalog, { query: 'game over' });
  assert.equal(r[0].concept, 'game-over');
});

test('中文概念名稱也能搜', () => {
  const zhName = catalog.concepts.coin.nameZh;
  const r = searchSounds(catalog, { query: zhName });
  assert.equal(r[0].concept, 'coin');
});

test('maxSeconds 與 limit 生效', () => {
  const r = searchSounds(catalog, { query: 'jump', maxSeconds: 0.8, limit: 2 });
  assert.ok(r.length <= 2);
  for (const x of r) assert.ok(x.seconds <= 0.8);
});

test('空白關鍵字回空陣列', () => {
  assert.deepEqual(searchSounds(catalog, { query: '   ' }), []);
});

test('audioUrl 格式', () => {
  const s = catalog.sounds[0];
  assert.equal(audioUrl(s), `https://sound-effects.casper.tw/audio/${s.id}.${s.hash}.mp3`);
});

test('loader 在 TTL 內只抓一次', async () => {
  let calls = 0;
  const fake = async (url) => {
    calls++;
    return { ok: true, json: async () => (url.includes('zh-tw') ? fixture.zh : fixture.en) };
  };
  const load = createCatalogLoader(fake);
  await load();
  await load();
  assert.equal(calls, 2);
});

const fakeAudio = (type = 'audio/mpeg', bytes = 10) => async () => ({
  ok: true,
  headers: new Map([['content-type', type]]),
  arrayBuffer: async () => new Uint8Array(bytes).buffer,
});

test('download 寫檔且拒絕覆蓋', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'sfx-'));
  const id = catalog.sounds[0].id;
  const saved = await downloadSound(catalog, { id, destDir: dir, fileName: 'jump' }, fakeAudio());
  assert.equal((await stat(saved.path)).size, 10);
  await assert.rejects(downloadSound(catalog, { id, destDir: dir, fileName: 'jump' }, fakeAudio()), /已存在/);
});

test('download 擋非法檔名、相對路徑、未知 id、非音檔', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'sfx-'));
  const id = catalog.sounds[0].id;
  await assert.rejects(downloadSound(catalog, { id, destDir: dir, fileName: '../evil' }, fakeAudio()), /fileName/);
  await assert.rejects(downloadSound(catalog, { id, destDir: 'rel/dir' }, fakeAudio()), /絕對路徑/);
  await assert.rejects(downloadSound(catalog, { id: 'nope', destDir: dir }, fakeAudio()), /找不到/);
  await assert.rejects(downloadSound(catalog, { id, destDir: dir }, fakeAudio('text/html')), /不是音檔/);
});
