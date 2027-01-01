/** 換裝零件與組裝程式的內容版本。瀏覽器裡存著組好的造型，版本不同就重新組。 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const PARTS = join(process.cwd(), 'public/images/dressup/parts');
const CODE = ['doll.js', 'outfit.ts'].map((name) => join(process.cwd(), 'src/scripts/dressup', name));

const files = [...readdirSync(PARTS).sort().map((name) => join(PARTS, name)), ...CODE];
export const PARTS_VERSION = files.reduce((hash, file) => hash.update(readFileSync(file)), createHash('sha256')).digest('hex').slice(0, 12);
