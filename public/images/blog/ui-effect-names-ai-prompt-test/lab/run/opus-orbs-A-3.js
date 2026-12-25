import{b as h}from"./c-57MNAJFG.js";import{a as s,b as r}from"./c-K5K75P3W.js";import{b}from"./c-427Z5ASM.js";var i=b(s(),1),l=b(h(),1);var o=b(s(),1);var U=b(r(),1),d=5e3,p=["\u7406\u89E3\u4F60\u7684\u9700\u6C42","\u6311\u9078\u9069\u5408\u9031\u672B\u7684\u5730\u9EDE","\u628A\u884C\u7A0B\u6392\u6210\u4E00\u689D\u9806\u8DEF\u7684\u7DDA"],y=["\u8C61\u5C71","\u5927\u5B89\u68EE\u6797\u516C\u5712","\u5713\u5C71","\u65B0\u5317\u6295"],u=[{day:"\u9031\u516D",stops:[{time:"\u4E0A\u5348",title:"\u8C61\u5C71\u6B65\u9053",text:"\u968E\u68AF\u4E0D\u9577\u4F46\u504F\u9661\uFF0C\u6162\u6162\u8D70\u7D04\u534A\u5C0F\u6642\u5230\u89C0\u666F\u8655\uFF0C\u80FD\u8FD1\u770B\u53F0\u5317 101\u3002"},{time:"\u4E0B\u5348",title:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",text:"\u53EA\u5728\u5047\u65E5\u64FA\u6524\u7684\u9AD8\u67B6\u6A4B\u4E0B\u5E02\u96C6\uFF0C\u901B\u5B8C\u8D70\u56DE\u5927\u5B89\u68EE\u6797\u516C\u5712\u6B47\u8173\u3002"}]},{day:"\u9031\u65E5",stops:[{time:"\u4E0A\u5348",title:"\u5317\u7F8E\u9928\u8207\u82B1\u535A\u516C\u5712",text:"\u5148\u770B\u5C55\uFF0C\u518D\u5230\u516C\u5712\u6563\u6B65\u3002\u5169\u8655\u6B65\u884C\u53EF\u9054\uFF0C\u4E0B\u96E8\u4E5F\u6709\u5BA4\u5167\u53EF\u5F85\u3002"},{time:"\u4E0B\u5348",title:"\u5317\u6295\u6EAB\u6CC9",text:"\u5728\u5317\u6295\u7AD9\u8F49\u652F\u7DDA\uFF0C\u770B\u904E\u6EAB\u6CC9\u535A\u7269\u9928\u548C\u5730\u71B1\u8C37\uFF0C\u7528\u6CE1\u6E6F\u6536\u5C3E\u3002"}]}],v=`
*, *::before, *::after { box-sizing: border-box; }
html, body, #root { min-height: 100%; }
body { margin: 0; background: #dfe4e6; }

.page {
  --ink: #14191c;
  --soft: #586269;
  --rule: #dde2e4;
  --paper: #fcfdfd;
  --line: #d3122e;
  --out: cubic-bezier(.2, .8, .2, 1);
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  color: var(--ink);
  background: linear-gradient(180deg, #ebeff0, #d6dcdf);
  font-family: "Noto Sans TC Variable", "PingFang TC", "Microsoft JhengHei", sans-serif;
  font-size: 15px;
  line-height: 1.75;
  -webkit-font-smoothing: antialiased;
}

.window {
  width: min(720px, 100%);
  max-height: calc(100dvh - 48px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--paper);
  border-radius: 24px;
  box-shadow:
    0 0 0 1px rgba(20, 35, 42, .05),
    0 2px 4px rgba(20, 35, 42, .04),
    0 28px 64px -20px rgba(20, 35, 42, .28);
}

.head {
  flex: none;
  padding: 22px 32px 0;
}
.head h1 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.thread {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 24px 32px 28px;
  scrollbar-width: thin;
  scrollbar-color: #c3cbce transparent;
}
.thread:focus-visible { outline: 2px solid var(--ink); outline-offset: -4px; }

.user {
  width: fit-content;
  max-width: 85%;
  margin: 0 0 0 auto;
  padding: 11px 18px;
  color: #fff;
  background: var(--ink);
  border-radius: 20px 20px 5px 20px;
}

.grow {
  display: grid;
  grid-template-rows: 1fr;
  animation: grow .65s var(--out) both;
}
.grow > div { min-height: 0; overflow: hidden; }
@keyframes grow {
  from { grid-template-rows: 0fr; opacity: 0; }
}

.status {
  margin: 0;
  padding-top: 28px;
  color: var(--soft);
  font-size: 14px;
}
.status span { display: inline-block; animation: rise .45s var(--out) both; }

.route { position: relative; padding: 20px 0 4px; }
.track, .fill, .train {
  position: absolute;
  left: 7px;
  width: 75%;
}
.track, .fill { top: 25px; height: 4px; border-radius: 2px; }
.track { background: var(--rule); }
.fill { background: var(--line); transform-origin: left; }
.train { top: 27px; height: 0; z-index: 2; }
.train::before {
  content: "";
  position: absolute;
  left: -13px;
  top: -6px;
  width: 26px;
  height: 12px;
  border-radius: 6px;
  background: var(--line);
  box-shadow: 0 0 0 3px var(--paper), 0 5px 12px rgba(211, 18, 46, .4);
}

.stations {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin: 0;
  padding: 0;
  list-style: none;
}
.stations li {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
}
.dot {
  position: relative;
  display: block;
  width: 14px;
  height: 14px;
  margin-bottom: 12px;
  border-radius: 50%;
  background: var(--paper);
  border: 3px solid #c3cbce;
}
.dot::after {
  content: "";
  position: absolute;
  inset: -3px;
  border-radius: 50%;
  border: 3px solid var(--line);
}

.thinking .fill { animation: fill ${d}ms both; }
.thinking .train { animation: ride ${d}ms both; }
.thinking .dot::after { animation: appear .3s var(--at) both; }
.thinking .name { animation: resolve .6s var(--at) var(--out) both; }
.done .train { opacity: 0; transition: opacity .4s; transform: translateX(100%); }

/* \u5217\u8ECA\u5728\u6BCF\u4E00\u7AD9\u77ED\u66AB\u505C\u7559 */
@keyframes fill {
  0%, 6% { transform: scaleX(0); animation-timing-function: cubic-bezier(.65, 0, .35, 1); }
  30%, 37% { transform: scaleX(.3333); animation-timing-function: cubic-bezier(.65, 0, .35, 1); }
  61%, 68% { transform: scaleX(.6667); animation-timing-function: cubic-bezier(.65, 0, .35, 1); }
  92%, 100% { transform: scaleX(1); }
}
@keyframes ride {
  0%, 6% { transform: translateX(0); animation-timing-function: cubic-bezier(.65, 0, .35, 1); }
  30%, 37% { transform: translateX(33.33%); animation-timing-function: cubic-bezier(.65, 0, .35, 1); }
  61%, 68% { transform: translateX(66.67%); animation-timing-function: cubic-bezier(.65, 0, .35, 1); }
  92%, 100% { transform: translateX(100%); }
}
@keyframes appear { from { opacity: 0; } }
@keyframes resolve { from { opacity: 0; transform: translateY(4px); } }
@keyframes rise { from { opacity: 0; transform: translateY(8px); } }

.answer h2 {
  margin: 0;
  padding-top: 28px;
  font-size: 25px;
  font-weight: 650;
  line-height: 1.4;
  letter-spacing: -.01em;
}
.answer p { margin: 0; }
.lead { padding-top: 6px; max-width: 36em; color: var(--soft); }
.days {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding-top: 24px;
}
.day { padding-right: 28px; }
.day h3 {
  margin: 0;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--ink);
  font-size: 15px;
  font-weight: 600;
}
.stop { padding: 14px 0 4px; }
.stop h4 {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  margin: 0 0 2px;
  font-size: 16px;
  font-weight: 600;
}
.stop h4 span {
  flex: none;
  font-size: 13px;
  font-weight: 400;
  color: var(--soft);
}
.stop p { font-size: 14px; color: var(--soft); }
.answer .note { padding-top: 20px; font-size: 14px; }
.reveal { animation: rise .7s var(--d, 0ms) var(--out) both; }

.foot {
  flex: none;
  display: flex;
  justify-content: flex-end;
  padding: 16px 32px 20px;
  border-top: 1px solid var(--rule);
}
.go {
  min-width: 128px;
  min-height: 46px;
  padding: 0 26px;
  border: 0;
  border-radius: 23px;
  color: #fff;
  background: var(--line);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background .25s, color .25s, transform .2s var(--out);
}
.go:hover { background: #b50d25; }
.go:active { transform: scale(.97); }
.go:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
.go[aria-disabled="true"] {
  color: var(--soft);
  background: #e9edee;
  cursor: default;
  transform: none;
}
.go.again { color: var(--ink); background: #e9edee; }
.go.again:hover { background: #dce2e4; }

@media (max-width: 600px) {
  .page { padding: 12px; }
  .window { max-height: calc(100dvh - 24px); border-radius: 20px; }
  .head { padding: 18px 20px 0; }
  .thread { padding: 20px 20px 24px; }
  .foot { padding: 14px 20px 16px; }
  .go { width: 100%; }
  .stations li { font-size: 12px; }
  .answer h2 { font-size: 22px; }
  .days { grid-template-columns: 1fr; gap: 24px; }
  .day { padding-right: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .grow, .reveal, .status span { animation: none; }
  .thinking .fill, .thinking .train { animation: none; }
  .thinking .fill { transform: scaleX(0); }
  .thinking .train { display: none; }
  .thinking .name { animation-name: appear; }
  .go { transition: none; }
}
`;function N({phase:a}){let e=[.03,.29,.6,.91];return(0,U.jsxs)("div",{className:`route ${a}`,children:[(0,U.jsx)("div",{className:"track","aria-hidden":"true"}),(0,U.jsx)("div",{className:"fill","aria-hidden":"true"}),(0,U.jsx)("div",{className:"train","aria-hidden":"true"}),(0,U.jsx)("ol",{className:"stations","aria-label":"\u6DE1\u6C34\u4FE1\u7FA9\u7DDA\u505C\u9760\u7AD9",children:y.map((c,f)=>(0,U.jsxs)("li",{style:{"--at":`${e[f]*d}ms`},children:[(0,U.jsx)("span",{className:"dot","aria-hidden":"true"}),(0,U.jsx)("div",{className:"name",children:c})]},c))})]})}function C(){return(0,U.jsx)("div",{className:"grow answer",children:(0,U.jsxs)("div",{children:[(0,U.jsx)("h2",{className:"reveal",children:"\u6CBF\u8457\u6DE1\u6C34\u4FE1\u7FA9\u7DDA\uFF0C\u73A9\u5169\u5929"}),(0,U.jsx)("p",{className:"lead reveal",style:{"--d":"90ms"},children:"\u56DB\u500B\u5730\u9EDE\u90FD\u5728\u7D05\u7DDA\u4E0A\uFF0C\u4E00\u5929\u5169\u7AD9\uFF0C\u4E0D\u7528\u8D95\u3002\u6709\u5C71\u666F\u3001\u5E02\u96C6\u3001\u5C55\u89BD\uFF0C\u6700\u5F8C\u6CE1\u500B\u6E6F\u3002"}),(0,U.jsx)("div",{className:"days",children:u.map(({day:a,stops:e},c)=>(0,U.jsxs)("section",{className:"day reveal",style:{"--d":`${200+c*130}ms`},children:[(0,U.jsx)("h3",{children:a}),e.map(f=>(0,U.jsxs)("div",{className:"stop",children:[(0,U.jsxs)("h4",{children:[f.title,(0,U.jsx)("span",{children:f.time})]}),(0,U.jsx)("p",{children:f.text})]},f.title))]},a))}),(0,U.jsx)("p",{className:"note reveal",style:{"--d":"480ms"},children:"\u53EA\u6709\u4E00\u5929\u7684\u8A71\uFF0C\u6211\u6703\u9078\u8C61\u5C71\u63A5\u82B1\u5E02\u3002\u958B\u653E\u6642\u9593\u548C\u5C55\u89BD\u6A94\u671F\uFF0C\u51FA\u767C\u524D\u8ACB\u518D\u78BA\u8A8D\u4E00\u6B21\u3002"})]})})}function t(){let[a,e]=(0,o.useState)("idle"),[c,f]=(0,o.useState)(0);(0,o.useEffect)(()=>{if(a!=="thinking")return;let g=[setTimeout(()=>f(1),d*.34),setTimeout(()=>f(2),d*.66),setTimeout(()=>e("done"),d)];return()=>g.forEach(clearTimeout)},[a]);let w=()=>{a!=="thinking"&&(f(0),e(a==="idle"?"thinking":"idle"))},n=a==="done"?"\u601D\u8003\u4E86 5 \u79D2":p[c],m={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D",done:"\u91CD\u65B0\u958B\u59CB"}[a];return(0,U.jsxs)("main",{className:"page",children:[(0,U.jsx)("style",{children:v}),(0,U.jsxs)("section",{className:"window","aria-label":"AI \u5C0D\u8A71",children:[(0,U.jsx)("header",{className:"head",children:(0,U.jsx)("h1",{children:"AI \u52A9\u7406"})}),(0,U.jsxs)("div",{className:"thread",role:"log","aria-live":"polite","aria-label":"\u5C0D\u8A71\u5167\u5BB9",tabIndex:0,children:[(0,U.jsx)("p",{className:"user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"}),a!=="idle"&&(0,U.jsxs)("article",{"aria-label":"AI \u7684\u56DE\u8986",children:[(0,U.jsx)("div",{className:"grow",children:(0,U.jsxs)("div",{children:[(0,U.jsx)("p",{className:"status",children:(0,U.jsx)("span",{children:n},n)}),(0,U.jsx)(N,{phase:a})]})}),a==="done"&&(0,U.jsx)(C,{})]})]}),(0,U.jsx)("footer",{className:"foot",children:(0,U.jsx)("button",{type:"button","data-testid":"go",className:`go${a==="done"?" again":""}`,"aria-disabled":a==="thinking",onClick:w,children:m})})]})]})}(0,l.createRoot)(document.getElementById("root")).render(i.default.createElement(t));
