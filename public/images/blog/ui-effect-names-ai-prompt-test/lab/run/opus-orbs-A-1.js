import{b as T}from"./c-57MNAJFG.js";import{a as b,b as v}from"./c-K5K75P3W.js";import{b as l}from"./c-427Z5ASM.js";var k=l(b(),1),w=l(T(),1);var a=l(b(),1),e=l(v(),1),h=5e3,y=[{at:0,text:"\u6B63\u5728\u7406\u89E3\u4F60\u7684\u9700\u6C42"},{at:2240,text:"\u6311\u9078\u9069\u5408\u9031\u672B\u7684\u5730\u9EDE"},{at:4210,text:"\u5B89\u6392\u9806\u8DEF\u7684\u884C\u7A0B"}],m="M6 34 H70 L94 10 H170 L194 34 H290",H=[{x:38,y:34,delay:530},{x:132,y:10,delay:2240},{x:242,y:34,delay:4210}],s={red:"#d3203f",blue:"#0b6fb8",green:"#0a8558"},A=[{day:"\u9031\u516D",theme:"\u5728\u57CE\u88E1\u6162\u6162\u901B",stops:[{time:"\u4E0A\u5348",name:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",note:"\u9AD8\u67B6\u6A4B\u4E0B\u7684\u82B1\u8349\u8207\u76C6\u683D\u6524\u4F4D\uFF0C\u65E9\u9EDE\u5230\u6BD4\u8F03\u597D\u901B\u3002",station:"\u5927\u5B89\u68EE\u6797\u516C\u5712\u7AD9",line:s.red},{time:"\u4E0B\u5348",name:"\u677E\u5C71\u6587\u5275\u5712\u5340",note:"\u8001\u83F8\u5EE0\u6539\u5EFA\u7684\u5712\u5340\uFF0C\u770B\u5C55\u3001\u901B\u8A2D\u8A08\u5C0F\u5E97\u90FD\u5408\u9069\u3002",station:"\u570B\u7236\u7D00\u5FF5\u9928\u7AD9",line:s.blue},{time:"\u665A\u4E0A",name:"\u9952\u6CB3\u8857\u591C\u5E02",note:"\u4E00\u689D\u76F4\u8857\u8D70\u5230\u5E95\uFF0C\u80E1\u6912\u9905\u503C\u5F97\u6392\u968A\u3002",station:"\u677E\u5C71\u7AD9",line:s.green}]},{day:"\u9031\u65E5",theme:"\u770B\u5C55\uFF0C\u518D\u4E0A\u5C71",stops:[{time:"\u4E0A\u5348",name:"\u82B1\u535A\u8FB2\u6C11\u5E02\u96C6",note:"\u76F4\u63A5\u8DDF\u5C0F\u8FB2\u8CB7\u852C\u679C\uFF0C\u9806\u4FBF\u5728\u516C\u5712\u5403\u65E9\u5348\u9910\u3002",station:"\u5713\u5C71\u7AD9",line:s.red},{time:"\u4E0B\u5348",name:"\u81FA\u5317\u5E02\u7ACB\u7F8E\u8853\u9928",note:"\u5F9E\u5E02\u96C6\u6563\u6B65\u5C31\u5230\uFF0C\u7559\u5169\u5C0F\u6642\u6162\u6162\u770B\u3002",station:"\u5713\u5C71\u7AD9",line:s.red},{time:"\u508D\u665A",name:"\u8C61\u5C71\u6B65\u9053",note:"\u968E\u68AF\u7A0D\u9661\u4F46\u8DEF\u7A0B\u4E0D\u9577\uFF0C\u65E5\u843D\u524D\u4E0A\u53BB\u7B49\u591C\u666F\u3002",station:"\u8C61\u5C71\u7AD9",line:s.red}]}],E=`
*, *::before, *::after { box-sizing: border-box; }
html, body, #root { margin: 0; min-height: 100%; }
body { background: #dfe5e2; }

.stage {
  --ink: #15201c;
  --soft: #56645e;
  --line: #d5ddd9;
  --accent: #174f3d;
  --surface: #fbfcfc;
  --out: cubic-bezier(.22, 1, .36, 1);
  color-scheme: light;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 16px;
  color: var(--ink);
  background: linear-gradient(170deg, #edf1ef 0%, #dce3e0 55%, #c9d4cf 100%);
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  font-size: 16px;
  line-height: 1.7;
  -webkit-font-smoothing: antialiased;
}

.window {
  width: 100%;
  max-width: 720px;
  max-height: calc(100dvh - 32px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--surface);
  border-radius: 24px;
  box-shadow:
    0 0 0 1px rgba(21, 45, 36, .06),
    0 2px 4px rgba(21, 45, 36, .04),
    0 18px 40px -12px rgba(21, 45, 36, .16),
    0 48px 96px -32px rgba(21, 45, 36, .24);
}

.bar {
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px 28px 4px;
}
.bar h1 { margin: 0; font-size: 15px; font-weight: 600; }
.bar svg { display: block; color: var(--accent); }

.scroller {
  flex: 0 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: none;
  transition: height .75s var(--out);
}
.scroller::-webkit-scrollbar { display: none; }
.scroller.more {
  -webkit-mask-image: linear-gradient(#000 calc(100% - 56px), transparent);
  mask-image: linear-gradient(#000 calc(100% - 56px), transparent);
}
.scroller:focus-visible { outline: 2px solid var(--accent); outline-offset: -4px; border-radius: 12px; }

.thread { padding: 20px 28px 24px; }

.user {
  width: fit-content;
  max-width: 85%;
  margin: 0 0 0 auto;
  padding: 11px 18px;
  border-radius: 20px 20px 6px 20px;
  background: #e3ebe7;
}

.reply { position: relative; margin-top: 28px; }

.thinking { animation: rise .6s var(--out) both; }
.thinking.leaving {
  position: absolute;
  inset: 0 0 auto;
  pointer-events: none;
  animation: leave .3s ease-in both;
}
.route { display: block; width: min(296px, 100%); height: auto; overflow: visible; }
.route path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.route .track { stroke: var(--line); stroke-width: 3; }
.route .drawn {
  stroke: var(--accent);
  stroke-width: 3;
  stroke-dasharray: 1 2;
  stroke-dashoffset: 1;
  animation: draw ${h}ms linear forwards;
}
.route .halo, .route .bead {
  stroke: var(--accent);
  stroke-dasharray: .001 2;
  stroke-dashoffset: 0;
}
.route .bead { stroke-width: 9; animation: travel ${h}ms linear forwards; }
.route .halo {
  stroke-width: 12;
  opacity: .16;
  animation:
    travel ${h}ms linear forwards,
    breathe 1.25s ease-in-out infinite alternate;
}
.route circle {
  fill: var(--surface);
  stroke: var(--line);
  stroke-width: 3;
  transform-box: fill-box;
  transform-origin: center;
  animation: arrive .6s var(--out) forwards;
}
.step { margin: 12px 0 0; min-height: 27px; color: var(--soft); }
.step span { display: inline-block; animation: rise .5s var(--out) both; }

.in { animation: rise .8s var(--out) both; animation-delay: var(--d, 0ms); }
.thought { margin: 0 0 8px; font-size: 14px; color: var(--soft); }
.lead {
  margin: 0;
  max-width: 28em;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.55;
  text-wrap: pretty;
}

.days { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-top: 28px; }
.day h2 { margin: 0 0 16px; font-size: 16px; font-weight: 600; }
.day h2 span { margin-left: 10px; font-weight: 400; color: var(--soft); }
.day ol { list-style: none; margin: 0; padding: 0; }

.stop { position: relative; padding: 0 0 22px 26px; }
.stop:last-child { padding-bottom: 0; }
.stop::before {
  content: "";
  position: absolute;
  left: 1px;
  top: 7px;
  width: 11px;
  height: 11px;
  border: 3px solid var(--accent);
  border-radius: 50%;
}
.stop:not(:last-child)::after {
  content: "";
  position: absolute;
  left: 5px;
  top: 21px;
  bottom: -4px;
  width: 3px;
  border-radius: 2px;
  background: var(--line);
  transform-origin: top;
  animation: grow .7s var(--out) both;
  animation-delay: calc(var(--d) + 180ms);
}
.stop h3 { margin: 0; font-size: 16px; font-weight: 600; line-height: 1.55; }
.stop p { margin: 2px 0 6px; font-size: 15px; line-height: 1.65; color: var(--soft); text-wrap: pretty; }
.meta { display: flex; flex-wrap: wrap; gap: 2px 14px; font-size: 13px; color: var(--soft); }
.station { display: inline-flex; align-items: center; gap: 6px; }
.station i { width: 8px; height: 8px; border-radius: 50%; background: var(--c); }

.tail { margin: 26px 0 0; font-size: 15px; color: var(--soft); text-wrap: pretty; }

.dock { flex: none; padding: 4px 28px 28px; }
.go {
  width: 100%;
  min-height: 52px;
  border: 0;
  border-radius: 16px;
  font: inherit;
  font-weight: 600;
  color: #f6faf8;
  background: var(--accent);
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .14), 0 10px 20px -10px rgba(23, 79, 61, .6);
  transition: background .3s, color .3s, box-shadow .3s, transform .35s var(--out);
}
.go:active { transform: scale(.985); }
.go:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.go[aria-disabled="true"] {
  color: var(--soft);
  background: #e8edeb;
  box-shadow: none;
  cursor: default;
  transform: none;
}
@media (hover: hover) {
  .go:not([aria-disabled="true"]):hover { background: #1e624c; }
}

.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@keyframes rise { from { opacity: 0; transform: translateY(10px); } }
@keyframes leave { to { opacity: 0; transform: translateY(-6px); } }
@keyframes draw { to { stroke-dashoffset: 0; } }
@keyframes travel { to { stroke-dashoffset: -.999; } }
@keyframes breathe { to { stroke-width: 24; } }
@keyframes grow { from { transform: scaleY(0); } }
@keyframes arrive {
  40% { transform: scale(1.45); }
  100% { stroke: var(--accent); transform: scale(1); }
}
@keyframes fade { from { opacity: 0; } }

@media (max-width: 600px) {
  .window { border-radius: 20px; }
  .bar { padding: 18px 20px 4px; }
  .thread { padding: 16px 20px 20px; }
  .dock { padding: 4px 20px 20px; }
  .days { grid-template-columns: 1fr; }
  .lead { font-size: 18px; }
}

@media (prefers-reduced-motion: reduce) {
  .scroller, .go { transition: none; }
  .go:active { transform: none; }
  .in, .thinking, .step span { animation-name: fade; }
  .thinking.leaving { display: none; }
  .route .bead, .route .halo { display: none; }
  .route circle { animation-duration: 1ms; }
  .stop:not(:last-child)::after { animation: none; }
}
`;function I({step:t,leaving:n}){return(0,e.jsxs)("div",{className:n?"thinking leaving":"thinking","aria-hidden":"true",children:[(0,e.jsxs)("svg",{className:"route",viewBox:"0 0 296 44",children:[(0,e.jsx)("path",{className:"track",d:m}),(0,e.jsx)("path",{className:"drawn",d:m,pathLength:"1"}),H.map(r=>(0,e.jsx)("circle",{cx:r.x,cy:r.y,r:"5",style:{animationDelay:`${r.delay}ms`}},r.x)),(0,e.jsx)("path",{className:"halo",d:m,pathLength:"1"}),(0,e.jsx)("path",{className:"bead",d:m,pathLength:"1"})]}),(0,e.jsx)("p",{className:"step",children:(0,e.jsx)("span",{children:y[t].text},t)})]})}function S(){return(0,e.jsxs)("article",{children:[(0,e.jsx)("p",{className:"thought in",style:{"--d":"160ms"},children:"\u601D\u8003\u4E86 5 \u79D2"}),(0,e.jsx)("p",{className:"lead in",style:{"--d":"220ms"},children:"\u9019\u500B\u9031\u672B\u53EF\u4EE5\u5206\u5169\u5929\u8D70\uFF1A\u9031\u516D\u901B\u5E02\u96C6\u548C\u6587\u5275\u5712\u5340\uFF0C\u9031\u65E5\u770B\u5C55\uFF0C\u518D\u4E0A\u8C61\u5C71\u770B\u591C\u666F\u3002"}),(0,e.jsx)("div",{className:"days",children:A.map((t,n)=>{let r=380+n*160;return(0,e.jsxs)("section",{className:"day",children:[(0,e.jsxs)("h2",{className:"in",style:{"--d":`${r}ms`},children:[t.day,(0,e.jsx)("span",{children:t.theme})]}),(0,e.jsx)("ol",{children:t.stops.map((i,f)=>(0,e.jsxs)("li",{className:"stop in",style:{"--d":`${r+110*(f+1)}ms`},children:[(0,e.jsx)("h3",{children:i.name}),(0,e.jsx)("p",{children:i.note}),(0,e.jsxs)("div",{className:"meta",children:[(0,e.jsx)("span",{children:i.time}),(0,e.jsxs)("span",{className:"station",style:{"--c":i.line},children:[(0,e.jsx)("i",{"aria-hidden":"true"}),i.station]})]})]},i.name))})]},t.day)})}),(0,e.jsx)("p",{className:"tail in",style:{"--d":"1050ms"},children:"\u5C55\u89BD\u6A94\u671F\u548C\u5E02\u96C6\u6642\u9593\u53EF\u80FD\u8ABF\u6574\uFF0C\u51FA\u9580\u524D\u8A18\u5F97\u5148\u67E5\u5B98\u65B9\u516C\u544A\u3002"})]})}var R={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D",done:"\u91CD\u65B0\u958B\u59CB"};function x(){let[t,n]=(0,a.useState)("idle"),[r,i]=(0,a.useState)(0),[f,N]=(0,a.useState)(),[z,L]=(0,a.useState)(!1),d=(0,a.useRef)(null),g=(0,a.useRef)(null);(0,a.useEffect)(()=>{if(t!=="thinking")return;let o=y.slice(1).map((p,c)=>setTimeout(()=>i(c+1),p.at));return o.push(setTimeout(()=>n("done"),h)),()=>o.forEach(clearTimeout)},[t]);let u=()=>{let o=d.current;o&&L(o.scrollHeight-o.scrollTop-o.clientHeight>12)};return(0,a.useLayoutEffect)(()=>{let o=()=>N(g.current?.offsetHeight);o();let p=new ResizeObserver(o),c=new ResizeObserver(u);return p.observe(g.current),c.observe(d.current),()=>{p.disconnect(),c.disconnect()}},[]),(0,e.jsxs)("main",{className:"stage",children:[(0,e.jsx)("style",{children:E}),(0,e.jsxs)("section",{className:"window","aria-labelledby":"chat-title",children:[(0,e.jsxs)("header",{className:"bar",children:[(0,e.jsxs)("svg",{width:"26",height:"16",viewBox:"0 0 26 16",fill:"none","aria-hidden":"true",children:[(0,e.jsx)("path",{d:"M2 13H8L16 4H19",stroke:"currentColor",strokeWidth:"3",strokeLinecap:"round",strokeLinejoin:"round"}),(0,e.jsx)("circle",{cx:"21",cy:"4",r:"2.6",stroke:"currentColor",strokeWidth:"2.4"})]}),(0,e.jsx)("h1",{id:"chat-title",children:"AI \u52A9\u7406"})]}),(0,e.jsx)("div",{ref:d,className:z?"scroller more":"scroller",style:{height:f},onScroll:u,tabIndex:t==="done"?0:void 0,role:"region","aria-label":"\u5C0D\u8A71\u5167\u5BB9",children:(0,e.jsxs)("div",{className:"thread",ref:g,children:[(0,e.jsx)("p",{className:"user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"}),t!=="idle"&&(0,e.jsxs)("div",{className:"reply",children:[(0,e.jsx)(I,{step:r,leaving:t==="done"}),t==="done"&&(0,e.jsx)(S,{})]})]})}),(0,e.jsx)("footer",{className:"dock",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":t==="thinking",onClick:()=>{t!=="thinking"&&(d.current?.scrollTo({top:0}),i(0),n("thinking"))},children:R[t]})}),(0,e.jsxs)("div",{className:"sr",role:"status",children:[t==="thinking"&&"AI \u6B63\u5728\u601D\u8003",t==="done"&&"AI \u5DF2\u56DE\u7B54\uFF0C\u5167\u5BB9\u5728\u5C0D\u8A71\u4E2D"]})]})]})}(0,w.createRoot)(document.getElementById("root")).render(k.default.createElement(x));
