import{a as d}from"./c-7XDJBWLF.js";import{b as x}from"./c-57MNAJFG.js";import{a as p,b as l}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var h=a(p(),1),c=a(x(),1);var n=a(p(),1);var e=a(l(),1),m=5e3,f=[{when:"\u9031\u516D\u4E0A\u5348",title:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",note:"\u770B\u82B1\u3001\u6311\u76C6\u5C0F\u690D\u7269\uFF0C\u65C1\u908A\u5C31\u662F\u5927\u5B89\u68EE\u6797\u516C\u5712\uFF0C\u901B\u5B8C\u53EF\u4EE5\u76F4\u63A5\u53BB\u6563\u6B65\u3002"},{when:"\u9031\u516D\u4E0B\u5348",title:"\u5927\u7A3B\u57D5\u8207\u8FEA\u5316\u8857",note:"\u8001\u5C4B\u3001\u8336\u884C\u548C\u5E03\u5E02\u90FD\u5728\u6B65\u884C\u7BC4\u570D\u5167\uFF0C\u508D\u665A\u5230\u78BC\u982D\u770B\u5915\u967D\u3002"},{when:"\u9031\u65E5",title:"\u677E\u5C71\u6587\u5275\u5712\u5340",note:"\u5C55\u89BD\u548C\u5E02\u96C6\u591A\u534A\u5728\u5BA4\u5167\uFF0C\u4E0B\u96E8\u4E5F\u80FD\u53BB\u3002"}],u=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #e4e9e7;
  color: #17211e;
  font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  font-size: 16px;
  line-height: 1.65;
}

.chat {
  width: 100%;
  max-width: 520px;
  height: min(700px, calc(100vh - 48px));
  height: min(700px, calc(100dvh - 48px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fbfcfc;
  border-radius: 20px;
  box-shadow: 0 1px 2px rgb(23 33 30 / .08), 0 20px 48px -20px rgb(23 33 30 / .28);
}

.chat h1 {
  margin: 0;
  padding: 18px 24px 14px;
  font-size: 16px;
  font-weight: 600;
}

.log {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 12px 24px 24px;
}

.user {
  width: fit-content;
  max-width: 85%;
  margin: 0 0 28px auto;
  padding: 10px 16px;
  border-radius: 18px 18px 5px 18px;
  background: #1d4a3e;
  color: #fff;
}

.thinking {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 64px;
  color: #51605b;
  animation: enter .3s ease-out both;
}
.thinking canvas { flex: none; }

.answer { animation: enter .4s cubic-bezier(.2, .7, .2, 1) both; }
.answer p { margin: 0; }
.answer ul { list-style: none; margin: 18px 0; padding: 0; }
.answer li {
  display: grid;
  grid-template-columns: 76px 1fr;
  gap: 12px;
  padding: 12px 0;
}
.answer li + li { border-top: 1px solid #e1e7e5; }
.when { color: #51605b; font-size: 14px; line-height: 26px; }
.answer h2 { margin: 0 0 2px; font-size: 16px; line-height: 26px; font-weight: 600; }
.answer li p { color: #3b4945; font-size: 15px; }

.actions { padding: 16px 24px 24px; }

.go {
  width: 100%;
  min-height: 48px;
  padding: 10px 20px;
  border: 0;
  border-radius: 12px;
  background: #1d4a3e;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background-color .15s, color .15s, transform .1s;
}
.go:hover { background: #163a31; }
.go:active { transform: scale(.985); }
.go:focus-visible { outline: 3px solid #69a895; outline-offset: 3px; }
.go[aria-disabled="true"] {
  background: #e1e7e5;
  color: #51605b;
  cursor: default;
  transform: none;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@keyframes enter {
  from { opacity: 0; transform: translateY(6px); }
}

@media (max-width: 560px) {
  .page { padding: 0; background: #fbfcfc; }
  .chat { height: 100vh; height: 100dvh; max-width: none; border-radius: 0; box-shadow: none; }
  .chat h1, .log, .actions { padding-left: 20px; padding-right: 20px; }
}

@media (prefers-reduced-motion: reduce) {
  .thinking, .answer { animation: none; }
  .go { transition: none; }
}
`,b={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D",done:"\u91CD\u65B0\u958B\u59CB"};function r(){let[i,s]=(0,n.useState)("idle"),o=(0,n.useRef)(null);(0,n.useEffect)(()=>{if(i!=="thinking")return;let t=setTimeout(()=>s("done"),m);return()=>clearTimeout(t)},[i]),(0,n.useEffect)(()=>{i==="thinking"&&o.current?.scrollTo({top:o.current.scrollHeight})},[i]);let g=()=>{i!=="thinking"&&s(i==="idle"?"thinking":"idle")};return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:u}),(0,e.jsxs)("section",{className:"chat","aria-labelledby":"chat-title",children:[(0,e.jsx)("h1",{id:"chat-title",children:"AI \u52A9\u7406"}),(0,e.jsxs)("div",{className:"log",ref:o,tabIndex:0,role:"region","aria-label":"\u5C0D\u8A71\u5167\u5BB9",children:[(0,e.jsxs)("p",{className:"user",children:[(0,e.jsx)("span",{className:"sr-only",children:"\u4F60\u8AAA\uFF1A"}),"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"]}),(0,e.jsxs)("div",{"aria-live":"polite",children:[i==="thinking"&&(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(d,{state:"searching",size:64,theme:"light","aria-hidden":"true"}),(0,e.jsx)("span",{children:"\u6B63\u5728\u601D\u8003\u2026"})]}),i==="done"&&(0,e.jsxs)("article",{className:"answer",children:[(0,e.jsx)("span",{className:"sr-only",children:"AI \u52A9\u7406\u8AAA\uFF1A"}),(0,e.jsx)("p",{children:"\u9019\u500B\u9031\u672B\u53EF\u4EE5\u9019\u6A23\u6392\uFF0C\u4E09\u500B\u5730\u65B9\u90FD\u80FD\u642D\u6377\u904B\u5230\uFF1A"}),(0,e.jsx)("ul",{children:f.map(t=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"when",children:t.when}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h2",{children:t.title}),(0,e.jsx)("p",{children:t.note})]})]},t.title))}),(0,e.jsx)("p",{children:"\u53EA\u6709\u4E00\u5929\u7684\u8A71\uFF0C\u6211\u6703\u9078\u5927\u7A3B\u57D5\u3002\u5C55\u89BD\u548C\u5E02\u96C6\u7684\u6A94\u671F\u5E38\u8B8A\u52D5\uFF0C\u51FA\u767C\u524D\u5148\u770B\u4E00\u4E0B\u5B98\u7DB2\u3002"})]})]})]}),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":i==="thinking",onClick:g,children:b[i]})})]})]})}(0,c.createRoot)(document.getElementById("root")).render(h.default.createElement(r));
