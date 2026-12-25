import{a as c}from"./c-7XDJBWLF.js";import{b as m}from"./c-57MNAJFG.js";import{a as d,b as l}from"./c-K5K75P3W.js";import{b as t}from"./c-427Z5ASM.js";var h=t(d(),1),g=t(m(),1);var n=t(d(),1);var e=t(l(),1),f=5e3,u=[{name:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",area:"\u5927\u5B89\u5340",text:"\u9031\u672B\u9650\u5B9A,\u9069\u5408\u65E9\u4E0A\u53BB\u3002\u770B\u82B1\u3001\u6311\u76C6\u683D,\u901B\u5B8C\u8D70\u5E7E\u6B65\u5C31\u5230\u5927\u5B89\u68EE\u6797\u516C\u5712\u3002"},{name:"\u5927\u7A3B\u57D5\u8207\u8FEA\u5316\u8857",area:"\u5927\u540C\u5340",text:"\u4E0B\u5348\u901B\u8001\u5C4B\u3001\u8336\u884C\u548C\u5E03\u5E02,\u508D\u665A\u5230\u5927\u7A3B\u57D5\u78BC\u982D\u770B\u5915\u967D\u3002"},{name:"\u83EF\u5C711914\u6587\u5275\u5712\u5340",area:"\u4E2D\u6B63\u5340",text:"\u5E38\u6709\u5C55\u89BD\u548C\u5E02\u96C6,\u5BA4\u5167\u7A7A\u9593\u591A,\u4E0B\u96E8\u5929\u4E5F\u80FD\u5B89\u6392\u3002"}],b=`
  html, body { margin: 0; }

  .page {
    --ink: #17221e;
    --muted: #5a6963;
    --line: #dbe3df;
    --accent: #14523f;
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 16px;
    background: #e6ece9;
    color: var(--ink);
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    font-size: 16px;
    line-height: 1.7;
    color-scheme: light;
  }
  .page *, .page *::before, .page *::after { box-sizing: border-box; }

  .chat {
    width: 100%;
    max-width: 520px;
    height: min(680px, calc(100vh - 32px));
    height: min(680px, calc(100dvh - 32px));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fff;
    border-radius: 20px;
    box-shadow: 0 1px 2px rgb(20 50 40 / .08), 0 20px 48px -20px rgb(20 50 40 / .28);
  }

  .chat-head {
    flex: none;
    padding: 16px 24px;
    border-bottom: 1px solid var(--line);
  }
  .chat-head h1 { margin: 0; font-size: 16px; font-weight: 600; line-height: 1.5; }

  .log {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .log:focus-visible { outline: 2px solid var(--accent); outline-offset: -4px; border-radius: 8px; }

  .user {
    align-self: flex-end;
    max-width: 85%;
    margin: 0;
    padding: 10px 16px;
    border-radius: 18px 18px 4px 18px;
    background: #dfeae5;
    overflow-wrap: anywhere;
  }

  .thinking {
    display: flex;
    align-items: center;
    gap: 16px;
    color: var(--muted);
    animation: enter .25s ease-out both;
  }
  .orb { flex: none; width: 64px; height: 64px; }
  .orb canvas { display: block; }

  .answer { animation: enter .4s cubic-bezier(.2, .7, .2, 1) both; }
  .answer p { margin: 0; }
  .answer ul { list-style: none; margin: 16px 0; padding: 0; }
  .answer li { padding: 14px 0; border-top: 1px solid var(--line); }
  .answer li:last-child { border-bottom: 1px solid var(--line); }
  .pick-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0 12px;
  }
  .pick-head h2 { margin: 0; font-size: 16px; font-weight: 600; line-height: 1.6; }
  .pick-head span { font-size: 14px; color: var(--muted); }
  .answer li p { font-size: 15px; color: #35443e; }

  .actions { flex: none; padding: 16px 24px 24px; }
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
    transition: background-color .15s, color .15s, transform .1s;
  }
  .go:hover { background: #0e4031; }
  .go:active { transform: scale(.985); }
  .go:focus-visible { outline: 3px solid #69a78f; outline-offset: 3px; }
  .go[aria-disabled="true"] {
    background: #e6ece9;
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
    to { opacity: 1; transform: none; }
  }

  @media (max-width: 420px) {
    .log { padding: 20px 16px; }
    .chat-head { padding: 14px 16px; }
    .actions { padding: 12px 16px 16px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .thinking, .answer { animation: none; }
    .go { transition: none; }
  }
`,v={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D",done:"\u91CD\u65B0\u958B\u59CB"},w={idle:"",thinking:"AI \u6B63\u5728\u601D\u8003",done:"AI \u5DF2\u56DE\u7B54"};function s(){let[a,p]=(0,n.useState)("idle"),r=(0,n.useRef)(null),o=a==="thinking";(0,n.useEffect)(()=>{if(a!=="thinking")return;r.current&&(r.current.scrollTop=0);let i=setTimeout(()=>p("done"),f);return()=>clearTimeout(i)},[a]);let x=()=>{o||p("thinking")};return(0,e.jsxs)("main",{className:"page","data-theme":"light",children:[(0,e.jsx)("style",{children:b}),(0,e.jsxs)("section",{className:"chat","aria-labelledby":"chat-title",children:[(0,e.jsx)("header",{className:"chat-head",children:(0,e.jsx)("h1",{id:"chat-title",children:"AI \u5C0D\u8A71"})}),(0,e.jsxs)("div",{className:"log",ref:r,tabIndex:0,role:"region","aria-label":"\u5C0D\u8A71\u5167\u5BB9","aria-busy":o,children:[(0,e.jsxs)("p",{className:"user",children:[(0,e.jsx)("span",{className:"sr-only",children:"\u4F60\u8AAA:"}),"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"]}),o&&(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)("div",{className:"orb","aria-hidden":"true",children:(0,e.jsx)(c,{state:"searching",size:64,theme:"light"})}),(0,e.jsx)("span",{children:"\u6B63\u5728\u627E\u9069\u5408\u9031\u672B\u7684\u53BB\u8655"})]}),a==="done"&&(0,e.jsxs)("article",{className:"answer","aria-label":"AI \u7684\u56DE\u7B54",children:[(0,e.jsx)("p",{children:"\u9019\u500B\u9031\u672B\u53EF\u4EE5\u5F9E\u9019\u4E09\u500B\u5730\u65B9\u6311,\u6B65\u8ABF\u90FD\u4E0D\u8D95:"}),(0,e.jsx)("ul",{children:u.map(i=>(0,e.jsxs)("li",{children:[(0,e.jsxs)("div",{className:"pick-head",children:[(0,e.jsx)("h2",{children:i.name}),(0,e.jsx)("span",{children:i.area})]}),(0,e.jsx)("p",{children:i.text})]},i.name))}),(0,e.jsx)("p",{children:"\u60F3\u6392\u6210\u4E00\u5929\u7684\u8A71,\u65E9\u4E0A\u901B\u82B1\u5E02,\u4E0B\u5348\u53BB\u5927\u7A3B\u57D5\u525B\u597D\u3002\u5C55\u89BD\u6A94\u671F\u548C\u71DF\u696D\u6642\u9593\u6703\u8B8A\u52D5,\u51FA\u9580\u524D\u8A18\u5F97\u518D\u78BA\u8A8D\u3002"})]})]}),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":o,onClick:x,children:v[a]})}),(0,e.jsx)("span",{className:"sr-only",role:"status",children:w[a]})]})]})}(0,g.createRoot)(document.getElementById("root")).render(h.default.createElement(s));
