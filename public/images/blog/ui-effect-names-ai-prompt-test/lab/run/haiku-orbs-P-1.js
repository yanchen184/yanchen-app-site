import{b}from"./c-57MNAJFG.js";import{a as r,b as d}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var p=o(r(),1),f=o(b(),1);var i=o(r(),1),e=o(d(),1),m="\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5",g=`\u597D\u7684\uFF01\u4EE5\u4E0B\u662F\u53F0\u5317\u9069\u5408\u9031\u672B\u53BB\u7684\u6D3B\u52D5\u65B9\u5411\uFF08\u5BE6\u969B\u6642\u9593\u8207\u552E\u7968\u8CC7\u8A0A\u8ACB\u4EE5\u5B98\u65B9\u7DB2\u7AD9\u70BA\u6E96\uFF09\uFF1A

1. \u83EF\u5C71\u6587\u5275\u5712\u5340\uFF1A\u5E38\u6709\u5E02\u96C6\u3001\u5C55\u89BD\u8207\u8857\u982D\u8868\u6F14\uFF0C\u9069\u5408\u901B\u901B\u5403\u5403\u3002
2. \u677E\u5C71\u6587\u5275\u5712\u5340\uFF1A\u5B9A\u671F\u6709\u8A2D\u8A08\u5E02\u96C6\u8207\u7B56\u5C55\uFF0C\u96E2\u6377\u904B\u7AD9\u8FD1\u3002
3. \u5927\u7A3B\u57D5\u78BC\u982D\u8207\u6CB3\u6FF1\u81EA\u884C\u8ECA\u9053\uFF1A\u508D\u665A\u6563\u6B65\u6216\u9A0E\u8ECA\u770B\u5915\u967D\u5F88\u8212\u670D\u3002
4. \u570B\u7ACB\u6545\u5BAE\u535A\u7269\u9662\uFF1A\u9928\u85CF\u8C50\u5BCC\uFF0C\u9069\u5408\u534A\u5929\u5230\u4E00\u6574\u5929\u7684\u884C\u7A0B\u3002
5. \u58EB\u6797\u591C\u5E02\u6216\u9952\u6CB3\u8857\u89C0\u5149\u591C\u5E02\uFF1A\u9069\u5408\u665A\u4E0A\u8993\u98DF\u8207\u901B\u6524\u3002

\u5982\u679C\u4F60\u544A\u8A34\u6211\u504F\u597D\uFF08\u4F8B\u5982\u89AA\u5B50\u3001\u6587\u9752\u3001\u6236\u5916\u6216\u7F8E\u98DF\uFF09\u3001\u9810\u7B97\u8207\u4EA4\u901A\u65B9\u5F0F\uFF0C\u6211\u53EF\u4EE5\u5E6B\u4F60\u6392\u51FA\u66F4\u5177\u9AD4\u7684\u884C\u7A0B\u3002`,l=12;function u(){return(0,e.jsx)("div",{className:"ai-ball",role:"status","aria-label":"AI \u601D\u8003\u4E2D",children:(0,e.jsx)("div",{className:"ai-ball-spin",children:Array.from({length:l},(a,t)=>(0,e.jsx)("span",{className:"ai-ball-arm",style:{transform:`rotate(${t*(360/l)}deg)`},children:(0,e.jsx)("span",{className:"ai-ball-dot",style:{animationDelay:`${-(t*.1)}s`}})},t))})})}function s(){let[a,t]=(0,i.useState)("idle"),n=(0,i.useRef)(null),c=()=>{clearTimeout(n.current),t("thinking"),n.current=setTimeout(()=>{t("done")},5e3)};return(0,i.useEffect)(()=>()=>clearTimeout(n.current),[]),(0,e.jsxs)("div",{className:"chat-page",children:[(0,e.jsx)("style",{children:`
        * { box-sizing: border-box; }
        body { margin: 0; }
        .chat-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #eef2f7;
          font-family: "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", sans-serif;
          padding: 16px;
        }
        .chat-card {
          width: 100%;
          max-width: 560px;
          background: #ffffff;
          border-radius: 16px;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .chat-header {
          padding: 16px 20px;
          border-bottom: 1px solid #e5e9f0;
          font-weight: 700;
          color: #1f2937;
        }
        .chat-body {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          min-height: 320px;
        }
        .msg-row { display: flex; }
        .msg-row.user { justify-content: flex-end; }
        .msg-row.ai { justify-content: flex-start; }
        .bubble {
          max-width: 85%;
          padding: 12px 16px;
          border-radius: 14px;
          line-height: 1.7;
          white-space: pre-line;
          font-size: 15px;
          color: #1f2937;
        }
        .bubble.user {
          background: #2563eb;
          color: #ffffff;
          border-bottom-right-radius: 4px;
        }
        .bubble.ai {
          background: #f1f5f9;
          border-bottom-left-radius: 4px;
          animation: fade-in 0.4s ease;
        }
        .ai-thinking-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #64748b;
          font-size: 14px;
        }
        .ai-ball {
          position: relative;
          width: 48px;
          height: 48px;
          flex-shrink: 0;
        }
        .ai-ball-spin {
          position: absolute;
          inset: 0;
          animation: spin 1.2s linear infinite;
        }
        .ai-ball-arm {
          position: absolute;
          inset: 0;
        }
        .ai-ball-dot {
          position: absolute;
          top: 0;
          left: 50%;
          width: 6px;
          height: 6px;
          margin-left: -3px;
          border-radius: 50%;
          background: #2563eb;
          animation: dot-pulse 1.2s ease-in-out infinite;
        }
        .chat-footer {
          padding: 16px 20px;
          border-top: 1px solid #e5e9f0;
          display: flex;
          justify-content: flex-end;
        }
        .go-btn {
          padding: 10px 22px;
          border: none;
          border-radius: 10px;
          background: #2563eb;
          color: #ffffff;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s, opacity 0.2s;
        }
        .go-btn:hover:not(:disabled) { background: #1d4ed8; }
        .go-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes dot-pulse {
          0%, 100% { opacity: 0.15; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}),(0,e.jsxs)("div",{className:"chat-card",children:[(0,e.jsx)("div",{className:"chat-header",children:"AI \u52A9\u7406"}),(0,e.jsxs)("div",{className:"chat-body",children:[(0,e.jsx)("div",{className:"msg-row user",children:(0,e.jsx)("div",{className:"bubble user",children:m})}),a==="thinking"&&(0,e.jsx)("div",{className:"msg-row ai",children:(0,e.jsxs)("div",{className:"ai-thinking-wrap",children:[(0,e.jsx)(u,{}),(0,e.jsx)("span",{children:"AI \u6B63\u5728\u601D\u8003\u4E2D\u2026"})]})}),a==="done"&&(0,e.jsx)("div",{className:"msg-row ai",children:(0,e.jsx)("div",{className:"bubble ai",children:g})})]}),(0,e.jsx)("div",{className:"chat-footer",children:(0,e.jsx)("button",{"data-testid":"go",className:"go-btn",onClick:c,disabled:a==="thinking",children:a==="idle"?"\u958B\u59CB":a==="thinking"?"\u601D\u8003\u4E2D\u2026":"\u91CD\u65B0\u751F\u6210"})})]})]})}(0,f.createRoot)(document.getElementById("root")).render(p.default.createElement(s));
