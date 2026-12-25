import{a as l}from"./c-7XDJBWLF.js";import{b as x}from"./c-57MNAJFG.js";import{a as d,b as p}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var c=o(d(),1),h=o(x(),1);var a=o(d(),1);var e=o(p(),1),m=5e3,f=[{when:"\u9031\u516D\u4E0A\u5348",title:"\u8C61\u5C71\u6B65\u9053",text:"\u8D81\u4EBA\u5C11\u6642\u4E0A\u5C71\uFF0C\u7D04\u534A\u5C0F\u6642\u53EF\u5230\u89C0\u666F\u8655\uFF0C\u80FD\u8FD1\u770B\u53F0\u5317 101 \u8207\u4FE1\u7FA9\u5340\u3002"},{when:"\u9031\u516D\u4E0B\u5348",title:"\u5927\u7A3B\u57D5\u3001\u8FEA\u5316\u8857",text:"\u901B\u8001\u5C4B\u3001\u8336\u884C\u548C\u5E03\u5E02\uFF0C\u508D\u665A\u8D70\u5230\u5927\u7A3B\u57D5\u78BC\u982D\u770B\u5915\u967D\u3002"},{when:"\u9031\u65E5\u4E0A\u5348",title:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",text:"\u53EA\u5728\u5047\u65E5\u71DF\u696D\uFF0C\u65C1\u908A\u5C31\u662F\u7389\u5E02\uFF0C\u901B\u5B8C\u53EF\u4EE5\u6563\u6B65\u5230\u5927\u5B89\u68EE\u6797\u516C\u5712\u3002"},{when:"\u9031\u65E5\u4E0B\u5348",title:"\u677E\u5C71\u6587\u5275\u5712\u5340",text:"\u5E38\u6709\u8A2D\u8A08\u5C55\u8207\u5FEB\u9583\u6D3B\u52D5\uFF0C\u4E0B\u96E8\u5929\u4E5F\u9069\u5408\u3002"}],u=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #e3e9e7;
  color: #17211f;
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  font-size: 16px;
  line-height: 1.65;
}

.chat {
  width: 100%;
  max-width: 560px;
  height: min(720px, calc(100vh - 48px));
  height: min(720px, calc(100dvh - 48px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fbfcfc;
  border-radius: 20px;
  box-shadow: 0 1px 2px rgba(23, 45, 40, .08), 0 20px 50px -20px rgba(23, 45, 40, .28);
}

.chat__head {
  padding: 16px 24px;
  border-bottom: 1px solid #e3e9e7;
}
.chat__head h1 { margin: 0; font-size: 16px; font-weight: 600; }

.chat__log {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 24px;
}
.chat__log:focus-visible { outline: 2px solid #14594d; outline-offset: -4px; border-radius: 8px; }

.user {
  width: fit-content;
  max-width: 85%;
  margin: 0 0 24px auto;
  padding: 10px 16px;
  background: #d5e8e2;
  border-radius: 18px 18px 4px 18px;
}

.thinking {
  display: flex;
  align-items: center;
  gap: 14px;
  color: #52615d;
  animation: appear .25s ease-out both;
}
.thinking canvas { flex: none; }

.answer { animation: appear .4s ease-out both; }
.answer p { margin: 0; }
.answer ul { list-style: none; margin: 18px 0; padding: 0; }
.answer li {
  display: grid;
  grid-template-columns: 76px 1fr;
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid #e3e9e7;
}
.answer li:last-child { border-bottom: 1px solid #e3e9e7; }
.answer .when { color: #52615d; font-size: 14px; line-height: 26px; }
.answer strong { font-weight: 600; }

.chat__foot { padding: 16px 24px 24px; }

.go {
  width: 100%;
  min-height: 48px;
  border: 0;
  border-radius: 12px;
  background: #14594d;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background-color .15s, color .15s, transform .15s;
}
.go:hover { background: #0e473d; }
.go:active { transform: scale(.985); }
.go:focus-visible { outline: 2px solid #14594d; outline-offset: 3px; }
.go[aria-disabled="true"] {
  background: #e3e9e7;
  color: #52615d;
  cursor: default;
  transform: none;
}

@keyframes appear {
  from { opacity: 0; transform: translateY(6px); }
}

@media (max-width: 480px) {
  .page { padding: 12px; }
  .chat {
    height: calc(100vh - 24px);
    height: calc(100dvh - 24px);
  }
  .chat__head { padding: 14px 18px; }
  .chat__log { padding: 18px; }
  .chat__foot { padding: 12px 18px 18px; }
}

@media (prefers-reduced-motion: reduce) {
  .thinking, .answer { animation: none; }
  .go { transition: none; }
}
`,b={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D",done:"\u91CD\u65B0\u958B\u59CB"};function r(){let[t,s]=(0,a.useState)("idle"),n=(0,a.useRef)(null);(0,a.useEffect)(()=>{if(t!=="thinking")return;let i=setTimeout(()=>s("done"),m);return()=>clearTimeout(i)},[t]);let g=()=>{t!=="thinking"&&(n.current&&(n.current.scrollTop=0),s("thinking"))};return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:u}),(0,e.jsxs)("section",{className:"chat","aria-labelledby":"chat-title",children:[(0,e.jsx)("header",{className:"chat__head",children:(0,e.jsx)("h1",{id:"chat-title",children:"AI \u52A9\u7406"})}),(0,e.jsxs)("div",{className:"chat__log",ref:n,role:"log","aria-label":"\u5C0D\u8A71\u5167\u5BB9",tabIndex:0,children:[(0,e.jsx)("div",{className:"user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"}),t==="thinking"&&(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(l,{state:"searching",size:64,theme:"light","aria-hidden":"true"}),(0,e.jsx)("span",{children:"\u6B63\u5728\u627E\u9069\u5408\u9031\u672B\u7684\u6D3B\u52D5\u2026"})]}),t==="done"&&(0,e.jsxs)("article",{className:"answer",children:[(0,e.jsx)("p",{children:"\u9019\u500B\u9031\u672B\u53EF\u4EE5\u9019\u6A23\u5B89\u6392\uFF0C\u6236\u5916\u548C\u5BA4\u5167\u5404\u534A\uFF1A"}),(0,e.jsx)("ul",{children:f.map(i=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"when",children:i.when}),(0,e.jsxs)("div",{children:[(0,e.jsx)("strong",{children:i.title}),(0,e.jsx)("p",{children:i.text})]})]},i.title))}),(0,e.jsx)("p",{children:"\u5C55\u89BD\u6A94\u671F\u548C\u71DF\u696D\u6642\u9593\u6703\u8B8A\u52D5\uFF0C\u51FA\u767C\u524D\u8ACB\u5148\u770B\u5B98\u7DB2\u3002\u60F3\u5E36\u5C0F\u5B69\uFF0C\u6216\u53EA\u6709\u4E00\u5929\u7684\u8A71\uFF0C\u6211\u53EF\u4EE5\u518D\u8ABF\u6574\u3002"})]})]}),(0,e.jsx)("footer",{className:"chat__foot",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go",onClick:g,"aria-disabled":t==="thinking",children:b[t]})})]})]})}(0,h.createRoot)(document.getElementById("root")).render(c.default.createElement(r));
