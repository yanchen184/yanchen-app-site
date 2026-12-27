#!/usr/bin/env node
/**
 * 檢查 src/data/curriculum.json，並列出還沒掛進學習路線的文章。唯讀，不寫 Firestore。
 *   node scripts/learn-check.mjs
 */
import { readFile } from 'node:fs/promises';

const POSTS_URL = 'https://firestore.googleapis.com/v1/projects/forbidden-beauty/databases/(default)/documents/bob_blog_posts';
const FIELDS = ['slug', 'title', 'published', 'publishDate', 'noindex', 'canonicalSlug'];

async function fetchPosts() {
  const posts = [];
  let pageToken = '';
  do {
    const params = new URLSearchParams({ pageSize: '300', ...(pageToken && { pageToken }) });
    FIELDS.forEach((field) => params.append('mask.fieldPaths', field));
    const response = await fetch(`${POSTS_URL}?${params}`);
    if (!response.ok) throw new Error(`Firestore 回應 ${response.status}`);
    const page = await response.json();
    for (const { fields = {} } of page.documents ?? []) {
      posts.push(Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, Object.values(value)[0]])));
    }
    pageToken = page.nextPageToken ?? '';
  } while (pageToken);
  const listed = posts.filter((post) => post.published && !post.noindex && !post.canonicalSlug);
  return [...new Map(listed.map((post) => [post.slug, post])).values()];
}

function findErrors({ stages, units, startHere, notInPath }, knownSlugs) {
  const lessons = units.flatMap((unit) => unit.lessons);
  const placed = [...lessons.flatMap((lesson) => [lesson.slug, ...(lesson.also ?? [])]), ...notInPath];
  const lessonSlugs = new Set(lessons.map((lesson) => lesson.slug));
  const unitSlugs = units.map((unit) => unit.slug);
  const stagedUnits = stages.flatMap((stage) => stage.units);
  return [
    ...placed.filter((slug, i) => placed.indexOf(slug) !== i).map((slug) => `重複的 slug：${slug}`),
    ...lessons.filter((l) => !knownSlugs.has(l.slug)).map((l) => `Firestore 沒有可列出的文章：${l.slug}`),
    ...lessons.filter((l) => !l.title || !l.learn).map((l) => `缺 title 或 learn：${l.slug}`),
    ...lessons.filter((l) => ![1, 2, 3].includes(l.level)).map((l) => `level 要是 1、2、3：${l.slug}`),
    ...lessons
      .filter((l) => !['full', 'partial', 'read'].includes(l.handsOn))
      .map((l) => `handsOn 要是 full、partial、read：${l.slug}`),
    ...startHere.filter((s) => !lessonSlugs.has(s.slug)).map((s) => `startHere 不在任何單元：${s.slug}`),
    ...(stagedUnits.join() === unitSlugs.join() ? [] : ['stages 的單元清單和 units 的順序不一致']),
  ];
}

const curriculum = JSON.parse(await readFile(new URL('../src/data/curriculum.json', import.meta.url), 'utf8'));
const posts = await fetchPosts();
const errors = findErrors(curriculum, new Set(posts.map((post) => post.slug)));
const placed = new Set([
  ...curriculum.units.flatMap((unit) => unit.lessons.flatMap((lesson) => [lesson.slug, ...(lesson.also ?? [])])),
  ...curriculum.notInPath,
]);
const unplaced = posts.filter((post) => !placed.has(post.slug));

console.log(`文章 ${posts.length} 篇，學習路線 ${curriculum.units.reduce((n, u) => n + u.lessons.length, 0)} 課。`);
console.log(unplaced.length ? `還沒掛進學習路線：${unplaced.length} 篇` : '全部文章都已安排。');
unplaced.forEach((post) => console.log(`  ${post.publishDate}  ${post.slug}  ${post.title}`));
errors.forEach((message) => console.error(`錯誤：${message}`));
process.exitCode = errors.length ? 1 : 0;
