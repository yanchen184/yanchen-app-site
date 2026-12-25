import{a as p}from"./c-7XDJBWLF.js";import{b as h}from"./c-57MNAJFG.js";import{a as s,b as d}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var l=i(s(),1),c=i(h(),1);var o=i(s(),1);var e=i(d(),1),g=5e3,m=[{name:"\u82B1\u535A\u8FB2\u6C11\u5E02\u96C6",place:"\u5713\u5C71\u7AD9\u65C1",note:"\u9031\u672B\u767D\u5929\u901B\u5C0F\u8FB2\u6524\u4F4D\uFF0C\u8CB7\u6C34\u679C\u3001\u5403\u9EDE\u5FC3\uFF0C\u65C1\u908A\u7684\u516C\u5712\u53EF\u4EE5\u5750\u8457\u4F11\u606F\u3002"},{name:"\u81FA\u5317\u5E02\u7ACB\u7F8E\u8853\u9928",place:"\u5713\u5C71\u7AD9\u6B65\u884C\u53EF\u5230",note:"\u548C\u5E02\u96C6\u6392\u5728\u540C\u4E00\u5929\u6700\u9806\uFF0C\u4E0B\u96E8\u4E5F\u4E0D\u53D7\u5F71\u97FF\u3002"},{name:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",place:"\u5927\u5B89\u68EE\u6797\u516C\u5712\u7AD9\u9644\u8FD1",note:"\u53EA\u5728\u5047\u65E5\u71DF\u696D\uFF0C\u901B\u5B8C\u63A5\u8457\u53BB\u5927\u5B89\u68EE\u6797\u516C\u5712\u6563\u6B65\u3002"},{name:"\u8C61\u5C71\u6B65\u9053",place:"\u8C61\u5C71\u7AD9",note:"\u508D\u665A\u4E0A\u5C71\u770B\u5915\u967D\u548C\u53F0\u5317 101 \u591C\u666F\uFF0C\u968E\u68AF\u591A\uFF0C\u8A18\u5F97\u7A7F\u597D\u8D70\u7684\u978B\u3002"}],x=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    --ink: #16211d;
    --muted: #596660;
    --line: #dbe2de;
    --accent: #14604a;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: #e6ebe8;
    color: var(--ink);
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    font-size: 16px;
    line-height: 1.7;
  }

  .chat {
    width: 100%;
    max-width: 560px;
    height: min(740px, calc(100vh - 48px));
    height: min(740px, calc(100dvh - 48px));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fbfcfb;
    border-radius: 20px;
    box-shadow: 0 1px 2px rgb(22 33 29 / .08), 0 20px 48px -20px rgb(22 33 29 / .28);
  }

  .chat-head {
    padding: 16px 24px;
    border-bottom: 1px solid var(--line);
  }
  .chat-head h1 { margin: 0; font-size: 16px; font-weight: 600; }

  .log {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 24px;
  }
  .log:focus-visible { outline: 2px solid var(--accent); outline-offset: -4px; }

  .user {
    width: fit-content;
    max-width: 82%;
    margin: 0 0 24px auto;
    padding: 9px 16px;
    background: #dcebe4;
    border-radius: 18px 18px 5px 18px;
    overflow-wrap: anywhere;
  }

  .thinking {
    display: flex;
    align-items: center;
    gap: 14px;
    color: var(--muted);
    animation: appear .3s ease-out both;
  }
  .orb { width: 64px; height: 64px; flex: none; }

  .answer { animation: rise .45s cubic-bezier(.2, .7, .2, 1) both; }
  .answer p { margin: 0; }
  .answer ul { list-style: none; margin: 14px 0; padding: 0; }
  .answer li { padding: 11px 0; border-top: 1px solid var(--line); }
  .answer li:last-child { border-bottom: 1px solid var(--line); }
  .pick-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0 12px;
  }
  .pick-head strong { font-weight: 600; }
  .pick-head span { font-size: 14px; color: var(--muted); }
  .answer .note { font-size: 15px; line-height: 1.6; color: #35433d; }

  .chat-foot { padding: 16px 24px 20px; border-top: 1px solid var(--line); }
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
    transition: background-color .15s, color .15s, transform .15s;
  }
  .go:hover:not(:disabled) { background: #0e4b39; }
  .go:active:not(:disabled) { transform: scale(.985); }
  .go:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
  .go:disabled { background: #e3e9e6; color: var(--muted); cursor: default; }

  @keyframes appear { from { opacity: 0; } }
  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }

  @media (max-width: 480px) {
    .page { padding: 0; }
    .chat { height: 100vh; height: 100dvh; border-radius: 0; box-shadow: none; }
    .chat-head, .log { padding-left: 18px; padding-right: 18px; }
    .chat-foot { padding: 14px 18px max(18px, env(safe-area-inset-bottom)); }
  }

  @media (prefers-reduced-motion: reduce) {
    .thinking, .answer { animation: none; }
    .go { transition: none; }
  }
`,f={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D",done:"\u91CD\u65B0\u958B\u59CB"};function n(){let[a,r]=(0,o.useState)("idle");return(0,o.useEffect)(()=>{if(a!=="thinking")return;let t=setTimeout(()=>r("done"),g);return()=>clearTimeout(t)},[a]),(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:x}),(0,e.jsxs)("section",{className:"chat","aria-labelledby":"chat-title",children:[(0,e.jsx)("header",{className:"chat-head",children:(0,e.jsx)("h1",{id:"chat-title",children:"AI \u5C0D\u8A71"})}),(0,e.jsxs)("div",{className:"log",role:"log","aria-label":"\u5C0D\u8A71\u5167\u5BB9","aria-busy":a==="thinking",tabIndex:0,children:[(0,e.jsx)("div",{className:"user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"}),a==="thinking"&&(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(p,{className:"orb",state:"searching",size:64,theme:"light","aria-label":"AI \u601D\u8003\u4E2D"}),(0,e.jsx)("span",{children:"\u6B63\u5728\u60F3\u9069\u5408\u9031\u672B\u7684\u53BB\u8655"})]}),a==="done"&&(0,e.jsxs)("article",{className:"answer",children:[(0,e.jsx)("p",{children:"\u9019\u5E7E\u500B\u5730\u65B9\u9069\u5408\u9031\u672B\u53BB\uFF0C\u642D\u6377\u904B\u90FD\u65B9\u4FBF\uFF1A"}),(0,e.jsx)("ul",{children:m.map(t=>(0,e.jsxs)("li",{children:[(0,e.jsxs)("div",{className:"pick-head",children:[(0,e.jsx)("strong",{children:t.name}),(0,e.jsx)("span",{children:t.place})]}),(0,e.jsx)("p",{className:"note",children:t.note})]},t.name))}),(0,e.jsx)("p",{children:"\u53EA\u6709\u4E00\u5929\u7684\u8A71\uFF0C\u6211\u6703\u9078\u5E02\u96C6\u52A0\u7F8E\u8853\u9928\uFF0C\u508D\u665A\u518D\u53BB\u8C61\u5C71\u3002\u51FA\u767C\u524D\u8ACB\u5148\u67E5\u4E00\u4E0B\u7576\u9031\u7684\u71DF\u696D\u6642\u9593\u548C\u5929\u6C23\u3002"})]})]}),(0,e.jsx)("footer",{className:"chat-foot",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go",disabled:a==="thinking",onClick:()=>r("thinking"),children:f[a]})})]})]})}(0,c.createRoot)(document.getElementById("root")).render(l.default.createElement(n));
