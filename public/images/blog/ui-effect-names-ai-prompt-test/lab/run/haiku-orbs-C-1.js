import{b as m}from"./c-57MNAJFG.js";import{a as l,b as f}from"./c-K5K75P3W.js";import{b as t}from"./c-427Z5ASM.js";var b=t(l(),1),c=t(m(),1);var a=t(l(),1),e=t(f(),1),g="\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5",u=["\u4EE5\u4E0B\u662F\u53F0\u5317\u9019\u500B\u9031\u672B\uFF0812/26\u201327\uFF09\u53EF\u4EE5\u53C3\u8003\u7684\u6D3B\u52D5\u65B9\u5411\uFF1A","","1. \u83EF\u5C71\u6587\u5316\u5275\u610F\u5712\u5340\uFF1A\u5E38\u6709\u5C55\u89BD\u3001\u5E02\u96C6\u8207\u8868\u6F14\uFF0C\u9069\u5408\u901B\u534A\u5929\u3002","2. \u5927\u7A3B\u57D5\u78BC\u982D\u8207\u8FEA\u5316\u8857\uFF1A\u6563\u6B65\u8001\u8857\u3001\u62CD\u7167\uFF0C\u9806\u4FBF\u5403\u9EDE\u5FC3\u3002","3. \u53F0\u5317\u7576\u4EE3\u85DD\u8853\u9928\u6216\u677E\u5C71\u6587\u5275\u5712\u5340\uFF1A\u627E\u627E\u7576\u671F\u5C55\u89BD\u8207\u5DE5\u4F5C\u574A\u3002","4. \u58EB\u6797\u591C\u5E02\u6216\u5BE7\u590F\u591C\u5E02\uFF1A\u508D\u665A\u958B\u59CB\u901B\u7F8E\u98DF\uFF0C\u4EBA\u6F6E\u8F03\u591A\u53EF\u4EE5\u65E9\u9EDE\u53BB\u3002","5. \u8C61\u5C71\u6216\u967D\u660E\u5C71\u6B65\u9053\uFF1A\u5929\u6C23\u597D\u7684\u8A71\u53EF\u4EE5\u770B\u57CE\u5E02\u591C\u666F\u3002","","\u5BE6\u969B\u958B\u653E\u6642\u9593\u8207\u6D3B\u52D5\u5167\u5BB9\u8ACB\u4EE5\u5404\u5834\u9928\u5B98\u65B9\u516C\u544A\u70BA\u6E96\u3002"].join(`
`);function x(){return(0,e.jsxs)("div",{className:"orbs","aria-hidden":"true",children:[(0,e.jsx)("span",{className:"orb orb-1"}),(0,e.jsx)("span",{className:"orb orb-2"}),(0,e.jsx)("span",{className:"orb orb-3"})]})}function o(){let[i,n]=(0,a.useState)("idle"),r=(0,a.useRef)(null),p=()=>{i!=="thinking"&&(clearTimeout(r.current),n("thinking"),r.current=setTimeout(()=>n("done"),5e3))};(0,a.useEffect)(()=>()=>clearTimeout(r.current),[]);let s=i==="thinking",d=i==="done";return(0,e.jsxs)("div",{className:"app",children:[(0,e.jsx)("style",{children:h}),(0,e.jsxs)("div",{className:"chat",children:[(0,e.jsx)("header",{className:"chat-header",children:"AI \u52A9\u7406"}),(0,e.jsxs)("div",{className:"messages",children:[(0,e.jsx)("div",{className:"msg user",children:(0,e.jsx)("div",{className:"bubble user-bubble",children:g})}),s&&(0,e.jsx)("div",{className:"msg ai",children:(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(x,{}),(0,e.jsx)("span",{className:"thinking-text",children:"AI \u6B63\u5728\u601D\u8003\u4E2D\u2026"})]})}),d&&(0,e.jsx)("div",{className:"msg ai",children:(0,e.jsx)("div",{className:"bubble ai-bubble",children:u})})]}),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{"data-testid":"go",className:"go-btn",onClick:p,disabled:s,children:d?"\u91CD\u65B0\u958B\u59CB":"\u958B\u59CB"})})]})]})}var h=`
  * { box-sizing: border-box; }

  html, body, #root { margin: 0; height: 100%; }

  .app {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: linear-gradient(135deg, #0f172a, #1e1b4b);
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
    color: #e2e8f0;
  }

  .chat {
    width: 100%;
    max-width: 560px;
    height: 620px;
    display: flex;
    flex-direction: column;
    background: rgba(15, 23, 42, 0.75);
    border: 1px solid rgba(148, 163, 184, 0.2);
    border-radius: 20px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
    overflow: hidden;
  }

  .chat-header {
    padding: 16px 20px;
    font-weight: 600;
    border-bottom: 1px solid rgba(148, 163, 184, 0.15);
  }

  .messages {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .msg { display: flex; }
  .msg.user { justify-content: flex-end; }
  .msg.ai { justify-content: flex-start; }

  .bubble {
    max-width: 85%;
    padding: 12px 16px;
    border-radius: 16px;
    line-height: 1.6;
    white-space: pre-line;
    animation: fadeIn 0.4s ease;
  }

  .user-bubble {
    background: #4f46e5;
    color: #fff;
    border-bottom-right-radius: 4px;
  }

  .ai-bubble {
    background: rgba(51, 65, 85, 0.7);
    border-bottom-left-radius: 4px;
  }

  /* Thinking state */
  .thinking {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 8px 12px;
    animation: fadeIn 0.3s ease;
  }

  .thinking-text {
    color: #94a3b8;
    font-size: 14px;
  }

  .orbs {
    position: relative;
    width: 64px;
    height: 64px;
    flex: 0 0 64px;
    animation: spin 10s linear infinite;
  }

  .orb {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 20px;
    height: 20px;
    margin: -10px 0 0 -10px;
    border-radius: 50%;
    filter: blur(0.5px);
    box-shadow: 0 0 12px rgba(255, 255, 255, 0.25);
    animation: breathe 3.2s ease-in-out infinite alternate;
  }

  .orb-1 {
    background: radial-gradient(circle at 30% 30%, #ffffff, #7c9cff 65%);
    transform: rotate(0deg) translateY(-22px);
  }

  .orb-2 {
    background: radial-gradient(circle at 30% 30%, #ffffff, #a78bfa 65%);
    transform: rotate(120deg) translateY(-22px);
    animation-delay: -1s;
  }

  .orb-3 {
    background: radial-gradient(circle at 30% 30%, #ffffff, #5eead4 65%);
    transform: rotate(240deg) translateY(-22px);
    animation-delay: -2s;
  }

  .actions {
    padding: 16px 20px;
    border-top: 1px solid rgba(148, 163, 184, 0.15);
    display: flex;
    justify-content: flex-end;
  }

  .go-btn {
    padding: 10px 24px;
    border: none;
    border-radius: 999px;
    background: #6366f1;
    color: #fff;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s, transform 0.1s;
  }

  .go-btn:hover:not(:disabled) { background: #4f46e5; }
  .go-btn:active:not(:disabled) { transform: scale(0.97); }
  .go-btn:disabled {
    background: #475569;
    color: #cbd5e1;
    cursor: not-allowed;
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @keyframes breathe {
    from { opacity: 0.55; }
    to { opacity: 1; }
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @media (prefers-reduced-motion: reduce) {
    .orbs, .orb { animation-duration: 20s; }
  }
`;(0,c.createRoot)(document.getElementById("root")).render(b.default.createElement(o));
