import{a as c}from"./c-7XDJBWLF.js";import{b as f}from"./c-57MNAJFG.js";import{a as p,b as l}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var h=i(p(),1),g=i(f(),1);var n=i(p(),1);var e=i(l(),1),u=5e3,b=[{when:"\u9031\u516D\u4E0A\u5348",place:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",note:"\u9AD8\u67B6\u6A4B\u4E0B\u7684\u82B1\u8349\u5E02\u96C6\uFF0C\u9694\u58C1\u5C31\u662F\u7389\u5E02\uFF0C\u9069\u5408\u65E9\u9EDE\u53BB\u6162\u6162\u901B\u3002"},{when:"\u9031\u516D\u4E0B\u5348",place:"\u677E\u5C71\u6587\u5275\u5712\u5340",note:"\u5E38\u6709\u5C55\u89BD\u8207\u8A2D\u8A08\u9078\u7269\uFF0C\u901B\u7D2F\u4E86\u53EF\u4EE5\u5230\u751F\u614B\u6C60\u908A\u4F11\u606F\u3002"},{when:"\u9031\u65E5\u4E0A\u5348",place:"\u82B1\u535A\u8FB2\u6C11\u5E02\u96C6",note:"\u5728\u5713\u5C71\u7AD9\u65C1\uFF0C\u53EF\u4EE5\u8CB7\u5C0F\u8FB2\u852C\u679C\u548C\u73FE\u505A\u5C0F\u5403\uFF0C\u9806\u8DEF\u8D70\u5230\u7F8E\u8853\u9928\u3002"},{when:"\u9031\u65E5\u508D\u665A",place:"\u8C61\u5C71\u6B65\u9053",note:"\u722C\u7D04 20 \u5230 30 \u5206\u9418\u5C31\u80FD\u770B\u5230\u53F0\u5317 101 \u7684\u5915\u967D\u548C\u591C\u666F\u3002"}],v=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    --ink: #17201d;
    --muted: #5b6763;
    --line: #dfe5e2;
    --green: #1f5a48;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 16px;
    background: #e6ebe8;
    color: var(--ink);
    color-scheme: light;
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    font-size: 16px;
    line-height: 1.65;
  }

  .chat {
    width: 100%;
    max-width: 520px;
    height: min(720px, calc(100vh - 48px));
    height: min(720px, calc(100dvh - 48px));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fff;
    border-radius: 20px;
    box-shadow: 0 1px 2px rgb(23 32 29 / .06), 0 20px 48px -16px rgb(23 32 29 / .2);
  }

  .chat__head {
    padding: 16px 24px;
    border-bottom: 1px solid var(--line);
  }
  .chat__head h1 { margin: 0; font-size: 16px; font-weight: 600; }

  .chat__log {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 24px;
  }
  .chat__log:focus-visible { outline: 2px solid var(--green); outline-offset: -4px; }

  .user {
    width: fit-content;
    max-width: 85%;
    margin: 0 0 24px auto;
    padding: 10px 16px;
    border-radius: 18px 18px 4px 18px;
    background: var(--green);
    color: #fff;
  }

  .thinking {
    display: flex;
    align-items: center;
    gap: 14px;
    color: var(--muted);
    animation: enter .25s ease-out both;
  }
  .thinking canvas { flex: none; }
  .thinking p { margin: 0; }

  .answer { animation: enter .35s ease-out both; }
  .answer p { margin: 0; }
  .answer ul { list-style: none; margin: 16px 0; padding: 0; }
  .answer li {
    display: grid;
    grid-template-columns: 76px 1fr;
    gap: 12px;
    padding: 12px 0;
    border-top: 1px solid var(--line);
  }
  .answer li:last-child { border-bottom: 1px solid var(--line); }
  .answer .when { color: var(--muted); font-size: 14px; line-height: 26px; }
  .answer strong { font-weight: 600; }
  .answer .note { color: var(--muted); font-size: 15px; }

  .chat__foot { padding: 16px 24px 24px; }

  .go {
    width: 100%;
    min-height: 48px;
    border: 0;
    border-radius: 12px;
    background: var(--ink);
    color: #fff;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    transition: background-color .15s, color .15s, transform .1s;
  }
  .go:hover { background: #2d3a35; }
  .go:active { transform: scale(.985); }
  .go:focus-visible { outline: 2px solid var(--green); outline-offset: 3px; }
  .go[aria-disabled="true"] {
    background: #e9eeeb;
    color: var(--muted);
    cursor: default;
    transform: none;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes enter {
    from { opacity: 0; transform: translateY(6px); }
  }

  @media (max-width: 420px) {
    .page { padding: 12px; }
    .chat { height: calc(100vh - 24px); height: calc(100dvh - 24px); }
    .chat__head { padding: 14px 18px; }
    .chat__log { padding: 18px; }
    .chat__foot { padding: 12px 18px 18px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .thinking, .answer { animation: none; }
    .go { transition: none; }
    .go:active { transform: none; }
  }
`,w={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D",done:"\u91CD\u65B0\u56DE\u7B54"},k={idle:"",thinking:"AI \u6B63\u5728\u601D\u8003",done:"AI \u5DF2\u56DE\u7B54"};function o(){let[t,r]=(0,n.useState)("idle"),s=(0,n.useRef)(null);(0,n.useEffect)(()=>{if(t!=="thinking")return;s.current?.scrollTo({top:0});let a=setTimeout(()=>r("done"),u);return()=>clearTimeout(a)},[t]);let m=()=>{t!=="thinking"&&r("thinking")};return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:v}),(0,e.jsxs)("section",{className:"chat","aria-labelledby":"chat-title",children:[(0,e.jsx)("header",{className:"chat__head",children:(0,e.jsx)("h1",{id:"chat-title",children:"AI \u52A9\u7406"})}),(0,e.jsxs)("div",{className:"chat__log",ref:s,tabIndex:0,role:"region","aria-label":"\u5C0D\u8A71\u5167\u5BB9","aria-busy":t==="thinking",children:[(0,e.jsxs)("p",{className:"user",children:[(0,e.jsx)("span",{className:"sr-only",children:"\u4F60\uFF1A"}),"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"]}),t==="thinking"&&(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(c,{state:"searching",size:64,theme:"light","aria-hidden":"true"}),(0,e.jsx)("p",{children:"\u6B63\u5728\u60F3\u9031\u672B\u53EF\u4EE5\u53BB\u54EA\u2026"})]}),t==="done"&&(0,e.jsxs)("div",{className:"answer",children:[(0,e.jsx)("p",{children:"\u9019\u500B\u9031\u672B\u53EF\u4EE5\u9019\u6A23\u6392\uFF0C\u5169\u5929\u5404\u9078\u4E00\u500B\u4E5F\u5F88\u525B\u597D\uFF1A"}),(0,e.jsx)("ul",{children:b.map(({when:a,place:d,note:x})=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"when",children:a}),(0,e.jsxs)("div",{children:[(0,e.jsx)("strong",{children:d}),(0,e.jsx)("div",{className:"note",children:x})]})]},d))}),(0,e.jsx)("p",{children:"\u51FA\u9580\u524D\u8A18\u5F97\u78BA\u8A8D\u7576\u5929\u7684\u958B\u653E\u6642\u9593\u548C\u5929\u6C23\u3002\u5982\u679C\u4E0B\u96E8\uFF0C\u53EF\u4EE5\u628A\u8C61\u5C71\u63DB\u6210\u5BA4\u5167\u5C55\u89BD\u3002"})]})]}),(0,e.jsx)("footer",{className:"chat__foot",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go",onClick:m,"aria-disabled":t==="thinking",children:w[t]})}),(0,e.jsx)("div",{className:"sr-only",role:"status",children:k[t]})]})]})}(0,g.createRoot)(document.getElementById("root")).render(h.default.createElement(o));
