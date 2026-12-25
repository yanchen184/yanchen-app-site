import{a as l}from"./c-7XDJBWLF.js";import{b as c}from"./c-57MNAJFG.js";import{a as s,b as n}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var f=i(s(),1),b=i(c(),1);var a=i(s(),1);var e=i(n(),1),p="\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5",u=`\u4EE5\u4E0B\u662F\u53F0\u5317\u9031\u672B\u53EF\u4EE5\u8003\u616E\u7684\u6D3B\u52D5\u985E\u578B\uFF0C\u51FA\u767C\u524D\u5EFA\u8B70\u5230\u5404\u5834\u5730\u5B98\u7DB2\u78BA\u8A8D\u6700\u65B0\u6642\u9593\u8207\u7968\u50F9\uFF1A

1. \u83EF\u5C71\u6587\u5275\u5712\u5340\uFF1A\u5E38\u6709\u5E02\u96C6\u3001\u5C55\u89BD\u8207\u8868\u6F14\u6D3B\u52D5\u3002
2. \u58EB\u6797\u5B98\u90B8\u8207\u58EB\u6797\u591C\u5E02\uFF1A\u767D\u5929\u901B\u6B77\u53F2\u666F\u9EDE\uFF0C\u665A\u4E0A\u5403\u5C0F\u5403\u3002
3. \u5927\u7A3B\u57D5\u78BC\u982D\u8207\u6CB3\u6FF1\u81EA\u884C\u8ECA\u9053\uFF1A\u9069\u5408\u6563\u6B65\u6216\u9A0E\u8ECA\u653E\u9B06\u3002
4. \u677E\u5C71\u6587\u5275\u5712\u5340\u8207\u4FE1\u7FA9\u5340\uFF1A\u53EF\u4EE5\u770B\u5C55\u3001\u901B\u8857\u6216\u770B\u6F14\u51FA\u3002
5. \u570B\u7236\u7D00\u5FF5\u9928\u8207\u5404\u5340\u5716\u66F8\u9928\uFF1A\u5E38\u6709\u8B1B\u5EA7\u8207\u89AA\u5B50\u6D3B\u52D5\u3002`,m=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .app {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #eef1f6;
    font-family: system-ui, -apple-system, "Microsoft JhengHei", sans-serif;
    padding: 24px;
  }
  .chat {
    width: 100%;
    max-width: 560px;
    height: 620px;
    display: flex;
    flex-direction: column;
    background: #ffffff;
    border-radius: 16px;
    box-shadow: 0 10px 30px rgba(20, 30, 60, 0.12);
    overflow: hidden;
  }
  .chat-header {
    padding: 16px 20px;
    font-weight: 600;
    color: #1f2937;
    border-bottom: 1px solid #e5e7eb;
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
  .avatar {
    flex: 0 0 64px;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #e0e7ff;
    color: #3730a3;
    font-weight: 700;
    overflow: hidden;
  }
  .bubble {
    max-width: 75%;
    padding: 12px 16px;
    border-radius: 14px;
    line-height: 1.6;
    white-space: pre-line;
    font-size: 15px;
  }
  .user-bubble {
    background: #2563eb;
    color: #ffffff;
    border-bottom-right-radius: 4px;
  }
  .ai-bubble {
    background: #f3f4f6;
    color: #111827;
    border-bottom-left-radius: 4px;
  }
  .footer {
    padding: 16px 20px;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: flex-end;
  }
  .go {
    padding: 10px 24px;
    border: none;
    border-radius: 999px;
    background: #2563eb;
    color: #ffffff;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
  }
  .go:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }
`;function o(){let[t,r]=(0,a.useState)("idle"),d=(0,a.useRef)(null);return(0,a.useEffect)(()=>()=>clearTimeout(d.current),[]),(0,e.jsxs)("div",{className:"app",children:[(0,e.jsx)("style",{children:m}),(0,e.jsxs)("div",{className:"chat",children:[(0,e.jsx)("header",{className:"chat-header",children:"AI \u52A9\u7406"}),(0,e.jsxs)("div",{className:"messages",children:[(0,e.jsx)("div",{className:"row user",children:(0,e.jsx)("div",{className:"bubble user-bubble",children:p})}),t==="thinking"&&(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("div",{className:"avatar",children:(0,e.jsx)(l,{state:"breathing",size:64,theme:"light","aria-label":"AI \u6B63\u5728\u601D\u8003"})}),(0,e.jsx)("div",{className:"bubble ai-bubble",role:"status",children:"\u601D\u8003\u4E2D\u2026"})]}),t==="done"&&(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("div",{className:"avatar",children:"AI"}),(0,e.jsx)("div",{className:"bubble ai-bubble",children:u})]})]}),(0,e.jsx)("div",{className:"footer",children:(0,e.jsx)("button",{type:"button","data-testid":"go",className:"go",onClick:()=>{t==="idle"&&(r("thinking"),d.current=setTimeout(()=>{r("done")},5e3))},disabled:t!=="idle",children:t==="idle"?"\u958B\u59CB":t==="thinking"?"\u601D\u8003\u4E2D\u2026":"\u5DF2\u5B8C\u6210"})})]})]})}(0,b.createRoot)(document.getElementById("root")).render(f.default.createElement(o));
