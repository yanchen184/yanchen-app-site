import{a as c}from"./c-7XDJBWLF.js";import{b as f}from"./c-57MNAJFG.js";import{a as p,b as l}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var h=o(p(),1),g=o(f(),1);var n=o(p(),1);var e=o(l(),1),m=5e3,u=[{when:"\u9031\u516D\u4E0B\u5348",title:"\u83EF\u5C711914\u6587\u5275\u5712\u5340",text:"\u8001\u9152\u5EE0\u6539\u5EFA\u7684\u5C55\u6F14\u7A7A\u9593\uFF0C\u5E38\u6709\u5C55\u89BD\u3001\u5E02\u96C6\u548C\u96FB\u5F71\uFF0C\u4E0B\u96E8\u5929\u4E5F\u9069\u5408\u3002"},{when:"\u9031\u516D\u508D\u665A",title:"\u5927\u7A3B\u57D5\u6563\u6B65",text:"\u5148\u901B\u8FEA\u5316\u8857\u7684\u8001\u5C4B\u8207\u5C0F\u5E97\uFF0C\u518D\u8D70\u5230\u78BC\u982D\u770B\u5915\u967D\u3001\u5403\u9EDE\u6771\u897F\u3002"},{when:"\u9031\u65E5\u4E0A\u5348",title:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",text:"\u53EA\u5728\u5047\u65E5\u64FA\u6524\uFF0C\u901B\u5B8C\u53EF\u4EE5\u6B65\u884C\u5230\u5927\u5B89\u68EE\u6797\u516C\u5712\u4F11\u606F\u3002"}],b=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: #e4e9e8;
    color: #18211f;
    color-scheme: light;
    font-family: system-ui, -apple-system, "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif;
    font-size: 16px;
    line-height: 1.65;
  }

  .chat {
    width: 100%;
    max-width: 520px;
    height: min(660px, calc(100dvh - 48px));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fff;
    border-radius: 20px;
    box-shadow: 0 1px 2px rgb(24 50 44 / .08), 0 20px 48px -16px rgb(24 50 44 / .22);
  }

  .chat-head {
    flex: none;
    padding: 16px 24px;
    border-bottom: 1px solid #e7ecea;
  }
  .chat-head h1 { margin: 0; font-size: 16px; font-weight: 600; }

  .log {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 24px;
  }
  .log:focus-visible { outline: 2px solid #17604f; outline-offset: -4px; }

  .user {
    width: fit-content;
    max-width: 85%;
    margin: 0 0 24px auto;
    padding: 10px 16px;
    background: #dcebe5;
    border-radius: 18px 18px 5px 18px;
  }

  .thinking {
    display: flex;
    align-items: center;
    gap: 14px;
    color: #4c5b57;
    animation: appear .25s ease-out;
  }
  .thinking canvas { flex: none; }
  .thinking p { margin: 0; }

  .answer { animation: appear .4s cubic-bezier(.2, .7, .2, 1); }
  .answer p { margin: 0; }
  .answer ul { list-style: none; margin: 16px 0; padding: 0; }
  .answer li {
    display: grid;
    grid-template-columns: 72px 1fr;
    gap: 12px;
    padding: 12px 0;
    border-top: 1px solid #e7ecea;
  }
  .answer li:last-child { border-bottom: 1px solid #e7ecea; }
  .when { font-size: 14px; line-height: 26px; color: #17604f; }
  .answer strong { font-weight: 600; }
  .answer li p { font-size: 15px; color: #4c5b57; }

  .chat-foot { flex: none; padding: 16px 24px 24px; }

  .go {
    width: 100%;
    min-height: 48px;
    padding: 10px 20px;
    border: 0;
    border-radius: 12px;
    background: #17604f;
    color: #fff;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    transition: background-color .15s, color .15s, transform .1s;
  }
  .go:hover { background: #114c3f; }
  .go:active { transform: scale(.985); }
  .go:focus-visible { outline: 2px solid #17604f; outline-offset: 3px; }
  .go[aria-disabled="true"] {
    background: #e7ecea;
    color: #5a6864;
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

  @keyframes appear {
    from { opacity: 0; transform: translateY(6px); }
  }

  @media (max-width: 560px) {
    .page { padding: 0; }
    .chat { height: 100vh; height: 100dvh; border-radius: 0; box-shadow: none; }
    .chat-head { padding: 14px 20px; }
    .log { padding: 20px; }
    .chat-foot { padding: 12px 20px max(20px, env(safe-area-inset-bottom)); }
  }

  @media (prefers-reduced-motion: reduce) {
    .thinking, .answer { animation: none; }
    .go { transition: none; }
    .go:active { transform: none; }
  }
`;function s(){let[i,d]=(0,n.useState)("idle"),t=i==="thinking";(0,n.useEffect)(()=>{if(!t)return;let a=setTimeout(()=>d("done"),m);return()=>clearTimeout(a)},[t]);let x=()=>{t||d("thinking")},r="";return t&&(r="\u6B63\u5728\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"),i==="done"&&(r="\u56DE\u7B54\u5DF2\u5B8C\u6210"),(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:b}),(0,e.jsxs)("section",{className:"chat","aria-labelledby":"chat-title",children:[(0,e.jsx)("header",{className:"chat-head",children:(0,e.jsx)("h1",{id:"chat-title",children:"AI \u52A9\u7406"})}),(0,e.jsxs)("div",{className:"log",tabIndex:0,role:"region","aria-label":"\u5C0D\u8A71\u5167\u5BB9","aria-busy":t,children:[(0,e.jsxs)("div",{className:"user",children:[(0,e.jsx)("span",{className:"sr-only",children:"\u4F60\u8AAA\uFF1A"}),"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"]}),t&&(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(c,{state:"searching",size:64,theme:"light","aria-hidden":"true"}),(0,e.jsx)("p",{children:"\u6B63\u5728\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5\u2026"})]}),i==="done"&&(0,e.jsxs)("article",{className:"answer","aria-label":"AI \u52A9\u7406\u7684\u56DE\u7B54",children:[(0,e.jsx)("p",{children:"\u9019\u500B\u9031\u672B\u53EF\u4EE5\u9019\u6A23\u6392\uFF0C\u4E09\u500B\u5730\u65B9\u90FD\u4E0D\u7528\u8D95\uFF1A"}),(0,e.jsx)("ul",{children:u.map(a=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"when",children:a.when}),(0,e.jsxs)("div",{children:[(0,e.jsx)("strong",{children:a.title}),(0,e.jsx)("p",{children:a.text})]})]},a.title))}),(0,e.jsx)("p",{children:"\u6A94\u671F\u548C\u71DF\u696D\u6642\u9593\u53EF\u80FD\u6703\u8B8A\u52D5\uFF0C\u51FA\u767C\u524D\u8A18\u5F97\u5148\u67E5\u5B98\u65B9\u516C\u544A\u3002"})]})]}),(0,e.jsx)("footer",{className:"chat-foot",children:(0,e.jsxs)("button",{type:"button",className:"go","data-testid":"go",onClick:x,"aria-disabled":t,children:[i==="idle"&&"\u958B\u59CB",t&&"\u601D\u8003\u4E2D",i==="done"&&"\u91CD\u65B0\u958B\u59CB"]})}),(0,e.jsx)("div",{className:"sr-only",role:"status",children:r})]})]})}(0,g.createRoot)(document.getElementById("root")).render(h.default.createElement(s));
