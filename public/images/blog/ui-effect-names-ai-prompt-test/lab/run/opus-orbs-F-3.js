import{a as c}from"./c-7XDJBWLF.js";import{b as m}from"./c-57MNAJFG.js";import{a as l,b as d}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var g=i(l(),1),h=i(m(),1);var n=i(l(),1);var e=i(d(),1),x=5e3,u=[{name:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",when:"\u9031\u516D\u3001\u9031\u65E5\u767D\u5929",note:"\u901B\u690D\u683D\u548C\u82B1\u6750\uFF0C\u8D70\u5E7E\u6B65\u5C31\u5230\u5927\u5B89\u68EE\u6797\u516C\u5712\u3002"},{name:"\u81FA\u5317\u5E02\u7ACB\u7F8E\u8853\u9928",when:"\u9031\u516D\u4E0B\u5348\u5230\u665A\u4E0A",note:"\u9031\u516D\u901A\u5E38\u5EF6\u9577\u958B\u653E\uFF0C\u770B\u5B8C\u5C55\u53EF\u4EE5\u63A5\u5713\u5C71\u4E00\u5E36\u7684\u665A\u9910\u3002"},{name:"\u83EF\u5C71 1914 \u6587\u5275\u5712\u5340",when:"\u9031\u672B\u5348\u5F8C",note:"\u5E38\u6709\u5C55\u89BD\u548C\u5E02\u96C6\uFF0C\u4E0B\u96E8\u5929\u4E5F\u9069\u5408\u3002"}],b=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 16px;
  background: #dfe6e4;
  color: #17211f;
  font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  font-size: 16px;
  line-height: 1.65;
}

.chat {
  width: 100%;
  max-width: 480px;
  height: min(660px, calc(100vh - 32px));
  height: min(660px, calc(100dvh - 32px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 1px 2px rgb(23 33 31 / .08), 0 18px 48px rgb(23 33 31 / .12);
}

.chat__head {
  padding: 16px 24px;
  border-bottom: 1px solid #e6ebe9;
}
.chat__head h1 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.chat__log {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 24px;
}

.user {
  align-self: flex-end;
  flex-shrink: 0;
  max-width: 85%;
  margin: 0;
  padding: 10px 16px;
  background: #e3eeea;
  border-radius: 18px 18px 4px 18px;
}

.thinking {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #51605c;
  animation: appear .25s ease-out;
}
.thinking canvas { flex-shrink: 0; }

.answer {
  flex-shrink: 0;
  width: 100%;
  animation: appear .35s ease-out;
}
.answer p { margin: 0; }
.answer ul {
  list-style: none;
  margin: 16px 0;
  padding: 0;
}
.answer li {
  padding: 12px 0;
  border-top: 1px solid #e6ebe9;
}
.answer li:last-child { border-bottom: 1px solid #e6ebe9; }
.pick__top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  column-gap: 12px;
}
.pick__top strong { font-weight: 600; }
.pick__top span { font-size: 14px; color: #51605c; }
.answer .pick__note { font-size: 15px; color: #35423f; }

.chat__foot {
  padding: 16px 24px 24px;
}
.go {
  width: 100%;
  min-height: 48px;
  padding: 0 20px;
  border: 0;
  border-radius: 12px;
  background: #14584a;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background-color .15s ease;
}
.go:hover { background: #0f463b; }
.go:active { background: #0b362d; }
.go:focus-visible { outline: 3px solid #5fa895; outline-offset: 3px; }
.go[aria-disabled="true"] {
  background: #e6ebe9;
  color: #51605c;
  cursor: default;
}

@keyframes appear {
  from { opacity: 0; transform: translateY(6px); }
}
@media (prefers-reduced-motion: reduce) {
  .thinking, .answer { animation: none; }
  .go { transition: none; }
}
`,k={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D\u2026",done:"\u91CD\u65B0\u958B\u59CB"};function s(){let[t,p]=(0,n.useState)("idle"),o=(0,n.useRef)(null),r=t==="thinking";(0,n.useEffect)(()=>{if(t!=="thinking")return;let a=setTimeout(()=>p("done"),x);return()=>clearTimeout(a)},[t]),(0,n.useEffect)(()=>{o.current?.scrollIntoView({block:"nearest"})},[t]);let f=()=>{r||p("thinking")};return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:b}),(0,e.jsxs)("section",{className:"chat","aria-labelledby":"chat-title",children:[(0,e.jsx)("header",{className:"chat__head",children:(0,e.jsx)("h1",{id:"chat-title",children:"AI \u5C0D\u8A71"})}),(0,e.jsxs)("div",{className:"chat__log",role:"log","aria-label":"\u5C0D\u8A71\u5167\u5BB9",children:[(0,e.jsx)("p",{className:"user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"}),r&&(0,e.jsxs)("div",{className:"thinking",ref:o,children:[(0,e.jsx)(c,{state:"searching",size:64,theme:"light","aria-hidden":"true"}),(0,e.jsx)("span",{children:"\u6B63\u5728\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5\u2026"})]}),t==="done"&&(0,e.jsxs)("div",{className:"answer",ref:o,children:[(0,e.jsx)("p",{children:"\u9019\u500B\u9031\u672B\u53EF\u4EE5\u5F9E\u9019\u4E09\u500B\u5730\u65B9\u6311\uFF0C\u90FD\u80FD\u642D\u6377\u904B\u524D\u5F80\uFF1A"}),(0,e.jsx)("ul",{children:u.map(a=>(0,e.jsxs)("li",{children:[(0,e.jsxs)("div",{className:"pick__top",children:[(0,e.jsx)("strong",{children:a.name}),(0,e.jsx)("span",{children:a.when})]}),(0,e.jsx)("p",{className:"pick__note",children:a.note})]},a.name))}),(0,e.jsx)("p",{children:"\u51FA\u767C\u524D\u8ACB\u5148\u5230\u5B98\u7DB2\u78BA\u8A8D\u7576\u9031\u7684\u6642\u9593\u548C\u5C55\u89BD\u3002\u60F3\u5E36\u5C0F\u5B69\uFF0C\u6216\u504F\u597D\u6236\u5916\u884C\u7A0B\u55CE\uFF1F\u544A\u8A34\u6211\uFF0C\u6211\u518D\u5E6B\u4F60\u7E2E\u5C0F\u7BC4\u570D\u3002"})]})]}),(0,e.jsx)("footer",{className:"chat__foot",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":r,onClick:f,children:k[t]})})]})]})}(0,h.createRoot)(document.getElementById("root")).render(g.default.createElement(s));
