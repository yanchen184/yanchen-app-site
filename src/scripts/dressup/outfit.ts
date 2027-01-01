/** 網站吉祥物穿訪客自己搭的造型：照代碼把零件組起來，組好的存在瀏覽器裡，下一頁不必再下載零件。換過裝才載入。 */
import { createWardrobe } from './doll.js';
import { decode } from './look';
import { wornCode } from './worn';

const STORE = 'site-mascot-outfit';
const SCALE = 0.5;                 // 吉祥物在網站上很小，圖集縮一半就夠清楚

export interface Outfit { data: unknown; image: ImageBitmap | HTMLCanvasElement }
interface Source {
  /** 零件檔所在的網址，結尾有斜線 */
  parts: string;
  /** 零件內容的版本，換了就重新組 */
  version: string;
}

const halved = (image: ImageData): HTMLCanvasElement => {
  const full = document.createElement('canvas'), small = document.createElement('canvas');
  full.width = image.width; full.height = image.height;
  full.getContext('2d')!.putImageData(image, 0, 0);
  small.width = Math.round(image.width * SCALE); small.height = Math.round(image.height * SCALE);
  const g = small.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(full, 0, 0, small.width, small.height);
  return small;
};

async function recall(rig: string, atlas: string): Promise<Outfit | null> {
  const store = await caches.open(STORE), [data, image] = await Promise.all([store.match(rig), store.match(atlas)]);
  if (!data || !image) return null;
  const [made, picture] = await Promise.all([data.json() as Promise<unknown>, image.blob().then((blob) => createImageBitmap(blob, { premultiplyAlpha: 'premultiply' }))]);
  return { data: made, image: picture };
}

/** 只留這一套 */
async function keep(rig: string, atlas: string, data: unknown, image: HTMLCanvasElement): Promise<void> {
  const blob = await new Promise<Blob | null>((done) => image.toBlob(done, 'image/png'));
  if (!blob) return;
  const store = await caches.open(STORE);
  await Promise.all((await store.keys()).map((old) => store.delete(old)));
  await Promise.all([store.put(rig, Response.json(data)), store.put(atlas, new Response(blob))]);
}

/** 訪客穿著的造型；沒換過、代碼壞掉、有已經沒有的零件時是 null */
export async function loadOutfit({ parts, version }: Source): Promise<Outfit | null> {
  const code = wornCode(), look = code && decode(code);
  if (!look) return null;
  const at = `${parts}?worn=${encodeURIComponent(`${version}/${code}`)}&file=`, rig = `${at}rig`, atlas = `${at}atlas`;
  const kept = await recall(rig, atlas).catch(() => null);
  if (kept) return kept;
  const { data, image } = await createWardrobe(parts).assemble(look), small = halved(image);
  // 存不進去時照樣穿，下一頁再組一次
  keep(rig, atlas, data, small).catch(() => {});
  return { data, image: small };
}
