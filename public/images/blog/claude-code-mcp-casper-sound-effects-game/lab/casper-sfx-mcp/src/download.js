import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { audioUrl, USER_AGENT } from './catalog.js';

const MAX_BYTES = 5 * 1024 * 1024;
const NAME_RE = /^[A-Za-z0-9_-]{1,64}$/;

export async function downloadSound(catalog, { id, destDir, fileName, overwrite = false }, fetchImpl = fetch) {
  const sound = catalog.byId.get(id);
  if (!sound) throw new Error(`找不到音效 id：${id}（先用 search_sounds 取得 id）`);
  const base = fileName ?? sound.id;
  if (!NAME_RE.test(base)) throw new Error('fileName 只能用英數、底線、連字號，最多 64 字，不含副檔名');
  if (!path.isAbsolute(destDir)) throw new Error('destDir 必須是絕對路徑');

  const target = path.join(destDir, `${base}.mp3`);
  if (!overwrite && (await exists(target))) throw new Error(`檔案已存在：${target}（要覆蓋請傳 overwrite: true）`);

  const url = audioUrl(sound);
  const res = await fetchImpl(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`下載失敗 ${url}：HTTP ${res.status}`);
  const type = res.headers.get('content-type') ?? '';
  if (!type.startsWith('audio/')) throw new Error(`回應不是音檔：${type}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length === 0 || buf.length > MAX_BYTES) throw new Error(`檔案大小異常：${buf.length} bytes`);

  await mkdir(destDir, { recursive: true });
  await writeFile(target, buf);
  return { id: sound.id, nameEn: sound.nameEn, nameZh: sound.nameZh, seconds: sound.seconds, path: target, bytes: buf.length, sourceUrl: url };
}

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}
