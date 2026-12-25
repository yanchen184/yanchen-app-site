import{a as l}from"./c-7XDJBWLF.js";import{b as h}from"./c-57MNAJFG.js";import{a as p,b as d}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var c=i(p(),1),g=i(h(),1);var t=i(p(),1);var e=i(d(),1),u=5e3,b=[{name:"\u82B1\u535A\u8FB2\u6C11\u5E02\u96C6",area:"\u5713\u5C71\u7AD9",text:"\u8CB7\u7576\u5B63\u852C\u679C\u548C\u5C0F\u8FB2\u52A0\u5DE5\u54C1\uFF0C\u901B\u5B8C\u53EF\u4EE5\u5728\u516C\u5712\u91CE\u9910\u3002"},{name:"\u83EF\u5C71 1914 \u6587\u5275\u5712\u5340",area:"\u5FE0\u5B5D\u65B0\u751F\u7AD9",text:"\u5C55\u89BD\u548C\u5FEB\u9583\u5E97\u5E38\u66F4\u65B0\uFF0C\u4E0B\u96E8\u5929\u4E5F\u9069\u5408\u3002"},{name:"\u8C93\u7A7A\u7E9C\u8ECA\u8207\u8336\u5712\u6B65\u9053",area:"\u52D5\u7269\u5712\u7AD9",text:"\u4E0B\u5348\u4E0A\u5C71\u8D70\u4E00\u6BB5\u6B65\u9053\uFF0C\u508D\u665A\u559D\u8336\u770B\u591C\u666F\u3002"}],v=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 16px;
  background: #e3e9e6;
  color: #17231e;
  color-scheme: light;
  font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  font-size: 16px;
  line-height: 1.65;
}

.chat {
  width: 100%;
  max-width: 520px;
  height: min(660px, calc(100vh - 32px));
  height: min(660px, calc(100dvh - 32px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 1px 2px rgb(23 50 38 / 8%), 0 20px 48px -16px rgb(23 50 38 / 22%);
}

.chat-title {
  margin: 0;
  padding: 18px 24px 14px;
  font-size: 16px;
  font-weight: 600;
  border-bottom: 1px solid #e6ebe8;
}

.messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.messages:focus-visible { outline: 2px solid #1d6b4b; outline-offset: -3px; }

.user-message {
  align-self: flex-end;
  max-width: 85%;
  margin: 0;
  padding: 10px 16px;
  border-radius: 18px 18px 5px 18px;
  background: #dcefe4;
  overflow-wrap: anywhere;
}

.thinking {
  display: flex;
  align-items: center;
  gap: 14px;
  color: #4b5b53;
  animation: appear 220ms ease-out;
}
.thinking canvas { flex: none; }

.answer { animation: appear 320ms cubic-bezier(.2, .7, .2, 1); }
.answer p { margin: 0; }
.answer ul {
  list-style: none;
  margin: 16px 0;
  padding: 0;
  display: grid;
  gap: 16px;
}
.place {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 10px;
}
.place strong { font-weight: 600; }
.place span { font-size: 14px; color: #55665d; }

.actions { padding: 14px 24px 20px; }

.go {
  width: 100%;
  min-height: 48px;
  padding: 10px 20px;
  border: 0;
  border-radius: 12px;
  background: #1d6b4b;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 150ms ease, color 150ms ease, transform 100ms ease;
}
.go:hover { background: #17583d; }
.go:active { transform: scale(.985); }
.go:focus-visible { outline: 2px solid #1d6b4b; outline-offset: 3px; }
.go[aria-disabled="true"] {
  background: #e6ebe8;
  color: #55665d;
  cursor: default;
  transform: none;
}

@keyframes appear {
  from { opacity: 0; transform: translateY(6px); }
}

@media (max-width: 480px) {
  .chat-title { padding-inline: 18px; }
  .messages { padding: 20px 18px; }
  .actions { padding: 12px 18px 18px; }
}

@media (prefers-reduced-motion: reduce) {
  .thinking, .answer { animation: none; }
  .go { transition: none; }
  .go:active { transform: none; }
}
`,w={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D",done:"\u91CD\u65B0\u958B\u59CB"};function s(){let[o,r]=(0,t.useState)("idle"),a=o==="thinking";(0,t.useEffect)(()=>{if(!a)return;let n=setTimeout(()=>r("done"),u);return()=>clearTimeout(n)},[a]);let m=()=>{a||r("thinking")};return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:v}),(0,e.jsxs)("section",{className:"chat","aria-labelledby":"chat-title",children:[(0,e.jsx)("h1",{className:"chat-title",id:"chat-title",children:"AI \u52A9\u7406"}),(0,e.jsxs)("div",{className:"messages",role:"region","aria-label":"\u5C0D\u8A71\u5167\u5BB9",tabIndex:0,children:[(0,e.jsx)("p",{className:"user-message",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"}),(0,e.jsxs)("div",{role:"status",children:[a&&(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(l,{state:"searching",size:64,theme:"light","aria-hidden":"true"}),(0,e.jsx)("span",{children:"\u6B63\u5728\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5\u2026"})]}),o==="done"&&(0,e.jsxs)("div",{className:"answer",children:[(0,e.jsx)("p",{children:"\u9019\u500B\u9031\u672B\u53EF\u4EE5\u5F9E\u9019\u4E09\u500B\u5730\u65B9\u6311\uFF1A"}),(0,e.jsx)("ul",{children:b.map(({name:n,area:x,text:f})=>(0,e.jsxs)("li",{children:[(0,e.jsxs)("div",{className:"place",children:[(0,e.jsx)("strong",{children:n}),(0,e.jsx)("span",{children:x})]}),(0,e.jsx)("p",{children:f})]},n))}),(0,e.jsx)("p",{children:"\u51FA\u9580\u524D\u8A18\u5F97\u5230\u5B98\u7DB2\u78BA\u8A8D\u7576\u9031\u7684\u6642\u9593\u548C\u5C55\u671F\u3002"})]})]})]}),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":a,onClick:m,children:w[o]})})]})]})}(0,g.createRoot)(document.getElementById("root")).render(c.default.createElement(s));
