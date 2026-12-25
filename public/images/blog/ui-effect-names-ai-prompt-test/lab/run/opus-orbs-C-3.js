import{a as h}from"./c-7XDJBWLF.js";import{b as f}from"./c-57MNAJFG.js";import{a as d,b as l}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var g=n(d(),1),x=n(f(),1);var t=n(d(),1);var e=n(l(),1),u=5e3,b=[{name:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02\u3001\u7389\u5E02",text:"\u53EA\u5728\u9031\u672B\u71DF\u696D\uFF0C\u5169\u500B\u5E02\u96C6\u76F8\u9130\uFF0C\u9069\u5408\u65E9\u4E0A\u6162\u6162\u901B\u3002"},{name:"\u677E\u5C71\u6587\u5275\u5712\u5340",text:"\u5E38\u6709\u8A2D\u8A08\u5C55\u548C\u5E02\u96C6\uFF0C\u4E0B\u96E8\u5929\u4E5F\u80FD\u5F85\u4E0A\u4E00\u500B\u4E0B\u5348\u3002"},{name:"\u8C61\u5C71\u6B65\u9053",text:"\u508D\u665A\u4E0A\u5C71\uFF0C\u53EF\u4EE5\u770B\u5915\u967D\uFF0C\u4E5F\u80FD\u770B\u5230\u53F0\u5317 101 \u4EAE\u71C8\u3002\u968E\u68AF\u8F03\u591A\uFF0C\u8A18\u5F97\u7A7F\u597D\u8D70\u7684\u978B\u3002"}],w=`
  html, body, #root { height: 100%; margin: 0; }

  .chat-page {
    box-sizing: border-box;
    min-height: 100%;
    height: 100dvh;
    padding: 24px;
    display: grid;
    place-items: center;
    background: #e6ebef;
    color: #17212b;
    color-scheme: light;
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    font-size: 16px;
    line-height: 1.7;
  }
  .chat-page *, .chat-page *::before, .chat-page *::after { box-sizing: border-box; }

  .chat-window {
    width: 100%;
    max-width: 560px;
    height: 100%;
    max-height: 680px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fff;
    border-radius: 20px;
    box-shadow: 0 1px 2px rgb(23 33 43 / 8%), 0 20px 48px -16px rgb(23 33 43 / 20%);
  }

  .chat-log {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 28px 28px 16px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .chat-log:focus-visible { outline: 2px solid #2f6690; outline-offset: -4px; border-radius: 20px; }

  .chat-user {
    align-self: flex-end;
    flex-shrink: 0;
    max-width: 85%;
    margin: 0;
    padding: 10px 16px;
    background: #dce9f3;
    border-radius: 16px 16px 4px 16px;
    overflow-wrap: anywhere;
  }

  .chat-thinking {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-shrink: 0;
    animation: chat-in 240ms ease-out;
  }
  .chat-thinking canvas { display: block; flex-shrink: 0; }
  .chat-thinking span { color: #4b5a67; }

  .chat-answer { flex-shrink: 0; animation: chat-in 320ms ease-out; }
  .chat-answer p { margin: 0; }
  .chat-answer ul {
    list-style: none;
    margin: 16px 0;
    padding: 0;
    display: grid;
    gap: 14px;
  }
  .chat-answer strong { display: block; font-weight: 600; }
  .chat-answer li span { color: #4b5a67; }

  .chat-actions { padding: 12px 28px 28px; }
  .chat-go {
    width: 100%;
    min-height: 48px;
    padding: 10px 20px;
    border: 0;
    border-radius: 12px;
    background: #17212b;
    color: #fff;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 150ms ease;
  }
  .chat-go:hover { background: #2c3b49; }
  .chat-go:active { background: #0b1218; }
  .chat-go:focus-visible { outline: 2px solid #2f6690; outline-offset: 3px; }
  .chat-go[aria-disabled="true"] { background: #e6ebef; color: #566471; cursor: default; }

  .chat-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes chat-in {
    from { opacity: 0; transform: translateY(6px); }
  }

  @media (max-width: 480px) {
    .chat-page { padding: 12px; }
    .chat-log { padding: 20px 20px 12px; }
    .chat-actions { padding: 12px 20px 20px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .chat-thinking, .chat-answer { animation: none; }
    .chat-go { transition: none; }
  }
`;function s(){let[o,c]=(0,t.useState)("idle"),p=(0,t.useRef)(null),a=o==="thinking",r=o==="done";(0,t.useEffect)(()=>{if(!a)return;let i=setTimeout(()=>c("done"),u);return()=>clearTimeout(i)},[a]),(0,t.useEffect)(()=>{o!=="idle"&&p.current?.querySelector("[data-reply]")?.scrollIntoView({block:"nearest"})},[o]);let m=()=>{a||c("thinking")};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:w}),(0,e.jsx)("main",{className:"chat-page",children:(0,e.jsxs)("section",{className:"chat-window","aria-label":"AI \u5C0D\u8A71",children:[(0,e.jsxs)("div",{className:"chat-log",ref:p,tabIndex:0,role:"region","aria-label":"\u5C0D\u8A71\u5167\u5BB9",children:[(0,e.jsxs)("p",{className:"chat-user",children:[(0,e.jsx)("span",{className:"chat-sr",children:"\u4F60\u8AAA\uFF1A"}),"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"]}),a&&(0,e.jsxs)("div",{className:"chat-thinking","data-reply":!0,children:[(0,e.jsx)(h,{state:"searching",size:64,speed:.6,theme:"light","aria-hidden":"true"}),(0,e.jsx)("span",{children:"\u6B63\u5728\u60F3\u9069\u5408\u9031\u672B\u7684\u53BB\u8655\u2026"})]}),r&&(0,e.jsxs)("div",{className:"chat-answer","data-reply":!0,children:[(0,e.jsx)("p",{children:"\u9019\u500B\u9031\u672B\u53EF\u4EE5\u5F9E\u9019\u4E09\u500B\u5730\u65B9\u6311\uFF1A"}),(0,e.jsx)("ul",{children:b.map(i=>(0,e.jsxs)("li",{children:[(0,e.jsx)("strong",{children:i.name}),(0,e.jsx)("span",{children:i.text})]},i.name))}),(0,e.jsx)("p",{children:"\u60F3\u6392\u6210\u4E00\u5929\u7684\u8A71\uFF0C\u65E9\u4E0A\u901B\u82B1\u5E02\uFF0C\u4E0B\u5348\u770B\u5C55\uFF0C\u508D\u665A\u518D\u4E0A\u8C61\u5C71\u3002\u51FA\u767C\u524D\u8A18\u5F97\u78BA\u8A8D\u7576\u9031\u7684\u5C55\u89BD\u548C\u71DF\u696D\u6642\u9593\u3002"})]})]}),(0,e.jsxs)("div",{className:"chat-sr",role:"status",children:[a&&"AI \u6B63\u5728\u601D\u8003",r&&"AI \u5DF2\u56DE\u7B54"]}),(0,e.jsx)("div",{className:"chat-actions",children:(0,e.jsx)("button",{type:"button",className:"chat-go","data-testid":"go","aria-disabled":a,onClick:m,children:a?"\u601D\u8003\u4E2D":r?"\u518D\u554F\u4E00\u6B21":"\u958B\u59CB"})})]})})]})}(0,x.createRoot)(document.getElementById("root")).render(g.default.createElement(s));
