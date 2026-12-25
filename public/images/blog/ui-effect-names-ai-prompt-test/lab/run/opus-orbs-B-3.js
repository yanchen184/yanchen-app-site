import{a as l}from"./c-7XDJBWLF.js";import{b as g}from"./c-57MNAJFG.js";import{a as p,b as c}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var h=o(p(),1),m=o(g(),1);var t=o(p(),1);var e=o(c(),1),u=5e3,f=[{when:"\u9031\u516D\u4E0A\u5348",title:"\u82B1\u535A\u8FB2\u6C11\u5E02\u96C6",place:"\u5713\u5C71\u7AD9\u65C1",note:"\u901B\u5C0F\u8FB2\u6524\u4F4D\uFF0C\u9806\u4FBF\u8CB7\u65E9\u5348\u9910\uFF0C\u53EF\u4EE5\u5728\u516C\u5712\u8349\u5730\u4E0A\u5403\u3002"},{when:"\u9031\u516D\u4E0B\u5348",title:"\u5927\u7A3B\u57D5\u6563\u6B65",place:"\u8FEA\u5316\u8857\u4E00\u5E36",note:"\u770B\u8001\u5C4B\u3001\u5E03\u884C\u548C\u9078\u7269\u5E97\uFF0C\u508D\u665A\u8D70\u5230\u78BC\u982D\u770B\u5915\u967D\u3002"},{when:"\u9031\u65E5",title:"\u677E\u5C71\u6587\u5275\u5712\u5340\u770B\u5C55",place:"\u570B\u7236\u7D00\u5FF5\u9928\u7AD9\u9644\u8FD1",note:"\u5BA4\u5167\u5C55\u89BD\u70BA\u4E3B\uFF0C\u4E0B\u96E8\u4E5F\u80FD\u53BB\u3002\u5929\u6C23\u597D\u53EF\u4EE5\u518D\u63A5\u8C61\u5C71\u6B65\u9053\u770B\u591C\u666F\u3002"}],x=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
  background: #e6eaec;
  color: #182126;
  font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  line-height: 1.65;
}

.chat {
  width: 100%;
  max-width: 520px;
  height: min(660px, calc(100vh - 48px));
  height: min(660px, calc(100dvh - 48px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 1px 2px rgb(24 45 55 / .08), 0 18px 48px rgb(24 45 55 / .12);
}

.chat-head {
  flex: none;
  padding: 16px 24px;
  border-bottom: 1px solid #e8ecee;
}
.chat-head h1 { margin: 0; font-size: 16px; font-weight: 600; }

.log {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 24px;
  outline: none;
}

.user {
  width: fit-content;
  max-width: 85%;
  margin: 0 0 0 auto;
  padding: 10px 16px;
  background: #e3eef0;
  border-radius: 18px 18px 5px 18px;
}

.go {
  display: block;
  min-height: 44px;
  margin: 16px 0 0 auto;
  padding: 0 28px;
  border: 0;
  border-radius: 22px;
  background: #14505c;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background-color .15s ease, transform .15s ease;
}
.go:hover { background: #0e3f49; }
.go:active { transform: scale(.97); }
.go:focus-visible { outline: 3px solid #72aab6; outline-offset: 3px; }

.reply { margin-top: 24px; }

.thinking {
  display: flex;
  align-items: center;
  gap: 14px;
  color: #53636b;
  animation: enter .3s ease-out both;
}
.thinking canvas { flex: none; }

.answer { animation: enter .4s ease-out both; }
.answer p { margin: 0; }

.picks { list-style: none; margin: 16px 0; padding: 0; }
.picks li { padding: 14px 0; border-top: 1px solid #e8ecee; }
.picks li:last-child { border-bottom: 1px solid #e8ecee; }
.picks h2 { margin: 0; font-size: 16px; font-weight: 600; }
.picks .meta { color: #53636b; font-size: 14px; }

@keyframes enter {
  from { opacity: 0; transform: translateY(6px); }
}

@media (max-width: 480px) {
  .page { padding: 0; }
  .chat { height: 100vh; height: 100dvh; border-radius: 0; box-shadow: none; }
  .chat-head { padding: 14px 18px; }
  .log { padding: 20px 18px; }
}

@media (prefers-reduced-motion: reduce) {
  .thinking, .answer { animation: none; }
  .go { transition: none; }
}
`;function b(){let[i,r]=(0,t.useState)(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);return(0,t.useEffect)(()=>{let n=window.matchMedia("(prefers-reduced-motion: reduce)"),s=()=>r(n.matches);return n.addEventListener("change",s),()=>n.removeEventListener("change",s)},[]),i}function d(){let[i,r]=(0,t.useState)("idle"),n=(0,t.useRef)(null),s=b();return(0,t.useEffect)(()=>{if(i!=="thinking")return;let a=setTimeout(()=>r("done"),u);return()=>clearTimeout(a)},[i]),(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:x}),(0,e.jsxs)("section",{className:"chat","aria-labelledby":"chat-title",children:[(0,e.jsx)("header",{className:"chat-head",children:(0,e.jsx)("h1",{id:"chat-title",children:"AI \u5C0D\u8A71"})}),(0,e.jsxs)("div",{className:"log",ref:n,tabIndex:-1,role:"region","aria-label":"\u5C0D\u8A71\u5167\u5BB9",children:[(0,e.jsx)("p",{className:"user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"}),i==="idle"&&(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go",onClick:()=>{r("thinking"),n.current?.focus()},children:"\u958B\u59CB"}),(0,e.jsxs)("div",{className:"reply","aria-live":"polite",children:[i==="thinking"&&(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(l,{state:"searching",size:64,theme:"light",paused:s,"aria-label":"AI \u601D\u8003\u4E2D"}),(0,e.jsx)("span",{children:"\u6B63\u5728\u60F3\u9031\u672B\u53EF\u4EE5\u53BB\u54EA\u2026"})]}),i==="done"&&(0,e.jsxs)("article",{className:"answer",children:[(0,e.jsx)("p",{children:"\u9019\u500B\u9031\u672B\u53EF\u4EE5\u9019\u6A23\u6392\uFF0C\u4E09\u500B\u5730\u65B9\u642D\u6377\u904B\u90FD\u65B9\u4FBF\uFF1A"}),(0,e.jsx)("ul",{className:"picks",children:f.map(a=>(0,e.jsxs)("li",{children:[(0,e.jsx)("h2",{children:a.title}),(0,e.jsxs)("div",{className:"meta",children:[a.when,"\uFF0C",a.place]}),(0,e.jsx)("p",{children:a.note})]},a.title))}),(0,e.jsx)("p",{children:"\u5E02\u96C6\u548C\u5C55\u89BD\u7684\u6A94\u671F\u6703\u8B8A\u52D5\uFF0C\u51FA\u767C\u524D\u8A18\u5F97\u770B\u4E00\u4E0B\u5B98\u7DB2\u516C\u544A\u3002"})]})]})]})]})]})}(0,m.createRoot)(document.getElementById("root")).render(h.default.createElement(d));
