import{a as p}from"./c-7XDJBWLF.js";import{b as g}from"./c-57MNAJFG.js";import{a as d,b as l}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var c=i(d(),1),f=i(g(),1);var t=i(d(),1);var e=i(l(),1),u=5e3,b="\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5",m="\u597D\u7684\uFF0C\u4EE5\u4E0B\u662F\u53F0\u5317\u9069\u5408\u9031\u672B\u53BB\u7684\u5E7E\u500B\u6D3B\u52D5\u65B9\u5411\uFF0C\u4F60\u53EF\u4EE5\u4F9D\u7167\u8208\u8DA3\u6311\u9078\uFF1A",h=[{title:"\u901B\u6587\u5275\u8207\u8001\u8857",desc:"\u83EF\u5C71\u6587\u5275\u5712\u5340\u3001\u5927\u7A3B\u57D5\u8001\u8857\u6563\u6B65\uFF0C\u5348\u5F8C\u53EF\u4EE5\u5728\u9644\u8FD1\u7684\u5496\u5561\u5E97\u4F11\u606F\u3002"},{title:"\u6236\u5916\u8D70\u8D70",desc:"\u8C61\u5C71\u6B65\u9053\u53EF\u4EE5\u4FEF\u77B0\u53F0\u5317 101 \u591C\u666F\uFF0C\u5927\u5B89\u68EE\u6797\u516C\u5712\u9069\u5408\u6162\u6162\u6563\u6B65\u6216\u91CE\u9910\u3002"},{title:"\u770B\u5C55\u8207\u770B\u66F8",desc:"\u53F0\u5317\u7576\u4EE3\u85DD\u8853\u9928\u3001\u570B\u7ACB\u53F0\u7063\u535A\u7269\u9928\u6709\u4E0D\u5B9A\u671F\u5C55\u89BD\uFF0C\u8AA0\u54C1\u66F8\u5E97\u4E5F\u9069\u5408\u5B89\u975C\u5F85\u4E00\u4E0B\u5348\u3002"},{title:"\u5403\u591C\u5E02",desc:"\u58EB\u6797\u591C\u5E02\u3001\u9952\u6CB3\u8857\u89C0\u5149\u591C\u5E02\u7A2E\u985E\u591A\uFF0C\u9031\u672B\u665A\u4E0A\u4EBA\u6F6E\u8F03\u591A\uFF0C\u5EFA\u8B70\u63D0\u65E9\u524D\u5F80\u3002"}],v="\u51FA\u767C\u524D\u5EFA\u8B70\u5148\u5230\u5404\u5834\u9928\u5B98\u7DB2\u78BA\u8A8D\u7576\u9031\u7684\u958B\u653E\u6642\u9593\u8207\u5C55\u89BD\u8CC7\u8A0A\uFF0C\u6D3B\u52D5\u5167\u5BB9\u53EF\u80FD\u6703\u8ABF\u6574\u3002",w=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .app {
    min-height: 100vh;
    background: #f3f4f6;
    display: flex;
    justify-content: center;
    padding: 32px 16px;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
    color: #111827;
  }
  .chat {
    width: 100%;
    max-width: 640px;
    background: #ffffff;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .row-user {
    display: flex;
    justify-content: flex-end;
  }
  .bubble-user {
    background: #2563eb;
    color: #ffffff;
    padding: 10px 16px;
    border-radius: 16px 16px 4px 16px;
    max-width: 80%;
    line-height: 1.5;
  }
  .row-ai {
    display: flex;
    gap: 12px;
    align-items: flex-start;
  }
  .avatar {
    width: 64px;
    height: 64px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .avatar-done {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #e0e7ff;
    color: #3730a3;
    font-weight: 700;
    font-size: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .thinking-text {
    color: #6b7280;
    font-size: 15px;
    padding-top: 22px;
  }
  .answer {
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 12px 12px 12px 4px;
    padding: 14px 16px;
    line-height: 1.6;
    font-size: 15px;
    flex: 1;
    min-width: 0;
  }
  .answer p { margin: 0 0 10px; }
  .answer ul { margin: 0 0 10px; padding-left: 20px; }
  .answer li { margin-bottom: 8px; }
  .answer li strong { display: block; }
  .answer p:last-child, .answer ul:last-child { margin-bottom: 0; }
  .actions {
    display: flex;
    justify-content: flex-start;
  }
  .go {
    background: #2563eb;
    color: #ffffff;
    border: none;
    border-radius: 999px;
    padding: 10px 24px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s;
  }
  .go:hover:not(:disabled) { background: #1d4ed8; }
  .go:focus-visible { outline: 3px solid #93c5fd; outline-offset: 2px; }
  .go:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
`;function n(){let[a,s]=(0,t.useState)("idle"),r=(0,t.useRef)(null);(0,t.useEffect)(()=>()=>clearTimeout(r.current),[]);let x=()=>{a==="idle"&&(s("thinking"),r.current=setTimeout(()=>{s("done")},u))};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:w}),(0,e.jsx)("div",{className:"app",children:(0,e.jsxs)("main",{className:"chat",children:[(0,e.jsx)("div",{className:"row-user",children:(0,e.jsx)("div",{className:"bubble-user",children:b})}),a==="thinking"&&(0,e.jsxs)("div",{className:"row-ai",children:[(0,e.jsx)("div",{className:"avatar",children:(0,e.jsx)(p,{state:"breathing",size:64,theme:"light","aria-label":"AI \u6B63\u5728\u601D\u8003"})}),(0,e.jsx)("div",{className:"thinking-text",role:"status",children:"\u601D\u8003\u4E2D\u2026"})]}),a==="done"&&(0,e.jsxs)("div",{className:"row-ai",children:[(0,e.jsx)("div",{className:"avatar-done","aria-hidden":"true",children:"AI"}),(0,e.jsxs)("div",{className:"answer",role:"status",children:[(0,e.jsx)("p",{children:m}),(0,e.jsx)("ul",{children:h.map(o=>(0,e.jsxs)("li",{children:[(0,e.jsx)("strong",{children:o.title}),o.desc]},o.title))}),(0,e.jsx)("p",{children:v})]})]}),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go",onClick:x,disabled:a!=="idle",children:"\u958B\u59CB"})})]})})]})}(0,f.createRoot)(document.getElementById("root")).render(c.default.createElement(n));
