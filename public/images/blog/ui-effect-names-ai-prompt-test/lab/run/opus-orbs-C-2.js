import{a as c}from"./c-7XDJBWLF.js";import{b as f}from"./c-57MNAJFG.js";import{a as d,b as l}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var g=o(d(),1),m=o(f(),1);var t=o(d(),1);var e=o(l(),1),h=5e3,u=[{title:"\u82B1\u535A\u8FB2\u6C11\u5E02\u96C6",place:"\u5713\u5C71\u7AD9",text:"\u901B\u5C0F\u8FB2\u6524\u4F4D\u3001\u5403\u9EDE\u6771\u897F\uFF0C\u518D\u9806\u8DEF\u8D70\u5230\u65C1\u908A\u7684\u53F0\u5317\u5E02\u7ACB\u7F8E\u8853\u9928\u3002"},{title:"\u83EF\u5C71 1914 \u6587\u5275\u5712\u5340",place:"\u5FE0\u5B5D\u65B0\u751F\u7AD9",text:"\u5C55\u89BD\u548C\u5FEB\u9583\u5E97\u96C6\u4E2D\uFF0C\u5927\u591A\u5728\u5BA4\u5167\uFF0C\u4E0B\u96E8\u4E5F\u9069\u5408\u3002"},{title:"\u5927\u7A3B\u57D5\u6563\u6B65",place:"\u5317\u9580\u7AD9\u3001\u5927\u6A4B\u982D\u7AD9",text:"\u4E0B\u5348\u901B\u8FEA\u5316\u8857\u8001\u5C4B\u8207\u8336\u884C\uFF0C\u508D\u665A\u5230\u78BC\u982D\u770B\u5915\u967D\u3002"}],b=`
  * { box-sizing: border-box; }

  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 20px;
    background: #e9ecee;
    color: #1b2023;
    font-family: system-ui, -apple-system, "PingFang TC", "Noto Sans TC",
      "Microsoft JhengHei", sans-serif;
    font-size: 16px;
    line-height: 1.65;
  }

  .chat {
    width: 100%;
    max-width: 520px;
    height: min(680px, calc(100vh - 40px));
    height: min(680px, calc(100dvh - 40px));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fff;
    border-radius: 20px;
    box-shadow: 0 1px 2px rgba(27, 32, 35, 0.06),
      0 16px 40px rgba(27, 32, 35, 0.09);
  }

  .messages {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 28px 24px 20px;
  }

  .messages:focus-visible {
    outline: 2px solid #1b2023;
    outline-offset: -4px;
    border-radius: 20px;
  }

  .user {
    width: fit-content;
    max-width: 82%;
    margin: 0 0 24px auto;
    padding: 10px 16px;
    background: #e9ecee;
    border-radius: 18px 18px 4px 18px;
  }

  .thinking {
    display: flex;
    align-items: center;
    gap: 14px;
    color: #535d63;
    animation: appear 240ms ease-out;
  }

  .orb {
    flex: none;
    width: 64px;
    height: 64px;
  }

  .orb canvas { display: block; }

  .answer { animation: appear 320ms ease-out; }

  .answer p { margin: 0; }

  .answer ul {
    list-style: none;
    margin: 18px 0;
    padding: 0;
    display: grid;
    gap: 16px;
  }

  .heading {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 10px;
  }

  .place {
    font-size: 14px;
    color: #5c666c;
  }

  .footer { padding: 12px 24px 24px; }

  .go {
    width: 100%;
    min-height: 48px;
    padding: 10px 20px;
    border: 0;
    border-radius: 14px;
    background: #1b2023;
    color: #fff;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 160ms ease, color 160ms ease,
      transform 120ms ease;
  }

  .go:hover { background: #343c41; }
  .go:active { transform: scale(0.985); }

  .go:focus-visible {
    outline: 2px solid #1b2023;
    outline-offset: 3px;
  }

  .go[aria-disabled="true"] {
    background: #e9ecee;
    color: #69747a;
    cursor: default;
    transform: none;
  }

  @keyframes appear {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: none; }
  }

  @media (max-width: 480px) {
    .page { padding: 12px; }
    .chat {
      height: calc(100vh - 24px);
      height: calc(100dvh - 24px);
    }
    .messages { padding: 22px 18px 16px; }
    .footer { padding: 10px 18px 18px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .thinking, .answer { animation: none; }
    .go { transition: none; }
    .go:active { transform: none; }
  }
`;function s(){let[i,r]=(0,t.useState)("idle"),p=(0,t.useRef)(null),n=i==="thinking";(0,t.useEffect)(()=>{if(i!=="thinking")return;p.current?.scrollTo({top:0});let a=setTimeout(()=>r("done"),h);return()=>clearTimeout(a)},[i]);function x(){n||r("thinking")}return(0,e.jsxs)("main",{className:"page","data-theme":"light",children:[(0,e.jsx)("style",{children:b}),(0,e.jsxs)("section",{className:"chat","aria-label":"AI \u5C0D\u8A71",children:[(0,e.jsxs)("div",{className:"messages",ref:p,role:"log","aria-label":"\u5C0D\u8A71\u5167\u5BB9","aria-busy":n,tabIndex:0,children:[(0,e.jsx)("p",{className:"user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"}),(0,e.jsx)("div",{role:"status",children:n&&(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)("span",{className:"orb","aria-hidden":"true",children:(0,e.jsx)(c,{state:"searching",size:64,speed:.6,theme:"light"})}),(0,e.jsx)("span",{children:"\u6B63\u5728\u60F3\u9069\u5408\u9031\u672B\u7684\u53BB\u8655\u2026"})]})}),i==="done"&&(0,e.jsxs)("div",{className:"answer",children:[(0,e.jsx)("p",{children:"\u9031\u672B\u5728\u53F0\u5317\uFF0C\u53EF\u4EE5\u5F9E\u9019\u4E09\u500B\u5730\u65B9\u6311\uFF1A"}),(0,e.jsx)("ul",{children:u.map(a=>(0,e.jsxs)("li",{children:[(0,e.jsxs)("div",{className:"heading",children:[(0,e.jsx)("strong",{children:a.title}),(0,e.jsx)("span",{className:"place",children:a.place})]}),(0,e.jsx)("p",{children:a.text})]},a.title))}),(0,e.jsx)("p",{children:"\u60F3\u8F15\u9B06\u4E00\u9EDE\uFF0C\u6211\u6703\u9078\u5927\u7A3B\u57D5\u3002\u5E02\u96C6\u548C\u5C55\u89BD\u7684\u6642\u9593\u6703\u8B8A\u52D5\uFF0C\u51FA\u767C\u524D\u8ACB\u5148\u67E5\u5B98\u65B9\u516C\u544A\u3002"})]})]}),(0,e.jsx)("div",{className:"footer",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":n,onClick:x,children:i==="done"?"\u91CD\u65B0\u958B\u59CB":"\u958B\u59CB"})})]})]})}(0,m.createRoot)(document.getElementById("root")).render(g.default.createElement(s));
