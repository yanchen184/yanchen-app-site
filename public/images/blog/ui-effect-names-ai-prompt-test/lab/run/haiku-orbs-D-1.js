import{a as n}from"./c-7XDJBWLF.js";import{b as p}from"./c-57MNAJFG.js";import{a as s,b as d}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var l=a(s(),1),f=a(p(),1);var i=a(s(),1);var e=a(d(),1),m=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .app {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 24px;
    background: linear-gradient(135deg, #eef2ff, #f8fafc);
    font-family: system-ui, -apple-system, "Microsoft JhengHei", sans-serif;
    color: #1e293b;
  }
  .chat {
    width: 100%;
    max-width: 640px;
    background: #fff;
    border-radius: 20px;
    box-shadow: 0 10px 40px rgba(15, 23, 42, 0.12);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    height: 620px;
  }
  .chat-header {
    padding: 16px 20px;
    border-bottom: 1px solid #e2e8f0;
    font-weight: 600;
  }
  .messages {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .row { display: flex; gap: 12px; align-items: flex-start; }
  .row.user { justify-content: flex-end; }
  .bubble {
    max-width: 80%;
    padding: 12px 16px;
    border-radius: 16px;
    line-height: 1.6;
    white-space: pre-wrap;
    animation: fadeIn 0.4s ease;
  }
  .user .bubble {
    background: #4f46e5;
    color: #fff;
    border-bottom-right-radius: 4px;
  }
  .ai .bubble {
    background: #f1f5f9;
    color: #1e293b;
    border-bottom-left-radius: 4px;
  }
  .avatar {
    width: 64px;
    height: 64px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .thinking-text {
    font-size: 14px;
    color: #64748b;
    padding-top: 22px;
  }
  .footer {
    padding: 16px 20px;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: center;
  }
  .go {
    padding: 12px 28px;
    border: none;
    border-radius: 999px;
    background: #4f46e5;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.1s, background 0.2s;
  }
  .go:hover:not(:disabled) { background: #4338ca; }
  .go:active:not(:disabled) { transform: scale(0.97); }
  .go:disabled { background: #94a3b8; cursor: not-allowed; }
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }
`,b="\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5",g=`\u4EE5\u4E0B\u662F\u4E00\u4E9B\u9069\u5408\u53F0\u5317\u9031\u672B\u7684\u6D3B\u52D5\u5EFA\u8B70\uFF1A

1. \u967D\u660E\u5C71\u6216\u8C61\u5C71\u6B65\u9053\uFF1A\u9069\u5408\u770B\u57CE\u5E02\u666F\u8272\uFF0C\u6625\u5929\u53EF\u4EE5\u8CDE\u82B1\u3002
2. \u83EF\u5C71\u6587\u5275\u5712\u5340\u3001\u677E\u5C71\u6587\u5275\u5712\u5340\uFF1A\u901B\u5C55\u89BD\u3001\u5E02\u96C6\u8207\u6587\u5275\u5E97\u5BB6\u3002
3. \u5927\u7A3B\u57D5\u78BC\u982D\u8207\u6CB3\u6FF1\u81EA\u884C\u8ECA\u9053\uFF1A\u508D\u665A\u6563\u6B65\u6216\u9A0E\u8ECA\u5F88\u8212\u670D\u3002
4. \u58EB\u6797\u3001\u9952\u6CB3\u8857\u591C\u5E02\uFF1A\u5C0F\u5403\u9078\u64C7\u591A\uFF0C\u9069\u5408\u665A\u4E0A\u901B\u3002
5. \u5317\u6295\u6EAB\u6CC9\u535A\u7269\u9928\u8207\u5730\u71B1\u8C37\uFF1A\u53EF\u4EE5\u5B89\u6392\u4E00\u8D9F\u6CE1\u6E6F\u884C\u7A0B\u3002

\u63D0\u9192\uFF1A\u6D3B\u52D5\u6642\u9593\u8207\u958B\u653E\u72C0\u6CC1\u6703\u8B8A\u52D5\uFF0C\u51FA\u767C\u524D\u5EFA\u8B70\u5230\u5404\u5834\u9928\u6216\u53F0\u5317\u5E02\u653F\u5E9C\u89C0\u5149\u7DB2\u7AD9\u78BA\u8A8D\u6700\u65B0\u8CC7\u8A0A\u3002`;function o(){let[t,r]=(0,i.useState)("idle");return(0,i.useEffect)(()=>{if(t!=="thinking")return;let c=setTimeout(()=>r("done"),5e3);return()=>clearTimeout(c)},[t]),(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:m}),(0,e.jsx)("div",{className:"app",children:(0,e.jsxs)("div",{className:"chat",children:[(0,e.jsx)("div",{className:"chat-header",children:"AI \u52A9\u7406"}),(0,e.jsxs)("div",{className:"messages",children:[(0,e.jsx)("div",{className:"row user",children:(0,e.jsx)("div",{className:"bubble",children:b})}),t==="thinking"&&(0,e.jsxs)("div",{className:"row ai",children:[(0,e.jsx)("div",{className:"avatar",children:(0,e.jsx)(n,{state:"searching",size:64})}),(0,e.jsx)("div",{className:"thinking-text",children:"\u601D\u8003\u4E2D\u2026"})]}),t==="done"&&(0,e.jsxs)("div",{className:"row ai",children:[(0,e.jsx)("div",{className:"avatar"}),(0,e.jsx)("div",{className:"bubble",children:g})]})]}),(0,e.jsx)("div",{className:"footer",children:(0,e.jsx)("button",{"data-testid":"go",className:"go",onClick:()=>{t==="idle"&&r("thinking")},disabled:t!=="idle",children:t==="idle"?"\u958B\u59CB":t==="thinking"?"\u601D\u8003\u4E2D\u2026":"\u5DF2\u5B8C\u6210"})})]})})]})}(0,f.createRoot)(document.getElementById("root")).render(l.default.createElement(o));
