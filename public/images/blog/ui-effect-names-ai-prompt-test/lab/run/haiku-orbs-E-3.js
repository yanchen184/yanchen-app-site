import{a as l}from"./c-7XDJBWLF.js";import{b as x}from"./c-57MNAJFG.js";import{a as r,b as d}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var p=o(r(),1),f=o(x(),1);var s=o(r(),1);var e=o(d(),1),m="\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5",g=[{title:"\u5927\u7A3B\u57D5\u6F2B\u6B65",desc:"\u8D70\u8A2A\u8FEA\u5316\u8857\u8207\u8001\u5B85\uFF0C\u508D\u665A\u5728\u6CB3\u6FF1\u516C\u5712\u770B\u5915\u967D\u3002"},{title:"\u677E\u5C71\u6587\u5275\u5712\u5340",desc:"\u901B\u6587\u5275\u5E02\u96C6\u8207\u5C55\u89BD\uFF0C\u5047\u65E5\u5E38\u6709\u624B\u4F5C\u8207\u97F3\u6A02\u6D3B\u52D5\u3002"},{title:"\u83EF\u5C71\u6587\u5316\u5275\u610F\u5712\u5340",desc:"\u9069\u5408\u770B\u5C55\u3001\u807D\u73FE\u5834\u8868\u6F14\uFF0C\u4E5F\u53EF\u4EE5\u9806\u8DEF\u901B\u9644\u8FD1\u7684\u85DD\u6587\u5E97\u5BB6\u3002"},{title:"\u58EB\u6797\u591C\u5E02",desc:"\u665A\u4E0A\u4F86\u5403\u5C0F\u5403\u3001\u901B\u5E02\u96C6\uFF0C\u4EBA\u6F6E\u8F03\u591A\uFF0C\u5EFA\u8B70\u63D0\u65E9\u524D\u5F80\u3002"},{title:"\u53F0\u5317\u5E02\u7ACB\u7F8E\u8853\u9928 / \u6545\u5BAE\u535A\u7269\u9662",desc:"\u9069\u5408\u96E8\u5929\u5B89\u6392\uFF0C\u5C55\u89BD\u6A94\u671F\u8207\u9580\u7968\u8ACB\u5148\u5230\u5B98\u7DB2\u78BA\u8A8D\u3002"}],u=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .app {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: stretch;
    background: #eef2f7;
    font-family: "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    color: #1f2937;
    padding: 24px 12px;
  }
  .chat {
    width: 100%;
    max-width: 680px;
    background: #ffffff;
    border-radius: 18px;
    box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    min-height: 560px;
  }
  .header {
    padding: 16px 20px;
    border-bottom: 1px solid #e5e7eb;
    font-weight: 600;
    font-size: 16px;
  }
  .messages {
    flex: 1;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 18px;
    overflow-y: auto;
  }
  .row { display: flex; gap: 12px; align-items: flex-start; }
  .row.user { justify-content: flex-end; }
  .avatar {
    width: 64px;
    height: 64px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: #f5f7fb;
    font-weight: 700;
    color: #4f46e5;
  }
  .bubble {
    max-width: 78%;
    padding: 12px 16px;
    border-radius: 16px;
    line-height: 1.6;
    font-size: 15px;
  }
  .bubble.user {
    background: #4f46e5;
    color: #fff;
    border-bottom-right-radius: 4px;
  }
  .bubble.ai {
    background: #f3f4f6;
    border-bottom-left-radius: 4px;
    min-width: 180px;
  }
  .thinking-text {
    color: #6b7280;
    font-size: 14px;
  }
  .answer-title { font-weight: 600; margin-bottom: 8px; }
  .answer-list { margin: 0; padding-left: 20px; }
  .answer-list li { margin-bottom: 8px; }
  .answer-list span { color: #6b7280; font-size: 14px; }
  .footer {
    padding: 16px 20px;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: flex-end;
  }
  .btn {
    border: none;
    border-radius: 10px;
    padding: 10px 22px;
    font-size: 15px;
    font-weight: 600;
    color: #fff;
    background: #4f46e5;
    cursor: pointer;
    transition: background 0.2s, opacity 0.2s;
  }
  .btn:hover:not(:disabled) { background: #4338ca; }
  .btn:disabled { opacity: 0.55; cursor: not-allowed; }
`;function a(){let[t,n]=(0,s.useState)("idle");(0,s.useEffect)(()=>{if(t!=="thinking")return;let i=setTimeout(()=>n("done"),5e3);return()=>clearTimeout(i)},[t]);let c=()=>{t==="idle"?n("thinking"):t==="done"&&n("idle")},b=t==="idle"?"\u958B\u59CB":t==="thinking"?"\u601D\u8003\u4E2D\u2026":"\u91CD\u65B0\u958B\u59CB";return(0,e.jsxs)("div",{className:"app",children:[(0,e.jsx)("style",{children:u}),(0,e.jsxs)("main",{className:"chat",children:[(0,e.jsx)("header",{className:"header",children:"AI \u52A9\u7406"}),(0,e.jsxs)("section",{className:"messages",children:[(0,e.jsx)("div",{className:"row user",children:(0,e.jsx)("div",{className:"bubble user",children:m})}),t!=="idle"&&(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("div",{className:"avatar",children:t==="thinking"?(0,e.jsx)(l,{state:"searching",size:64,dark:!1}):"AI"}),(0,e.jsxs)("div",{className:"bubble ai",children:[t==="thinking"&&(0,e.jsx)("span",{className:"thinking-text",children:"\u6B63\u5728\u641C\u5C0B\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5\u2026"}),t==="done"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("div",{className:"answer-title",children:"\u4EE5\u4E0B\u662F\u5E7E\u500B\u9069\u5408\u9031\u672B\u7684\u53F0\u5317\u6D3B\u52D5\u5EFA\u8B70\uFF1A"}),(0,e.jsx)("ul",{className:"answer-list",children:g.map(i=>(0,e.jsxs)("li",{children:[(0,e.jsx)("strong",{children:i.title}),(0,e.jsx)("br",{}),(0,e.jsx)("span",{children:i.desc})]},i.title))}),(0,e.jsx)("div",{className:"thinking-text",style:{marginTop:10},children:"\u6D3B\u52D5\u6642\u9593\u53EF\u80FD\u8B8A\u52D5\uFF0C\u51FA\u9580\u524D\u5EFA\u8B70\u5230\u5404\u5834\u9928\u5B98\u7DB2\u78BA\u8A8D\u3002"})]})]})]})]}),(0,e.jsx)("footer",{className:"footer",children:(0,e.jsx)("button",{type:"button","data-testid":"go",className:"btn",onClick:c,disabled:t==="thinking",children:b})})]})]})}(0,f.createRoot)(document.getElementById("root")).render(p.default.createElement(a));
