const path = require('path'), J = process.argv[3]; const r = m => require(require.resolve(m, {paths: [J]}));
const {JSDOM} = r('jsdom'); const dom = new JSDOM('<div id=r></div>'); const {mock} = require('node:test');
Object.assign(globalThis, {window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true});
mock.timers.enable({apis: ['setTimeout','setInterval','Date']});
const out = path.join(process.argv[2], '_b.cjs');
r('esbuild').buildSync({entryPoints: [path.join(process.argv[2], 'Countdown.jsx')], bundle: true, format: 'cjs', platform: 'node', jsx: 'automatic', external: ['react','react/jsx-runtime'], outfile: out, loader: {'.css': 'empty'}});
const Module = require('module'), orig = Module._resolveFilename;
Module._resolveFilename = function (q, parent, main, opts) { return /^react/.test(q) ? orig.call(this, q, parent, main, {paths: [J]}) : orig.call(this, q, parent, main, opts) };
const m = require(out), C = m.default || m.Countdown || m.CountdownTimer; const React = r('react'), {createRoot} = r('react-dom/client');
const el = document.getElementById('r'), root = createRoot(el), seen = [];
(async () => { await React.act(async () => root.render(React.createElement(C, {seconds: 3})));
 seen.push(el.textContent); for (let i = 0; i < 5; i++) { await React.act(async () => mock.timers.tick(1000)); seen.push(el.textContent) }
 await React.act(async () => root.unmount()); console.log(JSON.stringify(seen));
 process.exit(/3/.test(seen[0]) && /2/.test(seen[1]) && /1/.test(seen[2]) && seen[4] === seen[5] && !/-\d/.test(seen.join()) ? 0 : 1) })();
