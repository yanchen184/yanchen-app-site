// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { lastmodFor } from './src/lib/sitemap-lastmod';
import { getAllPublishedPosts, isListed } from './src/lib/firestore';
import { getLearningPath } from './src/lib/learning-path';
import coverWebp from './integrations/cover-webp.mjs';

// 自訂網域 yanchen.app（2026-05-20 從 yanchen184.github.io/ai-lecturer-bob 遷移）。
// CI 仍可透過 PUBLIC_SITE_URL + PUBLIC_BASE 覆寫，本地 build 直接走新網址。
const site = process.env.PUBLIC_SITE_URL || 'https://yanchen.app';
const base = process.env.PUBLIC_BASE ?? '/';

let unlistedPaths;
const getUnlistedPaths = () =>
  (unlistedPaths ??= Promise.all([getAllPublishedPosts(), getLearningPath()]).then(
    ([posts, { units }]) =>
      new Set([
        ...posts.filter((p) => !isListed(p)).map((p) => `/blog/${p.slug}/`),
        ...units.filter((u) => u.lessons.length === 0).map((u) => `/learn/${u.slug}/`),
      ]),
  ));

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.includes('/admin'),
      serialize: async (item) => {
        const pathname = new URL(item.url).pathname.slice(base.replace(/\/$/, '').length) || '/';
        if ((await getUnlistedPaths()).has(pathname)) return undefined;
        const lastmod = await lastmodFor(pathname);
        if (!lastmod) console.warn(`[sitemap] 沒有 lastmod：${item.url}`);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
    coverWebp({
      getCoverPaths: async () =>
        (await getAllPublishedPosts()).flatMap((p) => (p.coverImage ? [p.coverImage] : [])),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
