import{a as d}from"./c-7XDJBWLF.js";import{b as p}from"./c-57MNAJFG.js";import{a as n,b as r}from"./c-K5K75P3W.js";import{b as t}from"./c-427Z5ASM.js";var f=t(n(),1),l=t(p(),1);var a=t(n(),1);var e=t(r(),1),b=5e3,g=`\u4EE5\u4E0B\u662F\u53F0\u5317\u9031\u672B\u53EF\u4EE5\u8003\u616E\u7684\u6D3B\u52D5\u65B9\u5411\uFF1A

1. \u83EF\u5C71\u6587\u5275\u5712\u5340\uFF1A\u5E38\u6709\u5C55\u89BD\u8207\u5E02\u96C6\uFF0C\u9069\u5408\u559C\u6B61\u6587\u5275\u7684\u4EBA\u3002
2. \u5927\u7A3B\u57D5\u8207\u8FEA\u5316\u8857\uFF1A\u6563\u6B65\u770B\u8001\u5EFA\u7BC9\uFF0C\u9806\u9053\u5403\u9EDE\u5FC3\u3002
3. \u58EB\u6797\u5B98\u90B8\u8207\u58EB\u6797\u591C\u5E02\uFF1A\u767D\u5929\u53C3\u89C0\uFF0C\u508D\u665A\u901B\u591C\u5E02\u3002
4. \u967D\u660E\u5C71\u570B\u5BB6\u516C\u5712\uFF1A\u9069\u5408\u8E0F\u9752\uFF0C\u5047\u65E5\u8ECA\u591A\uFF0C\u5EFA\u8B70\u63D0\u65E9\u51FA\u767C\u3002
5. \u570B\u7ACB\u6545\u5BAE\u535A\u7269\u9662\u3001\u53F0\u5317\u5E02\u7ACB\u7F8E\u8853\u9928\uFF1A\u5BA4\u5167\u884C\u7A0B\uFF0C\u96E8\u5929\u4E5F\u9069\u5408\u3002

\u63D0\u793A\uFF1A\u6D3B\u52D5\u5167\u5BB9\u8207\u958B\u653E\u6642\u9593\u5E38\u6709\u8B8A\u52D5\uFF0C\u51FA\u767C\u524D\u5EFA\u8B70\u5230\u5B98\u65B9\u7DB2\u7AD9\u6216\u6D3B\u52D5\u5E73\u53F0\u518D\u78BA\u8A8D\u3002`,m=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #eef2f7;
    font-family: system-ui, -apple-system, "Microsoft JhengHei", "PingFang TC", sans-serif;
    padding: 24px;
  }
  .chat {
    width: 100%;
    max-width: 560px;
    background: #ffffff;
    border-radius: 16px;
    box-shadow: 0 8px 30px rgba(15, 23, 42, 0.12);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .chat-header {
    padding: 16px 20px;
    font-weight: 600;
    color: #0f172a;
    border-bottom: 1px solid #e2e8f0;
  }
  .messages {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-height: 320px;
  }
  .row {
    display: flex;
    gap: 10px;
    align-items: flex-start;
  }
  .row.user { justify-content: flex-end; }
  .bubble {
    max-width: 80%;
    padding: 12px 16px;
    border-radius: 14px;
    line-height: 1.6;
    white-space: pre-line;
    font-size: 15px;
    color: #0f172a;
  }
  .user-bubble {
    background: #2563eb;
    color: #ffffff;
    border-bottom-right-radius: 4px;
  }
  .ai-bubble {
    background: #f1f5f9;
    border-bottom-left-radius: 4px;
  }
  .avatar {
    flex-shrink: 0;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #0f172a;
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 700;
  }
  .thinking {
    display: flex;
    align-items: center;
    gap: 12px;
    color: #475569;
    font-size: 14px;
  }
  .go-wrap {
    display: flex;
    justify-content: flex-end;
  }
  .go-btn {
    padding: 10px 22px;
    border: none;
    border-radius: 999px;
    background: #0f172a;
    color: #ffffff;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s, transform 0.1s;
  }
  .go-btn:hover { background: #1e293b; }
  .go-btn:active { transform: scale(0.97); }
  .go-btn:focus-visible { outline: 3px solid #93c5fd; outline-offset: 2px; }
  .go-btn:disabled { opacity: 0.5; cursor: not-allowed; }
`;function o(){let[i,s]=(0,a.useState)("idle");return(0,a.useEffect)(()=>{if(i!=="thinking")return;let c=setTimeout(()=>s("done"),b);return()=>clearTimeout(c)},[i]),(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:m}),(0,e.jsx)("div",{className:"page",children:(0,e.jsxs)("div",{className:"chat",children:[(0,e.jsx)("div",{className:"chat-header",children:"AI \u52A9\u7406"}),(0,e.jsxs)("div",{className:"messages",children:[(0,e.jsx)("div",{className:"row user",children:(0,e.jsx)("div",{className:"bubble user-bubble",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"})}),i==="idle"&&(0,e.jsx)("div",{className:"go-wrap",children:(0,e.jsx)("button",{type:"button","data-testid":"go",className:"go-btn",onClick:()=>s("thinking"),children:"\u958B\u59CB"})}),i==="thinking"&&(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("div",{className:"avatar",children:"AI"}),(0,e.jsx)("div",{className:"bubble ai-bubble",children:(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(d,{state:"searching",size:20,dark:!1}),(0,e.jsx)("span",{children:"\u601D\u8003\u4E2D\u2026"})]})})]}),i==="done"&&(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("div",{className:"avatar",children:"AI"}),(0,e.jsx)("div",{className:"bubble ai-bubble",children:g})]})]})]})})]})}(0,l.createRoot)(document.getElementById("root")).render(f.default.createElement(o));
