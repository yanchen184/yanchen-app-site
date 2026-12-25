import{b as f}from"./c-57MNAJFG.js";import{a as n,b as s}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var d=r(n(),1),b=r(f(),1);var a=r(n(),1),e=r(s(),1),p=5e3,c=`\u4EE5\u4E0B\u662F\u5E7E\u500B\u53F0\u5317\u9031\u672B\u53EF\u4EE5\u8003\u616E\u7684\u6D3B\u52D5\u65B9\u5411\uFF1A

1. \u83EF\u5C71\u6587\u5275\u5712\u5340\uFF1A\u5047\u65E5\u5E38\u6709\u5E02\u96C6\u8207\u5C55\u89BD\uFF0C\u901B\u5B8C\u53EF\u4EE5\u5728\u9644\u8FD1\u559D\u676F\u5496\u5561\u3002
2. \u5927\u7A3B\u57D5\u78BC\u982D\u8207\u8FEA\u5316\u8857\uFF1A\u508D\u665A\u6563\u6B65\u3001\u5403\u9EDE\u5FC3\uFF0C\u5F88\u9069\u5408\u62CD\u7167\u3002
3. \u677E\u5C71\u6587\u5275\u5712\u5340\uFF1A\u5E38\u6709\u5C55\u89BD\u8207\u6D3B\u52D5\uFF0C\u665A\u4E0A\u4E5F\u80FD\u5B89\u6392\u884C\u7A0B\u3002
4. \u53F0\u5317\u5E02\u7ACB\u7F8E\u8853\u9928\uFF1A\u9069\u5408\u4E0B\u96E8\u5929\u7684\u5099\u6848\u3002

\u5EFA\u8B70\u51FA\u9580\u524D\u5148\u78BA\u8A8D\u5404\u5834\u5730\u7684\u958B\u653E\u6642\u9593\u8207\u662F\u5426\u9700\u8981\u9810\u7D04\u3002`;function g(){return(0,e.jsxs)("div",{className:"orb","aria-label":"\u601D\u8003\u4E2D",role:"img",children:[(0,e.jsx)("div",{className:"orb-core"}),(0,e.jsx)("div",{className:"orb-ring r1",children:(0,e.jsx)("i",{})}),(0,e.jsx)("div",{className:"orb-ring r2",children:(0,e.jsx)("i",{})}),(0,e.jsx)("div",{className:"orb-ring r3",children:(0,e.jsx)("i",{})})]})}function t(){let[i,o]=(0,a.useState)("idle");return(0,a.useEffect)(()=>{if(i!=="thinking")return;let l=setTimeout(()=>o("done"),p);return()=>clearTimeout(l)},[i]),(0,e.jsxs)("div",{className:"page",children:[(0,e.jsxs)("div",{className:"chat",children:[(0,e.jsx)("header",{className:"chat-header",children:"AI \u52A9\u7406"}),(0,e.jsxs)("div",{className:"messages",children:[(0,e.jsx)("div",{className:"row user",children:(0,e.jsx)("div",{className:"bubble user-bubble",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"})}),i==="idle"&&(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{type:"button","data-testid":"go",className:"go-btn",onClick:()=>o("thinking"),children:"\u958B\u59CB"})}),i==="thinking"&&(0,e.jsxs)("div",{className:"row ai",children:[(0,e.jsx)(g,{}),(0,e.jsx)("span",{className:"thinking-text",children:"\u601D\u8003\u4E2D\u2026"})]}),i==="done"&&(0,e.jsx)("div",{className:"row ai",children:(0,e.jsx)("div",{className:"bubble ai-bubble",children:c})})]})]}),(0,e.jsx)("style",{children:`
        * { box-sizing: border-box; }
        body { margin: 0; }

        .page {
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          padding: 40px 16px;
          background: #0f1117;
          font-family: system-ui, -apple-system, "Noto Sans TC", "Microsoft JhengHei", sans-serif;
          color: #e6e8ef;
        }

        .chat {
          width: 100%;
          max-width: 640px;
          background: #181b24;
          border: 1px solid #262a36;
          border-radius: 16px;
          overflow: hidden;
        }

        .chat-header {
          padding: 14px 18px;
          font-weight: 600;
          border-bottom: 1px solid #262a36;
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
          align-items: center;
          gap: 12px;
        }
        .row.user { justify-content: flex-end; }
        .row.ai { justify-content: flex-start; }

        .bubble {
          max-width: 85%;
          padding: 12px 16px;
          border-radius: 14px;
          line-height: 1.7;
          white-space: pre-wrap;
          font-size: 15px;
        }
        .user-bubble {
          background: #3b5bdb;
          color: #fff;
          border-bottom-right-radius: 4px;
        }
        .ai-bubble {
          background: #232733;
          border-bottom-left-radius: 4px;
          animation: fadeIn 0.4s ease;
        }

        .actions {
          display: flex;
          justify-content: flex-end;
        }
        .go-btn {
          padding: 10px 22px;
          border: none;
          border-radius: 999px;
          background: #7c9cff;
          color: #0f1117;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.15s ease, background 0.15s ease;
        }
        .go-btn:hover { background: #95aeff; transform: translateY(-1px); }
        .go-btn:active { transform: translateY(0); }
        .go-btn:focus-visible { outline: 2px solid #c5d3ff; outline-offset: 3px; }

        .thinking-text {
          color: #9aa3b8;
          font-size: 14px;
          animation: blink 1.6s ease-in-out infinite;
        }

        /* ---------- Thinking orb ---------- */
        .orb {
          position: relative;
          width: 44px;
          height: 44px;
          flex-shrink: 0;
        }
        .orb-core {
          position: absolute;
          inset: 30%;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, #ffffff, #8fb0ff 40%, #5b3fd6 95%);
          box-shadow: 0 0 18px rgba(124, 156, 255, 0.6);
          animation: pulse 1.6s ease-in-out infinite;
        }
        .orb-ring {
          position: absolute;
          inset: 0;
        }
        .orb-ring i {
          position: absolute;
          top: 0;
          left: 50%;
          width: 9px;
          height: 9px;
          margin-left: -4.5px;
          border-radius: 50%;
          background: #f0abfc;
          box-shadow: 0 0 10px rgba(240, 171, 252, 0.9);
        }
        .orb-ring.r1 { animation: spin 2.4s linear infinite; }
        .orb-ring.r2 { animation: spin 3.2s linear infinite reverse; }
        .orb-ring.r3 { animation: spin 4s linear infinite; }
        .orb-ring.r2 i { background: #7ee8d6; box-shadow: 0 0 10px rgba(126, 232, 214, 0.9); }
        .orb-ring.r3 i { background: #ffd58a; box-shadow: 0 0 10px rgba(255, 213, 138, 0.9); }
        .orb-ring.r2 { transform: rotate(120deg); }
        .orb-ring.r3 { transform: rotate(240deg); }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(0.82); opacity: 0.8; }
          50% { transform: scale(1.08); opacity: 1; }
        }
        @keyframes blink {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (prefers-reduced-motion: reduce) {
          .orb-core, .orb-ring, .thinking-text, .ai-bubble { animation-duration: 6s; }
        }
      `})]})}(0,b.createRoot)(document.getElementById("root")).render(d.default.createElement(t));
