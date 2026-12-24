import { build } from 'esbuild'; import { readdirSync, writeFileSync, mkdirSync } from 'node:fs'; import { gzipSync } from 'node:zlib'; import path from 'node:path';
mkdirSync('dist', { recursive: true }); const o = { bundle: true, minify: true, write: false, format: 'esm', jsx: 'transform', define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent' };
const R = [];
await Promise.all(readdirSync('src').map(async (f) => { const n = path.basename(f, '.jsx');
  try {
    // React 不計入；動態載入的 chunk 另列
    const r = await build({ ...o, entryPoints: ['src/' + f], external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/client'], splitting: true, outdir: 'x' });
    const main = r.outputFiles.filter((x) => path.basename(x.path) === n + '.js'); 
    const m2 = await build({ ...o, entryPoints: ['src/' + f], splitting: true, outdir: 'x', external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/client'], metafile: true });
    const ent = Object.entries(m2.metafile.outputs), seen = new Set(), walk = (k) => { if (seen.has(k)) return; seen.add(k); for (const i of m2.metafile.outputs[k].imports) if (i.kind === 'import-statement' && !i.external) walk(i.path); };
    walk(ent.find(([, v]) => v.entryPoint === 'src/' + f)[0]);
    const by = Object.fromEntries(m2.outputFiles.map((x) => [path.basename(x.path), x.contents]));
    const gz = (ks) => ks.reduce((s, k) => s + gzipSync(by[path.basename(k)]).length, 0);
    const all = ent.map(([k]) => k), init = [...seen];
    const p = await build({ ...o, entryPoints: ['src/' + f], splitting: true, outdir: 'dist/' + n, write: true, define: { 'process.env.NODE_ENV': '"development"' } });
    R.push({ n, initKB: +(gz(init) / 1024).toFixed(1), lazyChunks: all.length - init.length, allKB: +(gz(all) / 1024).toFixed(1) });
  } catch (e) { R.push({ n, err: e.message.slice(0, 200) }); } }));
R.sort((a, b) => (a.initKB ?? -1) - (b.initKB ?? -1)); writeFileSync('size.json', JSON.stringify(R)); for (const r of R) console.log(r.n, r.err ?? `${r.initKB}KB`, r.lazyChunks ? `lazy ${r.lazyChunks} all ${r.allKB}KB` : '');
