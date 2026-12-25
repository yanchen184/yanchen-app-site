import{b as h}from"./c-57MNAJFG.js";import{a as c,b}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var g=i(c(),1),f=i(h(),1);var a=i(c(),1),e=i(b(),1),v=`
  * { box-sizing: border-box; }

  .app {
    min-height: 100vh;
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 24px;
    background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%);
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", "PingFang TC", sans-serif;
    color: #e2e8f0;
  }

  .chat {
    width: 100%;
    max-width: 560px;
    background: rgba(15, 23, 42, 0.75);
    border: 1px solid rgba(148, 163, 184, 0.18);
    border-radius: 20px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45);
    backdrop-filter: blur(8px);
    overflow: hidden;
  }

  .chat-header {
    padding: 16px 20px;
    border-bottom: 1px solid rgba(148, 163, 184, 0.15);
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .dot-live {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #34d399;
    box-shadow: 0 0 8px #34d399;
  }

  .messages {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-height: 260px;
  }

  .row { display: flex; }
  .row.user { justify-content: flex-end; }
  .row.ai { justify-content: flex-start; }

  .bubble {
    max-width: 85%;
    padding: 12px 16px;
    border-radius: 16px;
    line-height: 1.7;
    font-size: 15px;
    white-space: pre-wrap;
  }

  .bubble.user {
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    color: #fff;
    border-bottom-right-radius: 4px;
  }

  .bubble.ai {
    background: rgba(30, 41, 59, 0.9);
    border: 1px solid rgba(148, 163, 184, 0.15);
    border-bottom-left-radius: 4px;
    animation: fadeUp 0.5s ease both;
  }

  .thinking {
    display: flex;
    align-items: center;
    gap: 14px;
    color: #94a3b8;
    font-size: 14px;
  }

  /* ---------- Thinking orbs ---------- */
  .orbs {
    position: relative;
    width: 84px;
    height: 44px;
    flex-shrink: 0;
  }

  .orb {
    position: absolute;
    top: 50%;
    width: 22px;
    height: 22px;
    margin-top: -11px;
    border-radius: 50%;
    filter: blur(1px);
    mix-blend-mode: screen;
    animation: orbBounce 1.6s ease-in-out infinite;
    box-shadow: 0 0 14px currentColor;
  }

  .orb-1 {
    left: 0;
    background: radial-gradient(circle at 30% 30%, #c4b5fd, #7c3aed 70%);
    color: rgba(124, 58, 237, 0.8);
    animation-delay: 0s;
  }
  .orb-2 {
    left: 31px;
    background: radial-gradient(circle at 30% 30%, #a5f3fc, #0891b2 70%);
    color: rgba(8, 145, 178, 0.8);
    animation-delay: 0.2s;
  }
  .orb-3 {
    left: 62px;
    background: radial-gradient(circle at 30% 30%, #fbcfe8, #db2777 70%);
    color: rgba(219, 39, 119, 0.8);
    animation-delay: 0.4s;
  }

  .thinking-text {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .thinking-text strong {
    color: #e2e8f0;
    font-weight: 600;
  }

  .thinking-bar {
    margin-top: 6px;
    width: 160px;
    height: 4px;
    border-radius: 4px;
    background: rgba(148, 163, 184, 0.2);
    overflow: hidden;
  }

  .thinking-bar span {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, #7c3aed, #0891b2, #db2777);
    background-size: 200% 100%;
    animation: shimmer 1.2s linear infinite, grow 5s linear forwards;
  }

  .footer {
    padding: 16px 20px;
    border-top: 1px solid rgba(148, 163, 184, 0.15);
    display: flex;
    justify-content: flex-end;
  }

  .go {
    padding: 10px 22px;
    border: none;
    border-radius: 999px;
    font-size: 15px;
    font-weight: 600;
    color: #fff;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    box-shadow: 0 8px 20px rgba(99, 102, 241, 0.35);
    cursor: pointer;
    transition: transform 0.15s ease, opacity 0.2s ease;
  }

  .go:hover:not(:disabled) { transform: translateY(-1px); }
  .go:active:not(:disabled) { transform: translateY(0); }
  .go:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .go:focus-visible {
    outline: 2px solid #a5b4fc;
    outline-offset: 3px;
  }

  .ai-title { font-weight: 600; margin-bottom: 6px; color: #f1f5f9; }

  @keyframes orbBounce {
    0%, 100% { transform: translateY(-9px) scale(0.9); opacity: 0.75; }
    50%      { transform: translateY(9px) scale(1.12); opacity: 1; }
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  @keyframes shimmer {
    from { background-position: 0% 0; }
    to   { background-position: 200% 0; }
  }

  @keyframes grow {
    from { width: 0%; }
    to   { width: 100%; }
  }

  @media (prefers-reduced-motion: reduce) {
    .orb, .thinking-bar span, .bubble.ai { animation: none; }
  }
`,k="\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5",w=`\u4EE5\u4E0B\u662F\u53F0\u5317\u9069\u5408\u9031\u672B\u53BB\u7684\u6D3B\u52D5\u63A8\u85A6\uFF1A

1. \u8C61\u5C71\u6B65\u9053\uFF1A\u508D\u665A\u4E0A\u5C71\u770B\u53F0\u5317 101 \u8207\u591C\u666F\uFF0C\u8DEF\u7A0B\u7D04 30 \u5206\u9418\uFF0C\u9069\u5408\u653E\u9B06\u6563\u6B65\u3002
2. \u83EF\u5C71\u6587\u5316\u5712\u5340\uFF1A\u5E38\u6709\u5C55\u89BD\u3001\u8868\u6F14\u8207\u5E02\u96C6\uFF0C\u901B\u7D2F\u4E86\u9084\u80FD\u559D\u676F\u5496\u5561\u3002
3. \u5BF6\u85CF\u5DD6\u570B\u969B\u85DD\u8853\u6751\uFF1A\u5C71\u5761\u4E0A\u7684\u805A\u843D\u8207\u85DD\u8853\u88DD\u7F6E\uFF0C\u62CD\u7167\u5F88\u6709\u5473\u9053\u3002
4. \u570B\u7ACB\u6545\u5BAE\u535A\u7269\u9662\uFF1A\u9928\u85CF\u8C50\u5BCC\uFF0C\u5EFA\u8B70\u9810\u7D04\u4E26\u63D0\u65E9\u51FA\u767C\u907F\u958B\u4EBA\u6F6E\u3002
5. \u58EB\u6797\u6216\u9952\u6CB3\u591C\u5E02\uFF1A\u508D\u665A\u958B\u59CB\u901B\uFF0C\u54C1\u5690\u53F0\u7063\u5C0F\u5403\u6700\u9053\u5730\u3002

\u5C0F\u63D0\u9192\uFF1A\u6D3B\u52D5\u6642\u9593\u8207\u5C55\u89BD\u5167\u5BB9\u53EF\u80FD\u8B8A\u52D5\uFF0C\u51FA\u9580\u524D\u8ACB\u5148\u67E5\u770B\u5404\u5834\u9928\u5B98\u7DB2\u3002`,y=5e3;function N(){return(0,e.jsxs)("div",{className:"orbs","aria-hidden":"true",children:[(0,e.jsx)("span",{className:"orb orb-1"}),(0,e.jsx)("span",{className:"orb orb-2"}),(0,e.jsx)("span",{className:"orb orb-3"})]})}function o(){let[t,n]=(0,a.useState)("idle"),[m,s]=(0,a.useState)(0),d=(0,a.useRef)(null),r=(0,a.useRef)(null),l=()=>{clearTimeout(d.current),clearInterval(r.current)};(0,a.useEffect)(()=>l,[]);let x=()=>{t!=="thinking"&&(l(),s(0),n("thinking"),r.current=setInterval(()=>{s(u=>Math.min(u+1,5))},1e3),d.current=setTimeout(()=>{clearInterval(r.current),n("done")},y))},p=t==="thinking";return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:v}),(0,e.jsx)("div",{className:"app",children:(0,e.jsxs)("div",{className:"chat",children:[(0,e.jsxs)("div",{className:"chat-header",children:[(0,e.jsx)("span",{className:"dot-live"}),"AI \u751F\u6D3B\u5C0F\u5E6B\u624B"]}),(0,e.jsxs)("div",{className:"messages",children:[(0,e.jsx)("div",{className:"row user",children:(0,e.jsx)("div",{className:"bubble user",children:k})}),p&&(0,e.jsx)("div",{className:"row ai",children:(0,e.jsxs)("div",{className:"bubble ai thinking",role:"status","aria-live":"polite",children:[(0,e.jsx)(N,{}),(0,e.jsxs)("div",{className:"thinking-text",children:[(0,e.jsx)("strong",{children:"AI \u601D\u8003\u4E2D\u2026"}),(0,e.jsxs)("span",{children:["\u5DF2\u7B49\u5F85 ",m," / 5 \u79D2"]}),(0,e.jsx)("div",{className:"thinking-bar",children:(0,e.jsx)("span",{})})]})]})}),t==="done"&&(0,e.jsx)("div",{className:"row ai",children:(0,e.jsxs)("div",{className:"bubble ai",children:[(0,e.jsx)("div",{className:"ai-title",children:"\u63A8\u85A6\u7D50\u679C"}),w]})})]}),(0,e.jsx)("div",{className:"footer",children:(0,e.jsx)("button",{type:"button","data-testid":"go",className:"go",onClick:x,disabled:p,children:t==="done"?"\u91CD\u65B0\u601D\u8003":"\u958B\u59CB"})})]})})]})}(0,f.createRoot)(document.getElementById("root")).render(g.default.createElement(o));
