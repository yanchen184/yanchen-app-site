import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import sharp from 'sharp';

const SOURCE_PATTERN = /^\/images\/blog\/[^/]+\/[^/]+\.(png|jpe?g)$/i;
const MAX_WIDTH = 1200;
const QUALITY = 80;
const CONCURRENCY = 4;

/**
 * build 完成後把文章封面（png/jpg）轉成同目錄的 `<原檔名>.webp`。
 * 檔名規則與 src/lib/blog-cover.ts 的 coverWebpVariant 相同；轉檔失敗時 build 失敗。
 *
 * @param {{ getCoverPaths: () => Promise<string[]> }} options
 * @returns {import('astro').AstroIntegration}
 */
export default function coverWebp({ getCoverPaths }) {
  return {
    name: 'cover-webp',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const distRoot = fileURLToPath(dir);
        const sources = [...new Set(await getCoverPaths())]
          .filter((src) => SOURCE_PATTERN.test(src))
          .map((src) => join(distRoot, src))
          .filter((file) => existsSync(file));

        let outputBytes = 0;
        for (let i = 0; i < sources.length; i += CONCURRENCY) {
          const batch = sources.slice(i, i + CONCURRENCY);
          const infos = await Promise.all(
            batch.map((file) =>
              sharp(file)
                .resize({ width: MAX_WIDTH, withoutEnlargement: true })
                .webp({ quality: QUALITY })
                .toFile(`${file}.webp`),
            ),
          );
          outputBytes += infos.reduce((sum, info) => sum + info.size, 0);
        }
        logger.info(`轉出 ${sources.length} 張封面 webp，共 ${(outputBytes / 1e6).toFixed(1)} MB`);
      },
    },
  };
}
