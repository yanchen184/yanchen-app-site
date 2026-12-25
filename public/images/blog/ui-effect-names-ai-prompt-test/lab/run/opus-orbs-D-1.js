import{a as g}from"./c-7XDJBWLF.js";import{b as h}from"./c-57MNAJFG.js";import{a as c,b as d}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var f=a(c(),1),m=a(h(),1);var n=a(c(),1);var e=a(d(),1),u=5e3,b=[{name:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",area:"\u5927\u5B89\u5340",text:"\u9031\u672B\u9650\u5B9A,\u9069\u5408\u65E9\u4E0A\u53BB\u3002\u901B\u5B8C\u690D\u683D\u6524\u4F4D,\u8D70\u5E7E\u6B65\u5C31\u5230\u5927\u5B89\u68EE\u6797\u516C\u5712\u3002"},{name:"\u677E\u5C71\u6587\u5275\u5712\u5340",area:"\u4FE1\u7FA9\u5340",text:"\u8001\u83F8\u5EE0\u88E1\u7684\u5C55\u89BD\u548C\u8A2D\u8A08\u5C0F\u5E97,\u4E0B\u96E8\u5929\u4E5F\u80FD\u5F85\u4E0A\u4E00\u500B\u4E0B\u5348\u3002"},{name:"\u8C61\u5C71\u6B65\u9053",area:"\u4FE1\u7FA9\u5340",text:"\u508D\u665A\u51FA\u767C,\u4E0A\u5C71\u770B\u5915\u967D\u548C\u53F0\u5317 101 \u7684\u591C\u666F\u3002\u968E\u68AF\u591A,\u8A18\u5F97\u7A7F\u597D\u8D70\u7684\u978B\u3002"}],k=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: #e6eae8;
    color: #18211d;
    color-scheme: light;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
    font-size: 16px;
    line-height: 1.7;
  }

  .chat {
    width: 100%;
    max-width: 520px;
    height: min(680px, calc(100vh - 48px));
    height: min(680px, calc(100dvh - 48px));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fff;
    border-radius: 24px;
    box-shadow: 0 1px 2px rgb(24 33 29 / .06), 0 20px 48px -16px rgb(24 33 29 / .18);
  }

  .log {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 28px 24px 20px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .log > * { flex-shrink: 0; }

  .user {
    align-self: flex-end;
    max-width: 85%;
    margin: 0;
    padding: 10px 16px;
    border-radius: 18px 18px 4px 18px;
    background: #e6eae8;
  }

  .thinking {
    display: flex;
    align-items: center;
    gap: 14px;
    color: #56615c;
    animation: enter .3s ease-out both;
  }
  .thinking canvas { flex-shrink: 0; }

  .answer { animation: enter .4s cubic-bezier(.2, .8, .2, 1) both; }
  .answer p { margin: 0; }
  .picks {
    list-style: none;
    margin: 16px 0;
    padding: 0;
  }
  .picks li {
    padding: 12px 0;
    border-top: 1px solid #e3e7e5;
  }
  .picks li:last-child { border-bottom: 1px solid #e3e7e5; }
  .pick-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
  }
  .pick-head strong { font-weight: 600; }
  .pick-head span { font-size: 14px; color: #56615c; white-space: nowrap; }
  .picks p, .note { font-size: 15px; color: #3e4944; }

  .actions { padding: 12px 24px 24px; }
  .go {
    width: 100%;
    min-height: 48px;
    border: 0;
    border-radius: 14px;
    background: #18211d;
    color: #fff;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    transition: background-color .15s, color .15s, transform .15s;
  }
  .go:hover { background: #303c36; }
  .go:active { transform: scale(.985); }
  .go:focus-visible { outline: 3px solid #6f8f80; outline-offset: 3px; }
  .go[aria-disabled="true"] {
    background: #e6eae8;
    color: #56615c;
    cursor: default;
    transform: none;
  }

  @keyframes enter {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: none; }
  }

  @media (max-width: 480px) {
    .page { padding: 12px; }
    .chat {
      height: calc(100vh - 24px);
      height: calc(100dvh - 24px);
      border-radius: 20px;
    }
    .log { padding: 20px 18px 16px; }
    .actions { padding: 10px 18px 18px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .thinking, .answer { animation: none; }
    .go { transition: none; }
  }
`,v={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D",done:"\u518D\u8A66\u4E00\u6B21"};function s(){let[t,p]=(0,n.useState)("idle"),l=(0,n.useRef)(null),r=(0,n.useRef)(null);(0,n.useEffect)(()=>{if(t!=="thinking")return;let i=setTimeout(()=>p("done"),u);return()=>clearTimeout(i)},[t]),(0,n.useEffect)(()=>{let i=l.current,o=r.current;t==="idle"||!i||!o||o.offsetTop+o.offsetHeight>i.clientHeight&&(i.scrollTop=o.offsetTop-20)},[t]);let x=()=>{t!=="thinking"&&p("thinking")};return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:k}),(0,e.jsxs)("section",{className:"chat","aria-label":"AI \u5C0D\u8A71",children:[(0,e.jsxs)("div",{className:"log",ref:l,role:"log","aria-live":"polite","aria-label":"\u5C0D\u8A71\u5167\u5BB9",tabIndex:0,children:[(0,e.jsx)("p",{className:"user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"}),t==="thinking"&&(0,e.jsxs)("div",{className:"thinking",ref:r,children:[(0,e.jsx)(g,{state:"searching",size:64,theme:"light","aria-label":"AI \u601D\u8003\u4E2D"}),(0,e.jsx)("span",{children:"\u6B63\u5728\u627E\u9069\u5408\u9031\u672B\u7684\u53BB\u8655\u2026"})]},"thinking"),t==="done"&&(0,e.jsxs)("div",{className:"answer",ref:r,children:[(0,e.jsx)("p",{children:"\u9019\u9031\u672B\u53EF\u4EE5\u5F9E\u9019\u4E09\u500B\u5730\u65B9\u6311,\u5BA4\u5167\u3001\u6236\u5916\u90FD\u6709:"}),(0,e.jsx)("ul",{className:"picks",children:b.map(i=>(0,e.jsxs)("li",{children:[(0,e.jsxs)("div",{className:"pick-head",children:[(0,e.jsx)("strong",{children:i.name}),(0,e.jsx)("span",{children:i.area})]}),(0,e.jsx)("p",{children:i.text})]},i.name))}),(0,e.jsx)("p",{className:"note",children:"\u51FA\u767C\u524D\u8ACB\u5148\u5230\u5B98\u7DB2\u78BA\u8A8D\u958B\u653E\u6642\u9593\u548C\u7576\u671F\u5C55\u89BD\u3002"})]},"answer")]}),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go",onClick:x,"aria-disabled":t==="thinking",children:v[t]})})]})]})}(0,m.createRoot)(document.getElementById("root")).render(f.default.createElement(s));
