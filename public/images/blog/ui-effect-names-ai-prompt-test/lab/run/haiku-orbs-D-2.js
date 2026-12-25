import{a as r}from"./c-7XDJBWLF.js";import{b as c}from"./c-57MNAJFG.js";import{a as n,b as s}from"./c-K5K75P3W.js";import{b as t}from"./c-427Z5ASM.js";var l=t(n(),1),f=t(c(),1);var o=t(n(),1);var e=t(s(),1),g=`\u53F0\u5317\u9031\u672B\u53EF\u4EE5\u8003\u616E\u9019\u5E7E\u500B\u65B9\u5411\uFF1A

1. **\u83EF\u5C71\u6587\u5275\u5712\u5340**\uFF1A\u5E38\u6709\u5E02\u96C6\u3001\u5C55\u89BD\u8207\u8857\u982D\u8868\u6F14\uFF0C\u9069\u5408\u901B\u534A\u5929\u3002
2. **\u5927\u7A3B\u57D5\u6563\u6B65**\uFF1A\u8001\u8857\u3001\u9A0E\u6A13\u8207\u5496\u5561\u5E97\u96C6\u4E2D\uFF0C\u508D\u665A\u62CD\u7167\u5F88\u9069\u5408\u3002
3. **\u53F0\u5317\u5E02\u7ACB\u7F8E\u8853\u9928**\uFF1A\u5C55\u671F\u8207\u4E3B\u984C\u6703\u8B8A\u52D5\uFF0C\u51FA\u767C\u524D\u53EF\u5148\u67E5\u5B98\u7DB2\u3002
4. **\u967D\u660E\u5C71\u6216\u5927\u5C6F\u5C71\u6B65\u9053**\uFF1A\u60F3\u8D70\u8D70\u5C71\u6797\u3001\u770B\u591C\u666F\u53EF\u4EE5\u5B89\u6392\u5728\u4E0B\u5348\u3002
5. **\u9952\u6CB3\u8857\u591C\u5E02**\uFF1A\u665A\u9910\u548C\u901B\u8857\u4E00\u8D77\u5B8C\u6210\uFF0C\u4EBA\u6F6E\u8F03\u591A\uFF0C\u5EFA\u8B70\u63D0\u65E9\u53BB\u3002

\u6D3B\u52D5\u6642\u9593\u6703\u8B8A\u52D5\uFF0C\u5EFA\u8B70\u51FA\u767C\u524D\u518D\u5230\u6587\u5316\u5C40\u6216\u5404\u5834\u9928\u5B98\u7DB2\u78BA\u8A8D\u6700\u65B0\u8CC7\u8A0A\u3002`;function d(){let[i,a]=(0,o.useState)("idle");return(0,o.useEffect)(()=>{if(i!=="thinking")return;let p=setTimeout(()=>a("done"),5e3);return()=>clearTimeout(p)},[i]),(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:`
        * { box-sizing: border-box; }
        .page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #eef2ff, #f8fafc);
          font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
          padding: 24px;
        }
        .chat {
          width: 100%;
          max-width: 560px;
          background: #ffffff;
          border-radius: 20px;
          box-shadow: 0 10px 40px rgba(15, 23, 42, 0.12);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .chat-header {
          padding: 16px 20px;
          border-bottom: 1px solid #e2e8f0;
          font-weight: 600;
          color: #0f172a;
        }
        .messages {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          min-height: 280px;
        }
        .row { display: flex; gap: 10px; align-items: flex-start; }
        .row.user { justify-content: flex-end; }
        .bubble {
          max-width: 80%;
          padding: 12px 16px;
          border-radius: 16px;
          line-height: 1.7;
          white-space: pre-wrap;
          color: #0f172a;
          font-size: 15px;
        }
        .bubble.user {
          background: #4f46e5;
          color: #ffffff;
          border-bottom-right-radius: 4px;
        }
        .bubble.ai {
          background: #f1f5f9;
          border-bottom-left-radius: 4px;
        }
        .thinking {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #475569;
          font-size: 14px;
        }
        .footer {
          padding: 16px 20px;
          border-top: 1px solid #e2e8f0;
          display: flex;
          justify-content: flex-end;
        }
        .go {
          appearance: none;
          border: none;
          background: #4f46e5;
          color: #ffffff;
          padding: 10px 22px;
          border-radius: 999px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s, opacity 0.2s;
        }
        .go:hover:not(:disabled) { background: #4338ca; }
        .go:disabled { opacity: 0.6; cursor: not-allowed; }
      `}),(0,e.jsxs)("div",{className:"chat",children:[(0,e.jsx)("div",{className:"chat-header",children:"AI \u52A9\u624B"}),(0,e.jsxs)("div",{className:"messages",children:[(0,e.jsx)("div",{className:"row user",children:(0,e.jsx)("div",{className:"bubble user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"})}),i==="thinking"&&(0,e.jsx)("div",{className:"row",children:(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(r,{state:"searching",size:64}),(0,e.jsx)("span",{children:"AI \u6B63\u5728\u601D\u8003\u2026"})]})}),i==="done"&&(0,e.jsx)("div",{className:"row",children:(0,e.jsx)("div",{className:"bubble ai",children:g})})]}),(0,e.jsx)("div",{className:"footer",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go",onClick:()=>{i==="idle"?a("thinking"):i==="done"&&a("idle")},disabled:i==="thinking",children:i==="idle"?"\u958B\u59CB":i==="thinking"?"\u601D\u8003\u4E2D\u2026":"\u91CD\u65B0\u958B\u59CB"})})]})]})}(0,f.createRoot)(document.getElementById("root")).render(l.default.createElement(d));
