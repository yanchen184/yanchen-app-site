import{a as c}from"./c-7XDJBWLF.js";import{b as x}from"./c-57MNAJFG.js";import{a as d,b as p}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var g=n(d(),1),h=n(x(),1);var t=n(d(),1);var e=n(p(),1),f=5e3,m=[{when:"\u9031\u516D\u4E0A\u5348",title:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",detail:"\u770B\u82B1\u8349\u76C6\u683D\uFF0C\u9806\u8DEF\u8D70\u5230\u5C0D\u9762\u7684\u5927\u5B89\u68EE\u6797\u516C\u5712\u6563\u6B65\u3002"},{when:"\u9031\u516D\u4E0B\u5348",title:"\u677E\u5C71\u6587\u5275\u5712\u5340",detail:"\u5E38\u6709\u8A2D\u8A08\u5C55\u548C\u5E02\u96C6\uFF0C\u4E0B\u96E8\u5929\u4E5F\u9069\u5408\u3002"},{when:"\u9031\u65E5\u4E0A\u5348",title:"\u8C61\u5C71\u6B65\u9053",detail:"\u968E\u68AF\u4E0D\u9577\u4F46\u6709\u9EDE\u9661\uFF0C\u5C71\u4E0A\u53EF\u4EE5\u8FD1\u770B\u53F0\u5317 101\u3002"},{when:"\u9031\u65E5\u4E0B\u5348",title:"\u5927\u7A3B\u57D5\u8207\u8FEA\u5316\u8857",detail:"\u901B\u8001\u5C4B\u3001\u559D\u8336\uFF0C\u508D\u665A\u5230\u78BC\u982D\u770B\u5915\u967D\u3002"}],u=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: #e6ebea;
    color: #17211f;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
    font-size: 16px;
    line-height: 1.65;
    color-scheme: light;
  }

  .chat {
    width: 100%;
    max-width: 520px;
    height: min(700px, calc(100vh - 48px));
    height: min(700px, calc(100dvh - 48px));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fff;
    border-radius: 20px;
    box-shadow: 0 1px 2px rgb(23 50 45 / .08), 0 20px 48px -16px rgb(23 50 45 / .2);
  }

  .log {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 28px 24px 24px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .log:focus-visible { outline: 2px solid #17544a; outline-offset: -4px; border-radius: 20px; }

  .user {
    flex-shrink: 0;
    align-self: flex-end;
    max-width: 85%;
    margin: 0;
    padding: 10px 16px;
    background: #dcebe6;
    border-radius: 18px 18px 5px 18px;
  }

  .thinking {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 14px;
    color: #52615d;
    animation: enter .3s ease-out both;
  }
  .thinking canvas { display: block; flex-shrink: 0; }

  .answer { flex-shrink: 0; animation: enter .4s cubic-bezier(.2, .7, .3, 1) both; }
  .answer p { margin: 0; text-wrap: pretty; }
  .answer ul { list-style: none; margin: 18px 0; padding: 0; display: grid; gap: 16px; }
  .answer li { display: grid; grid-template-columns: 72px 1fr; column-gap: 12px; }
  .when { color: #52615d; font-size: 14px; line-height: 26px; }
  .answer strong { font-weight: 650; }
  .detail { display: block; color: #3d4b48; font-size: 15px; }

  .footer { flex-shrink: 0; padding: 16px 24px 24px; }
  .go {
    width: 100%;
    min-height: 48px;
    border: 0;
    border-radius: 14px;
    background: #17544a;
    color: #fff;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    transition: background-color .16s, color .16s, transform .12s;
  }
  .go:active:not([aria-disabled="true"]) { transform: scale(.985); }
  .go:focus-visible { outline: 2px solid #17544a; outline-offset: 3px; }
  .go[aria-disabled="true"] { background: #e8eeec; color: #52615d; cursor: default; }
  @media (hover: hover) {
    .go:hover:not([aria-disabled="true"]) { background: #10443b; }
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes enter {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: none; }
  }

  @media (max-width: 480px) {
    .page { padding: 12px; }
    .chat { height: calc(100vh - 24px); height: calc(100dvh - 24px); }
    .log { padding: 20px 18px; }
    .footer { padding: 12px 18px 18px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .thinking, .answer { animation: none; }
    .go { transition: none; }
  }
`,b={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D",done:"\u91CD\u65B0\u958B\u59CB"};function s(){let[i,l]=(0,t.useState)("idle"),r=(0,t.useRef)(null);(0,t.useEffect)(()=>{if(i!=="thinking")return;let a=setTimeout(()=>l("done"),f);return()=>clearTimeout(a)},[i]),(0,t.useEffect)(()=>{i!=="idle"&&r.current?.scrollIntoView({block:"nearest"})},[i]);let o=i==="thinking";return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:u}),(0,e.jsxs)("main",{className:"chat","aria-label":"AI \u5C0D\u8A71",children:[(0,e.jsxs)("div",{className:"log",role:"region","aria-label":"\u5C0D\u8A71\u5167\u5BB9",tabIndex:0,children:[(0,e.jsxs)("p",{className:"user",children:[(0,e.jsx)("span",{className:"sr-only",children:"\u4F60\u8AAA\uFF1A"}),"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"]}),o&&(0,e.jsxs)("div",{className:"thinking",ref:r,children:[(0,e.jsx)(c,{state:"searching",size:64,theme:"light","aria-label":"AI \u601D\u8003\u4E2D"}),(0,e.jsx)("span",{"aria-hidden":"true",children:"\u601D\u8003\u4E2D\u2026"})]}),i==="done"&&(0,e.jsxs)("article",{className:"answer",ref:r,"aria-label":"AI \u7684\u56DE\u7B54",children:[(0,e.jsx)("p",{children:"\u9019\u500B\u9031\u672B\u53EF\u4EE5\u9019\u6A23\u6392\uFF0C\u52D5\u975C\u5404\u534A\uFF0C\u4E5F\u80FD\u53EA\u6311\u5176\u4E2D\u4E00\u6BB5\uFF1A"}),(0,e.jsx)("ul",{children:m.map(a=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"when",children:a.when}),(0,e.jsxs)("div",{children:[(0,e.jsx)("strong",{children:a.title}),(0,e.jsx)("span",{className:"detail",children:a.detail})]})]},a.title))}),(0,e.jsx)("p",{children:"\u5C55\u89BD\u548C\u5E02\u96C6\u7684\u6A94\u671F\u6703\u8B8A\u52D5\uFF0C\u51FA\u9580\u524D\u8A18\u5F97\u770B\u4E00\u4E0B\u5B98\u65B9\u516C\u544A\u3002\u60F3\u5E36\u5C0F\u5B69\uFF0C\u6216\u53EA\u60F3\u5F85\u5728\u5BA4\u5167\u55CE\uFF1F\u6211\u53EF\u4EE5\u518D\u8ABF\u6574\u3002"})]})]}),(0,e.jsx)("div",{className:"footer",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":o,onClick:()=>{o||l("thinking")},children:b[i]})}),(0,e.jsxs)("div",{className:"sr-only",role:"status",children:[o&&"AI \u601D\u8003\u4E2D",i==="done"&&"AI \u5DF2\u56DE\u7B54"]})]})]})}(0,h.createRoot)(document.getElementById("root")).render(g.default.createElement(s));
