/**
 * 檢查每篇 K8s 文章與一般文章的瀏覽都會累計到 bob_post_stats。
 * 執行真正的 trackPostView 與 Firebase SDK 的 doc()／collection()；讀寫換成記憶體，不連線。
 *
 * 用法：node scripts/post-view-check.mjs
 */
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

const memoryFirestore = `
  export * from 'real-firestore';
  const { docs, log } = globalThis.__store;
  export const serverTimestamp = () => 'ts';
  export const increment = (n) => ({ inc: n });
  export const addDoc = async (col, data) => { log.push({ path: col.path, data }); };
  export const getDoc = async (ref) => ({ exists: () => docs.has(ref.path) });
  export const setDoc = async (ref, data) => { docs.set(ref.path, data); };
  export const updateDoc = async (ref, patch) => {
    const old = docs.get(ref.path);
    const next = Object.entries(patch).map(([k, v]) => [k, v?.inc ? old[k] + v.inc : v]);
    docs.set(ref.path, { ...old, ...Object.fromEntries(next) });
  };
`;

const bundle = await build({
  stdin: {
    contents: `
      export { trackPostView } from './src/lib/firebase-client';
      export { k8sLessons } from './src/data/k8sLessons';
    `,
    resolveDir: root,
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'browser',
  define: { 'import.meta.env.BASE_URL': '"/"' },
  plugins: [{
    name: 'memory-firestore',
    setup(b) {
      b.onResolve({ filter: /^firebase\/firestore$/ }, () => ({ path: 'memory', namespace: 'memory' }));
      b.onResolve({ filter: /^real-firestore$/ }, () =>
        b.resolve('@firebase/firestore', { resolveDir: root, kind: 'import-statement' }));
      b.onLoad({ filter: /.*/, namespace: 'memory' }, () => ({ contents: memoryFirestore, resolveDir: root }));
    },
  }],
});

const store = { docs: new Map(), log: [] };
const session = new Map();
globalThis.__store = store;
globalThis.window = globalThis;
globalThis.document = { referrer: '' };
globalThis.sessionStorage = {
  getItem: (k) => session.get(k) ?? null,
  setItem: (k, v) => { session.set(k, v); },
};

const code = Buffer.from(bundle.outputFiles[0].contents).toString('base64');
const { trackPostView, k8sLessons } = await import(`data:text/javascript;base64,${code}`);

const slugs = ['12-factor-agents-lessons', ...k8sLessons.map((l) => `k8s/${l.slug}`)];
const realError = console.error;
const errors = [];
console.error = (...args) => errors.push(args.map(String).join(' '));
for (const slug of slugs) {
  await trackPostView(slug, slug); // 第一次造訪：建立
  await trackPostView(slug, slug); // 同一 session：不重複計
  session.clear();
  await trackPostView(slug, slug); // 新 session：+1
}
console.error = realError;

const stats = [...store.docs.values()];
const failed = slugs.filter((slug) => {
  const rows = stats.filter((s) => s.slug === slug);
  const raw = store.log.filter((l) => l.path === 'bob_post_views' && l.data.slug === slug);
  return rows.length !== 1 || rows[0].totalViews !== 2 || raw.length !== 2;
});
const normalKept = store.docs.has(`bob_post_stats/${slugs[0]}`);

console.log(`檢查 ${slugs.length} 篇（K8s ${slugs.length - 1}、一般 1），沒累計到：${failed.length}`);
failed.slice(0, 5).forEach((s) => console.log(`  ✗ ${s}`));
if (errors[0]) console.log(`  第一個錯誤：${errors[0]}`);
if (!normalKept) console.log('  ✗ 一般文章的文件 ID 變了，會跟既有累計斷開');
const ok = slugs.length > 1 && failed.length === 0 && errors.length === 0 && normalKept;
console.log(ok ? 'PASS' : 'FAIL');
process.exit(ok ? 0 : 1);
