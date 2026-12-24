const {mock} = require('node:test'); const path = require('path');
mock.timers.enable({apis: ['setTimeout']});
let d = require(path.join(process.argv[2], 'debounce.js')); d = d.debounce || d.default || d;
let calls = []; const o = {f: d(function (...a) { calls.push([this === o, ...a]) }, 100)};
o.f(1); mock.timers.tick(60); o.f(2, 3); mock.timers.tick(99);
const early = calls.length; mock.timers.tick(1);
const ok = early === 0 && JSON.stringify(calls) === '[[true,2,3]]'; mock.timers.tick(500);
console.log('calls', JSON.stringify(calls)); process.exit(ok && calls.length === 1 ? 0 : 1);
