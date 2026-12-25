import{a as g}from"./c-7XDJBWLF.js";import{b as u}from"./c-57MNAJFG.js";import{a as l,b as c}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var m=o(l(),1),h=o(u(),1);var i=o(l(),1);var e=o(c(),1),b=5e3,k=[{title:"\u83EF\u5C71 1914 \u6587\u5275\u5712\u5340",area:"\u4E2D\u6B63\u5340",text:"\u770B\u5C55\u89BD\u3001\u901B\u9078\u7269\u5E97\uFF0C\u4E0B\u96E8\u5929\u4E5F\u9069\u5408\u3002"},{title:"\u8C61\u5C71\u6B65\u9053",area:"\u4FE1\u7FA9\u5340",text:"\u508D\u665A\u4E0A\u5C71\u770B\u5915\u967D\u548C\u53F0\u5317 101 \u591C\u666F\uFF0C\u77F3\u968E\u8F03\u9661\uFF0C\u8A18\u5F97\u7A7F\u597D\u8D70\u7684\u978B\u3002"},{title:"\u5927\u7A3B\u57D5\u8207\u8FEA\u5316\u8857",area:"\u5927\u540C\u5340",text:"\u767D\u5929\u901B\u8001\u8857\u5403\u5C0F\u5403\uFF0C\u508D\u665A\u5230\u78BC\u982D\u5439\u98A8\u3002"}],y=`
  *, *::before, *::after { box-sizing: border-box; }

  body { margin: 0; background: #e9edeb; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 16px;
    color: #17211d;
    font-family: system-ui, -apple-system, "PingFang TC", "Noto Sans TC",
      "Microsoft JhengHei", sans-serif;
    font-size: 16px;
    line-height: 1.65;
  }

  .chat {
    width: 100%;
    max-width: 560px;
    height: min(680px, calc(100vh - 48px));
    height: min(680px, calc(100dvh - 48px));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fff;
    border-radius: 20px;
    box-shadow: 0 0 0 1px rgb(23 33 29 / 0.06),
      0 20px 48px -20px rgb(23 33 29 / 0.24);
  }

  .chat-header {
    padding: 16px 24px;
    border-bottom: 1px solid #e6ebe8;
  }

  .chat-header h1 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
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

  .user-message {
    align-self: flex-end;
    max-width: 85%;
    margin: 0;
    padding: 10px 16px;
    background: #e3eee8;
    border-radius: 18px 18px 4px 18px;
  }

  .thinking {
    display: flex;
    align-items: center;
    gap: 16px;
    animation: appear 240ms ease-out both;
  }

  .thinking canvas { flex: none; display: block; }

  .thinking-text { color: #52615a; }

  .answer { animation: appear 320ms ease-out both; }

  .answer p { margin: 0; }

  .answer ul {
    list-style: none;
    margin: 16px 0;
    padding: 0;
    display: grid;
    gap: 16px;
  }

  .place { font-weight: 600; }

  .area {
    margin-left: 8px;
    color: #52615a;
    font-size: 14px;
  }

  .answer .note { color: #52615a; font-size: 14px; }

  .chat-footer {
    padding: 16px 24px 24px;
    border-top: 1px solid #e6ebe8;
  }

  .go {
    width: 100%;
    min-height: 48px;
    padding: 0 24px;
    border: 0;
    border-radius: 12px;
    background: #1d5a43;
    color: #fff;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 160ms ease-out, color 160ms ease-out,
      transform 120ms ease-out;
  }

  .go:active:not([aria-disabled="true"]) { transform: scale(0.985); }

  .go:focus-visible,
  .messages:focus-visible {
    outline: 2px solid #1d5a43;
    outline-offset: 3px;
  }

  .messages:focus-visible { outline-offset: -3px; }

  .go[aria-disabled="true"] {
    background: #e6ebe8;
    color: #52615a;
    cursor: default;
  }

  @media (hover: hover) {
    .go:hover:not([aria-disabled="true"]) { background: #164735; }
  }

  @keyframes appear {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: none; }
  }

  @media (max-width: 480px) {
    .messages { padding: 20px 16px; }
    .chat-header { padding: 14px 16px; }
    .chat-footer { padding: 16px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .thinking, .answer { animation: none; }
    .go { transition: none; }
    .go:active:not([aria-disabled="true"]) { transform: none; }
  }
`;function r(){let[t,d]=(0,i.useState)("idle"),p=(0,i.useRef)(null),n=t==="thinking";(0,i.useEffect)(()=>{if(t!=="thinking")return;let a=setTimeout(()=>d("done"),b);return()=>clearTimeout(a)},[t]),(0,i.useEffect)(()=>{if(t==="idle")return;let a=p.current,s=a?.querySelector("[data-latest]");s&&(a.scrollTop+=s.getBoundingClientRect().top-a.getBoundingClientRect().top-24)},[t]);let f=()=>{n||d("thinking")};return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:y}),(0,e.jsxs)("section",{className:"chat","aria-labelledby":"chat-title",children:[(0,e.jsx)("header",{className:"chat-header",children:(0,e.jsx)("h1",{id:"chat-title",children:"AI \u5C0D\u8A71"})}),(0,e.jsxs)("div",{className:"messages",ref:p,role:"log","aria-label":"\u5C0D\u8A71\u5167\u5BB9",tabIndex:0,children:[(0,e.jsx)("p",{className:"user-message",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"}),n&&(0,e.jsxs)("div",{className:"thinking","data-latest":!0,children:[(0,e.jsx)(g,{state:"searching",size:64,speed:.6,theme:"light","aria-hidden":"true"}),(0,e.jsx)("span",{className:"thinking-text",children:"\u6B63\u5728\u60F3\u9069\u5408\u9031\u672B\u7684\u53BB\u8655\u2026"})]}),t==="done"&&(0,e.jsxs)("article",{className:"answer","data-latest":!0,children:[(0,e.jsx)("p",{children:"\u9019\u9031\u672B\u5728\u53F0\u5317\uFF0C\u53EF\u4EE5\u5F9E\u9019\u4E09\u500B\u5730\u65B9\u6311\uFF1A"}),(0,e.jsx)("ul",{children:k.map(({title:a,area:s,text:x})=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"place",children:a}),(0,e.jsx)("span",{className:"area",children:s}),(0,e.jsx)("p",{children:x})]},a))}),(0,e.jsx)("p",{className:"note",children:"\u5C55\u89BD\u6A94\u671F\u548C\u5E97\u5BB6\u71DF\u696D\u6642\u9593\u6703\u8B8A\u52D5\uFF0C\u51FA\u767C\u524D\u8ACB\u5148\u67E5\u770B\u5B98\u65B9\u516C\u544A\u3002"})]})]}),(0,e.jsx)("footer",{className:"chat-footer",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":n,onClick:f,children:n?"\u601D\u8003\u4E2D":t==="done"?"\u91CD\u65B0\u958B\u59CB":"\u958B\u59CB"})})]})]})}(0,h.createRoot)(document.getElementById("root")).render(m.default.createElement(r));
