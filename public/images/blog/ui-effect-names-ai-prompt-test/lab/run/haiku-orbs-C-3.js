import{b as x}from"./c-57MNAJFG.js";import{a as p,b as f}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var l=a(p(),1),c=a(x(),1);var i=a(p(),1),e=a(f(),1),m="\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5",h=5e3,v=["\u597D\u7684\uFF0C\u4EE5\u4E0B\u662F\u5E7E\u500B\u9069\u5408\u9031\u672B\u53BB\u7684\u53F0\u5317\u6D3B\u52D5\u65B9\u5411\uFF1A","1. \u5927\u7A3B\u57D5\u6563\u6B65\uFF1A\u5F9E\u8FEA\u5316\u8857\u8001\u8857\u901B\u5230\u971E\u6D77\u57CE\u968D\u5EDF\uFF0C\u508D\u665A\u53EF\u4EE5\u5230\u78BC\u982D\u770B\u6CB3\u5CB8\u5915\u967D\u3002","2. \u83EF\u5C71\u6587\u5316\u5275\u610F\u5712\u5340\uFF1A\u5E38\u6709\u5C55\u89BD\u3001\u5E02\u96C6\u8207\u8868\u6F14\uFF0C\u9069\u5408\u534A\u65E5\u6216\u6574\u65E5\u5B89\u6392\u3002","3. \u58EB\u6797\u5B98\u90B8\u8207\u967D\u660E\u5C71\uFF1A\u4E0A\u5348\u53C3\u89C0\u5712\u5340\uFF0C\u4E0B\u5348\u5230\u967D\u660E\u5C71\u6B65\u9053\u8D70\u8D70\u3002","4. \u677E\u5C71\u6587\u5275\u5712\u5340\uFF1A\u5047\u65E5\u5E38\u6709\u5C0F\u578B\u5E02\u96C6\u8207\u85DD\u6587\u6D3B\u52D5\uFF0C\u4EA4\u901A\u4E5F\u65B9\u4FBF\u3002","\u63D0\u9192\uFF1A\u6D3B\u52D5\u5834\u6B21\u8207\u6642\u9593\u53EF\u80FD\u8B8A\u52D5\uFF0C\u51FA\u9580\u524D\u5EFA\u8B70\u5148\u67E5\u770B\u5404\u5834\u9928\u7684\u5B98\u65B9\u7DB2\u7AD9\u6216\u552E\u7968\u5E73\u53F0\u3002"],y=`
  * { box-sizing: border-box; }
  body { margin: 0; }

  .app {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: linear-gradient(160deg, #eef2ff 0%, #f8fafc 100%);
    font-family: "Microsoft JhengHei", "PingFang TC", system-ui, sans-serif;
    color: #1e293b;
  }

  .chat {
    width: 100%;
    max-width: 560px;
    background: #ffffff;
    border-radius: 20px;
    box-shadow: 0 10px 40px rgba(15, 23, 42, 0.08);
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .chat-title {
    font-size: 14px;
    color: #64748b;
    margin: 0;
    font-weight: 600;
    letter-spacing: 0.04em;
  }

  .row { display: flex; }
  .row.user { justify-content: flex-end; }
  .row.ai { justify-content: flex-start; }

  .bubble-user {
    max-width: 80%;
    background: #4f46e5;
    color: #ffffff;
    padding: 12px 16px;
    border-radius: 18px 18px 4px 18px;
    font-size: 15px;
    line-height: 1.6;
  }

  .bubble-ai {
    max-width: 90%;
    background: #f1f5f9;
    color: #1e293b;
    padding: 14px 16px;
    border-radius: 18px 18px 18px 4px;
    font-size: 15px;
    line-height: 1.7;
  }

  .bubble-ai p { margin: 0 0 8px; }
  .bubble-ai p:last-child { margin-bottom: 0; }

  .thinking {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 10px 16px;
    background: #f1f5f9;
    border-radius: 18px 18px 18px 4px;
    color: #475569;
    font-size: 15px;
  }

  .orbs {
    position: relative;
    width: 64px;
    height: 64px;
    flex: 0 0 64px;
  }

  .orbs-ring {
    position: absolute;
    inset: 0;
    animation: orbs-spin 9s linear infinite;
  }

  .orb {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 18px;
    height: 18px;
    margin: -9px 0 0 -9px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #ffffff 0%, #a5b4fc 35%, #6366f1 100%);
    box-shadow: 0 0 10px rgba(99, 102, 241, 0.45);
  }

  @keyframes orbs-spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .orbs-ring { animation-duration: 24s; }
  }

  .actions { display: flex; justify-content: flex-start; }

  .go {
    border: none;
    border-radius: 999px;
    padding: 10px 22px;
    font-size: 15px;
    font-weight: 600;
    color: #ffffff;
    background: #4f46e5;
    cursor: pointer;
    transition: background 0.2s, transform 0.1s, opacity 0.2s;
    font-family: inherit;
  }
  .go:hover:not(:disabled) { background: #4338ca; }
  .go:active:not(:disabled) { transform: scale(0.97); }
  .go:disabled { opacity: 0.5; cursor: not-allowed; }
  .go:focus-visible { outline: 3px solid #a5b4fc; outline-offset: 2px; }
`;function k(){return(0,e.jsx)("div",{className:"orbs","aria-hidden":"true",children:(0,e.jsx)("div",{className:"orbs-ring",children:[0,120,240].map(t=>(0,e.jsx)("span",{className:"orb",style:{transform:`rotate(${t}deg) translateY(-23px)`}},t))})})}function r(){let[o,t]=(0,i.useState)("idle"),n=(0,i.useRef)(null);(0,i.useEffect)(()=>()=>clearTimeout(n.current),[]);let b=()=>{o!=="thinking"&&(clearTimeout(n.current),t("thinking"),n.current=setTimeout(()=>{t("done")},h))},s=o==="thinking",d=o==="done";return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:y}),(0,e.jsx)("div",{className:"app",children:(0,e.jsxs)("main",{className:"chat",children:[(0,e.jsx)("h1",{className:"chat-title",children:"AI \u52A9\u7406"}),(0,e.jsx)("div",{className:"row user",children:(0,e.jsx)("div",{className:"bubble-user",children:m})}),s&&(0,e.jsx)("div",{className:"row ai",role:"status","aria-live":"polite",children:(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(k,{}),(0,e.jsx)("span",{children:"AI \u6B63\u5728\u601D\u8003\u4E2D\u2026"})]})}),d&&(0,e.jsx)("div",{className:"row ai",children:(0,e.jsx)("div",{className:"bubble-ai",children:v.map((u,g)=>(0,e.jsx)("p",{children:u},g))})}),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{type:"button","data-testid":"go",className:"go",onClick:b,disabled:s,children:d?"\u91CD\u65B0\u958B\u59CB":"\u958B\u59CB"})})]})})]})}(0,c.createRoot)(document.getElementById("root")).render(l.default.createElement(r));
