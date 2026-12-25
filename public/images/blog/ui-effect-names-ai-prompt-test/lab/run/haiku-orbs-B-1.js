import{b as m}from"./c-57MNAJFG.js";import{a as o,b as d}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var l=i(o(),1),c=i(m(),1);var a=i(o(),1),e=i(d(),1),u="\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5",g=`\u4EE5\u4E0B\u662F\u5E7E\u500B\u9069\u5408\u9031\u672B\u53BB\u7684\u53F0\u5317\u6D3B\u52D5\u65B9\u5411\uFF1A

1. \u5927\u7A3B\u57D5\u6563\u6B65\uFF1A\u901B\u8FEA\u5316\u8857\u8207\u8001\u5B85\uFF0C\u508D\u665A\u5230\u6DE1\u6C34\u6CB3\u7554\u5439\u5439\u98A8\u3002
2. \u83EF\u5C71\u6587\u5275\u5712\u5340\uFF1A\u5E38\u6709\u5C55\u89BD\u8207\u5E02\u96C6\uFF0C\u9069\u5408\u901B\u8857\u548C\u62CD\u7167\u3002
3. \u58EB\u6797\u5B98\u90B8\u8207\u58EB\u6797\u591C\u5E02\uFF1A\u767D\u5929\u53C3\u89C0\u5B98\u90B8\u82B1\u5712\uFF0C\u665A\u4E0A\u5403\u5C0F\u5403\u3002
4. \u53F0\u5317\u5E02\u7ACB\u7F8E\u8853\u9928\uFF1A\u9928\u85CF\u8207\u7279\u5C55\u8C50\u5BCC\uFF0C\u4E0B\u96E8\u5929\u4E5F\u5F88\u9069\u5408\u3002

\u63D0\u9192\uFF1A\u9031\u672B\u6D3B\u52D5\u7684\u6642\u9593\u8207\u5167\u5BB9\u8B8A\u52D5\u8F03\u5FEB\uFF0C\u51FA\u9580\u524D\u8ACB\u5230\u5B98\u65B9\u7DB2\u7AD9\u6216\u6D3B\u52D5\u5E73\u53F0\u78BA\u8A8D\u6700\u65B0\u8CC7\u8A0A\u3002`,x=[{color:"#a78bfa",delay:"0s"},{color:"#f472b6",delay:"0.2s"},{color:"#38bdf8",delay:"0.4s"}];function h(){return(0,e.jsxs)("div",{className:"thinking",role:"status","aria-live":"polite",children:[(0,e.jsx)("div",{className:"orbs","aria-hidden":"true",children:x.map((t,n)=>(0,e.jsx)("span",{className:"orb",style:{"--c":t.color,animationDelay:t.delay}},n))}),(0,e.jsx)("span",{className:"thinking-text",children:"\u601D\u8003\u4E2D\u2026"})]})}function s(){let[t,n]=(0,a.useState)("idle"),[p,b]=(0,a.useState)(0),r=(0,a.useRef)(null);return(0,a.useEffect)(()=>()=>clearTimeout(r.current),[]),(0,e.jsxs)("div",{className:"app",children:[(0,e.jsx)("style",{children:`
        * { box-sizing: border-box; }
        .app {
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          padding: 40px 16px;
          background: #0f172a;
          color: #e2e8f0;
          font-family: system-ui, "Microsoft JhengHei", "PingFang TC", sans-serif;
        }
        .chat {
          width: 100%;
          max-width: 640px;
          background: #1e293b;
          border-radius: 16px;
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
        }
        .msg { display: flex; }
        .msg.user { justify-content: flex-end; }
        .msg.ai { justify-content: flex-start; }
        .bubble {
          max-width: 85%;
          padding: 12px 16px;
          border-radius: 16px;
          line-height: 1.7;
          white-space: pre-wrap;
          word-break: break-word;
        }
        .user .bubble {
          background: #2563eb;
          color: #fff;
          border-bottom-right-radius: 4px;
        }
        .ai .bubble {
          background: #334155;
          border-bottom-left-radius: 4px;
          min-height: 48px;
          display: flex;
          align-items: center;
        }
        .answer { animation: fade-in 0.5s ease both; }

        .thinking { display: flex; align-items: center; gap: 12px; }
        .orbs { display: flex; align-items: center; gap: 8px; height: 28px; }
        .orb {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, #ffffff, var(--c));
          box-shadow: 0 0 12px var(--c), 0 0 24px var(--c);
          animation: orb-bounce 1.1s ease-in-out infinite;
        }
        .thinking-text { font-size: 14px; color: #cbd5e1; }

        .actions { display: flex; justify-content: center; padding-top: 8px; }
        .go-btn {
          padding: 12px 32px;
          border: none;
          border-radius: 999px;
          background: linear-gradient(135deg, #8b5cf6, #ec4899);
          color: #fff;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.15s ease, opacity 0.2s ease;
        }
        .go-btn:hover:not(:disabled) { transform: translateY(-2px); }
        .go-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        @keyframes orb-bounce {
          0%, 100% { transform: translateY(0) scale(0.85); opacity: 0.6; }
          50% { transform: translateY(-10px) scale(1.2); opacity: 1; }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .orb, .answer { animation: none; }
        }
      `}),(0,e.jsxs)("main",{className:"chat",children:[(0,e.jsx)("div",{className:"msg user",children:(0,e.jsx)("div",{className:"bubble",children:u})}),t==="thinking"&&(0,e.jsx)("div",{className:"msg ai",children:(0,e.jsx)("div",{className:"bubble",children:(0,e.jsx)(h,{})})}),t==="done"&&(0,e.jsx)("div",{className:"msg ai",children:(0,e.jsx)("div",{className:"bubble answer",children:g})},p),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{type:"button","data-testid":"go",className:"go-btn",onClick:()=>{t!=="thinking"&&(clearTimeout(r.current),n("thinking"),r.current=setTimeout(()=>{b(f=>f+1),n("done")},5e3))},disabled:t==="thinking",children:t==="idle"?"\u958B\u59CB":t==="thinking"?"\u601D\u8003\u4E2D\u2026":"\u518D\u554F\u4E00\u6B21"})})]})]})}(0,c.createRoot)(document.getElementById("root")).render(l.default.createElement(s));
