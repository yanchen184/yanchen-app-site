/** 吉祥物骨架（public/mascot/*.js）的 import map：每支檔案加上內容雜湊，瀏覽器不會把快取裡的舊檔配到新頁面。 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { withBase } from './url';

const ENGINE = join(process.cwd(), 'public/mascot');
const versioned = (name: string): [string, string] => {
  const url = withBase(`/mascot/${name}`);
  return [url, `${url}?v=${createHash('sha256').update(readFileSync(join(ENGINE, name))).digest('hex').slice(0, 12)}`];
};

export const ENGINE_IMPORT_MAP = JSON.stringify({
  imports: Object.fromEntries(readdirSync(ENGINE).filter((name) => name.endsWith('.js')).sort().map(versioned)),
});
