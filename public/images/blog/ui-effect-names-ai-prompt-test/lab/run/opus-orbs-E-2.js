import{a as p}from"./c-7XDJBWLF.js";import{b as x}from"./c-57MNAJFG.js";import{a as d,b as l}from"./c-K5K75P3W.js";import{b as t}from"./c-427Z5ASM.js";var c=t(d(),1),g=t(x(),1);var n=t(d(),1);var e=t(l(),1),u=5e3,f=[{title:"\u65E9\u4E0A\uFF1A\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",text:"\u53EA\u5728\u9031\u672B\u71DF\u696D\uFF0C\u53EF\u4EE5\u6162\u6162\u901B\u690D\u683D\u548C\u82B1\u85DD\uFF0C\u8D70\u5E7E\u6B65\u5C31\u5230\u5927\u5B89\u68EE\u6797\u516C\u5712\u3002"},{title:"\u4E0B\u5348\uFF1A\u83EF\u5C711914\u6587\u5275\u5712\u5340",text:"\u5E38\u6709\u5C55\u89BD\u3001\u5E02\u96C6\u548C\u7368\u7ACB\u5E97\u5BB6\uFF0C\u4E0B\u96E8\u5929\u4E5F\u9069\u5408\u3002"},{title:"\u508D\u665A\uFF1A\u8C61\u5C71\u6B65\u9053",text:"\u6B65\u884C\u7D04 20 \u5230 30 \u5206\u9418\u53EF\u5230\u89C0\u666F\u5E73\u53F0\uFF0C\u770B\u65E5\u843D\u548C\u53F0\u5317 101 \u591C\u666F\u3002"}],b=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    --ink: #17211d;
    --muted: #5b6862;
    --line: #dde4e0;
    --accent: #14533f;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 16px;
    background: #e9eeeb;
    color: var(--ink);
    color-scheme: light;
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    font-size: 16px;
    line-height: 1.7;
  }

  .chat {
    width: 100%;
    max-width: 520px;
    height: min(660px, calc(100dvh - 32px));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 20px;
    box-shadow: 0 20px 48px -24px rgb(23 33 29 / 0.28);
  }

  .chat-title {
    margin: 0;
    padding: 16px 24px;
    border-bottom: 1px solid var(--line);
    font-size: 16px;
    font-weight: 600;
  }

  .log {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 24px;
  }
  .log:focus-visible { outline: 2px solid var(--accent); outline-offset: -4px; }

  .user {
    width: fit-content;
    max-width: 85%;
    margin: 0 0 24px auto;
    padding: 10px 16px;
    border-radius: 18px 18px 4px 18px;
    background: #e3ede8;
    overflow-wrap: anywhere;
  }

  .thinking {
    display: flex;
    align-items: center;
    gap: 16px;
    min-height: 64px;
    color: var(--muted);
    animation: appear 220ms ease-out;
  }
  .orb { flex: none; width: 64px; height: 64px; }

  .answer { animation: appear 320ms ease-out; }
  .answer p { margin: 0; }
  .answer ul {
    list-style: none;
    margin: 16px 0;
    padding: 0;
    display: grid;
    gap: 14px;
  }
  .answer strong { display: block; font-weight: 600; }
  .answer li span { color: var(--muted); }

  .actions {
    padding: 16px 24px 20px;
    border-top: 1px solid var(--line);
  }

  .go {
    width: 100%;
    min-height: 48px;
    padding: 10px 20px;
    border: 0;
    border-radius: 12px;
    background: var(--accent);
    color: #fff;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 150ms ease, color 150ms ease;
  }
  .go:hover { background: #0e4131; }
  .go:active { background: #0a3226; }
  .go:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
  .go[aria-disabled="true"] {
    background: #e8edea;
    color: var(--muted);
    cursor: default;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes appear {
    from { opacity: 0; transform: translateY(6px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .thinking, .answer { animation: none; }
    .go { transition: none; }
  }
`,v={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D",done:"\u91CD\u65B0\u958B\u59CB"};function r(){let[i,s]=(0,n.useState)("idle");(0,n.useEffect)(()=>{if(i!=="thinking")return;let a=setTimeout(()=>s("done"),u);return()=>clearTimeout(a)},[i]);let o=i==="thinking",m=()=>{o||s("thinking")};return(0,e.jsxs)("main",{className:"page","data-theme":"light",children:[(0,e.jsx)("style",{children:b}),(0,e.jsxs)("section",{className:"chat","aria-labelledby":"chat-title",children:[(0,e.jsx)("h1",{className:"chat-title",id:"chat-title",children:"AI \u5C0D\u8A71"}),(0,e.jsxs)("div",{className:"log",role:"log","aria-label":"\u5C0D\u8A71\u5167\u5BB9",tabIndex:0,children:[(0,e.jsxs)("div",{className:"user",children:[(0,e.jsx)("span",{className:"sr-only",children:"\u4F60\u8AAA\uFF1A"}),"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"]}),o&&(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)("div",{className:"orb","aria-hidden":"true",children:(0,e.jsx)(p,{state:"searching",size:64,theme:"light"})}),(0,e.jsx)("span",{children:"\u6B63\u5728\u5C0B\u627E\u9069\u5408\u9031\u672B\u7684\u53BB\u8655\u2026"})]}),i==="done"&&(0,e.jsxs)("div",{className:"answer",children:[(0,e.jsx)("span",{className:"sr-only",children:"AI \u56DE\u7B54\uFF1A"}),(0,e.jsx)("p",{children:"\u9019\u500B\u9031\u672B\u53EF\u4EE5\u9019\u6A23\u5B89\u6392\uFF0C\u5F9E\u65E9\u5230\u665A\u525B\u597D\u4E00\u5929\uFF1A"}),(0,e.jsx)("ul",{children:f.map(({title:a,text:h})=>(0,e.jsxs)("li",{children:[(0,e.jsx)("strong",{children:a}),(0,e.jsx)("span",{children:h})]},a))}),(0,e.jsx)("p",{children:"\u5C55\u89BD\u6A94\u671F\u548C\u71DF\u696D\u6642\u9593\u53EF\u80FD\u6703\u8B8A\u52D5\uFF0C\u51FA\u767C\u524D\u8A18\u5F97\u5148\u67E5\u4E00\u4E0B\u5B98\u65B9\u516C\u544A\u3002"})]})]}),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":o,onClick:m,children:v[i]})})]})]})}(0,g.createRoot)(document.getElementById("root")).render(c.default.createElement(r));
