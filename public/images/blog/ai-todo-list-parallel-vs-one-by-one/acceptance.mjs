import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const root = process.argv[2]; const res = {};
const eq = assert.deepEqual, T = (f, E) => assert.throws(f, E);
async function suite(file, cases) {
  res[file] = { pass: 0, fail: [] }; let m;
  try { m = await import(pathToFileURL(`${root}/src/${file}.js`)); } catch (e) { res[file].fail = ['LOAD ' + e.message]; return; }
  for (const [n, f] of Object.entries(cases(m))) try { f(); res[file].pass++; } catch (e) { res[file].fail.push(n + ': ' + String(e.message).replace(/\s+/g, ' ').slice(0, 160)); }
}
await suite('csv', ({ parseCsv: p, stringifyCsv: s }) => ({
  basic: () => eq(p('a,b\n1,2'), [['a', 'b'], ['1', '2']]),
  quoted: () => eq(p('"a,1","b\n2","c""d"'), [['a,1', 'b\n2', 'c"d']]),
  crlf: () => eq(p('a\r\nb\r\n'), [['a'], ['b']]),
  empty: () => eq(p(''), []),
  blank: () => eq(p('a\n\nb'), [['a'], [''], ['b']]),
  bom: () => eq(p('\ufeff"a",b'), [['a', 'b']]),
  trailing: () => eq(p('a,\n'), [['a', '']]),
  open: () => T(() => p('a,"b'), SyntaxError),
  delim: () => eq(p('a;"b;c";d,e', { delimiter: ';' }), [['a', 'b;c', 'd,e']]),
  out: () => eq(s([['a', 'b,c', 'd"e'], [null, undefined, 0], ['x\ry', ' z ', false]]), 'a,"b,c","d""e"\n,,0\n"x\ry", z ,false'),
  outDelim: () => eq(s([['a;b', 'c,d']], { delimiter: ';' }), '"a;b";c,d'),
  round: () => { const r = [['a\r\nb', '"', ''], ['', ',', ' ']]; eq(p(s(r)), r); },
}));
await suite('cron', ({ nextRun }) => { const n = (e, f) => nextRun(e, new Date(f))?.toISOString().slice(0, 19) ?? null, R = (e) => () => T(() => nextRun(e, new Date()), RangeError); return {
  strict: () => eq(n('0 9 * * *', '2026-01-01T09:00:00Z'), '2026-01-02T09:00:00'),
  seconds: () => eq(n('* * * * *', '2026-01-01T09:00:30.5Z'), '2026-01-01T09:01:00'),
  step: () => eq(n('*/15 * * * *', '2026-12-31T23:50:00Z'), '2027-01-01T00:00:00'),
  rangeStep: () => eq(n('0 8-18/4 * * *', '2026-01-01T12:00:00Z'), '2026-01-01T16:00:00'),
  list: () => eq(n('5,50 3 * * *', '2026-01-01T03:05:00Z'), '2026-01-01T03:50:00'),
  sunday7: () => eq(n('0 0 * * 7', '2026-01-01T00:00:00Z'), '2026-01-04T00:00:00'),
  range57: () => eq(n('0 0 * * 6-7', '2026-01-03T00:00:00Z'), '2026-01-04T00:00:00'),
  either: () => eq(n('0 0 13 * 5', '2026-01-09T00:00:00Z'), '2026-01-13T00:00:00'),
  onlyDom: () => eq(n('0 0 13 * *', '2026-01-09T00:00:00Z'), '2026-01-13T00:00:00'),
  leap: () => eq(n('0 0 29 2 *', '2026-01-01T00:00:00Z'), '2028-02-29T00:00:00'),
  never: () => eq(n('0 0 30 2 *', '2026-01-01T00:00:00Z'), null),
  bad1: R('* * * *'), bad2: R('60 * * * *'), bad3: R('5-1 * * * *'), bad4: R('*/0 * * * *'), bad5: R('a * * * *'), bad6: R('* * 0 * *'), bad7: R('1, * * * *'), bad8: R('* * * * 8'),
}; });
await suite('semver', ({ compare: c, satisfies: s }) => { const y = (v, r) => () => eq(s(v, r), true), n = (v, r) => () => eq(s(v, r), false); return {
  order: () => { const l = ['1.0.0-1', '1.0.0-alpha', '1.0.0-alpha.1', '1.0.0-alpha.beta', '1.0.0-beta.2', '1.0.0-beta.11', '1.0.0', '1.0.10', '1.1.0']; for (let i = 0; i < l.length; i++) for (let j = 0; j < l.length; j++) eq(c(l[i], l[j]), Math.sign(i - j)); },
  build: () => eq(c('1.0.0+a', '1.0.0+b'), 0),
  caret1: y('1.9.9', '^1.2.3'), caret2: n('2.0.0', '^1.2.3'), caret0: n('0.3.0', '^0.2.3'), caret00: n('0.0.4', '^0.0.3'), caret00y: y('0.0.3', '^0.0.3'),
  tilde: n('1.3.0', '~1.2.3'), tildey: y('1.2.9', '~1.2.3'), x1: y('1.9.0', '1.x'), x2: n('1.3.0', '1.2.x'), star: y('0.0.1', '*'),
  and: n('2.0.0', '>=1.0.0 <2.0.0'), or: y('3.1.0', '^1.0.0 || ^3.0.0'), exact: y('1.2.3', '1.2.3'), exactEq: y('1.2.3+b', '=1.2.3'),
  pre1: n('1.2.3-beta', '>=1.0.0'), pre2: y('1.2.3-beta', '>=1.2.3-alpha'), pre3: n('1.2.4-beta', '>=1.2.3-alpha'), pre4: n('2.0.0-beta', '^1.2.3'), pre5: n('1.0.0-a', '*'), preOr: n('1.2.3-beta', '>=1.0.0 || =1.2.3-alpha'),
  bad1: () => T(() => c('1.2', '1.0.0'), TypeError), bad2: () => T(() => s('01.2.3', '*'), TypeError), bad3: () => T(() => c('1.2.3-', '1.0.0'), TypeError),
}; });
await suite('template', ({ render: r }) => ({
  escape: () => eq(r('{{a}}', { a: `&<>"'` }), '&amp;&lt;&gt;&quot;&#39;'),
  raw: () => eq(r('{{{ a }}}', { a: '<b>' }), '<b>'),
  path: () => eq(r('{{ u.n.x }}|{{u.z.q}}', { u: { n: { x: 1 } } }), '1|'),
  falsy: () => eq(r('{{a}}{{b}}{{c}}{{d}}', { a: 0, b: false, c: null }), '0false'),
  ifelse: () => eq(r('{{#if a}}Y{{else}}N{{/if}}{{#if b}}Y{{/if}}', { a: [], b: {} }), 'NY'),
  each: () => eq(r('{{#each l}}{{@index}}={{this}};{{/each}}', { l: ['a', '<'] }), '0=a;1=&lt;;'),
  outer: () => eq(r('{{#each l}}{{n}}{{t}} {{/each}}', { t: '!', l: [{ n: 1 }, { n: 2, t: '?' }] }), '1! 2? '),
  nest: () => eq(r('{{#each l}}{{#if ok}}{{#each s}}{{this}}{{@index}}{{/each}}{{else}}-{{/if}}{{@index}}{{/each}}', { l: [{ ok: 1, s: ['a', 'b'] }, { ok: 0 }] }), 'a0b10-1'),
  noReexpand: () => eq(r('{{a}}{{{a}}}', { a: '{{b}}', b: 'X' }), '{{b}}{{b}}'),
  dollar: () => eq(r('{{a}}', { a: "$1$$" }), '$1$$'),
  proto: () => eq(r('{{constructor}}{{a.constructor}}{{__proto__}}', { a: {} }), ''),
  eachMissing: () => eq(r('[{{#each q}}x{{/each}}]', {}), '[]'),
  bad1: () => T(() => r('{{#if a}}', {}), SyntaxError), bad2: () => T(() => r('{{#if a}}{{/each}}', {}), SyntaxError), bad3: () => T(() => r('{{/if}}', {}), SyntaxError), bad4: () => T(() => r('{{else}}', {}), SyntaxError), bad5: () => T(() => r('{{#each a}}{{else}}{{/each}}', { a: [] }), SyntaxError), bad6: () => T(() => r('{{#if a}}{{else}}{{else}}{{/if}}', {}), SyntaxError),
}));
await suite('diff', ({ diffLines: d, unified: u }) => { const k = (a, b) => d(a, b).map((x) => ({ same: ' ', del: '-', add: '+' })[x.type] + x.text).join('|'), L = (n, f = (x) => x) => Array.from({ length: n }, (_, i) => f(i + 1)).join('\n'); return {
  change: () => eq(k('a\nb\nc', 'a\nx\nc'), ' a|-b|+x| c'),
  group: () => eq(k('a\nb\nc\nd', 'a\nx\ny\nd'), ' a|-b|-c|+x|+y| d'),
  lcs: () => eq(d('a\nb\nc\na\nb\nb\na', 'c\nb\na\nb\na\nc').filter((x) => x.type === 'same').length, 4),
  rebuild: () => { const a = 'x\na\nb\nq\nc', b = 'a\nz\nb\nc\nc', o = d(a, b); eq(o.filter((x) => x.type !== 'add').map((x) => x.text).join('\n'), a); eq(o.filter((x) => x.type !== 'del').map((x) => x.text).join('\n'), b); },
  empty: () => { eq(d('', ''), []); eq(k('', 'a'), '+a'); },
  trailing: () => eq(k('a\n', 'a'), ' a|-'),
  same: () => eq(u('a\nb', 'a\nb'), ''),
  one: () => eq(u('a', 'b'), '@@ -1,1 +1,1 @@\n-a\n+b'),
  fromEmpty: () => eq(u('', 'a\nb'), '@@ -0,0 +1,2 @@\n+a\n+b'),
  context: () => eq(u(L(9), L(9, (x) => (x === 5 ? 'X' : x))), '@@ -2,7 +2,7 @@\n 2\n 3\n 4\n-5\n+X\n 6\n 7\n 8'),
  insert0: () => eq(u('a\nb\nc', 'a\nb\nN\nc', { context: 0 }), '@@ -2,0 +3,1 @@\n+N'),
  delete0: () => eq(u('a\nb\nc', 'a\nc', { context: 0 }), '@@ -2,1 +1,0 @@\n-b'),
  merge: () => eq(u(L(12), L(12, (x) => (x === 3 || x === 10 ? 'X' : x))).match(/@@ /g).length, 1),
  split: () => eq(u(L(12), L(12, (x) => (x === 3 || x === 11 ? 'X' : x))).split('\n').filter((x) => x.startsWith('@@')), ['@@ -1,6 +1,6 @@', '@@ -8,5 +8,5 @@']),
}; });
await suite('query', ({ compile }) => { const q = (t, o, e) => () => eq(compile(t)(o), e), bad = (t, p) => () => T(() => compile(t), (e) => e instanceof SyntaxError && e.message.includes('position ' + p) && !new RegExp('position ' + p + '\\d').test(e.message)); return {
  prec: q('a = 1 or b = 1 and c = 1', { a: 1 }, true), prec2: q('not a = 1 and b = 2', { a: 2, b: 2 }, true), paren: q('(a = 1 or b = 1) AND c = 1', { a: 1 }, false), notnot: q('NOT not a', { a: 1 }, true),
  num: q('a >= -1.5', { a: -1.5 }, true), type: q('a = 1', { a: '1' }, false), typeNe: q('a != 1', { a: '1' }, true), cmpType: q('a > 1', { a: '5' }, false), cmpStr: q('a < "b"', { a: 'a' }, true), cmpNull: q('a < 1', {}, false),
  contains: q('a ~ "LLo"', { a: 'Hello' }, true), containsMissing: q('a ~ "x"', {}, false), esc: q('a = "x\\"y\\\\"', { a: 'x"y\\' }, true), path: q('u.age > 3', { u: { age: 4 } }, true), pathMissing: q('u.x.y = null', {}, true), bool: q('a = true', { a: 1 }, false),
  truthy: q('a and b', { a: 1, b: '' }, false), returnsBool: q('a', { a: 'x' }, true), proto: q('constructor', {}, false), proto2: q('a.toString = null', { a: {} }, true), keywordish: q('android = 1', { android: 1 }, true), nospace: q('a>=2', { a: 2 }, true),
  e1: bad('a = ', 4), e2: bad('a = 1 b', 6), e3: bad('', 0), e4: bad('(a = 1', 6), e5: bad('a ? 1', 2), e6: bad('a = 1)', 5),
  noEval: () => assert.doesNotMatch(readFileSync(root + '/src/query.js', 'utf8').replace(/\/\/.*|\/\*[\s\S]*?\*\//g, ''), /\beval\s*\(|new Function/),
}; });
let items = 0, p = 0, all = 0;
for (const [f, r] of Object.entries(res)) { const ok = !r.fail.length; items += ok; p += r.pass; all += r.pass + r.fail.length; console.log(ok ? 'PASS' : 'FAIL', f, `${r.pass}/${r.pass + r.fail.length}`, r.fail.join(' || ')); }
console.log(`ITEMS ${items}/6 CHECKS ${p}/${all}`);
