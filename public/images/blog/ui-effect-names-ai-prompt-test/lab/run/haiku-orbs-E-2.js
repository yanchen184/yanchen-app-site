import{a as r}from"./c-7XDJBWLF.js";import{b}from"./c-57MNAJFG.js";import{a as l,b as p}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var c=a(l(),1),f=a(b(),1);var i=a(l(),1);var e=a(p(),1),m=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .app {
    min-height: 100vh;
    background: #f4f5f7;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 40px 16px;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
    color: #1f2328;
  }
  .chat {
    width: 100%;
    max-width: 640px;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .row { display: flex; gap: 12px; align-items: flex-start; }
  .row.user { justify-content: flex-end; }
  .bubble {
    max-width: 80%;
    padding: 12px 16px;
    border-radius: 14px;
    line-height: 1.6;
    font-size: 15px;
    white-space: pre-wrap;
  }
  .bubble.user {
    background: #2563eb;
    color: #fff;
    border-bottom-right-radius: 4px;
  }
  .bubble.ai {
    background: #f0f2f5;
    border-bottom-left-radius: 4px;
  }
  .bubble.ai ul { margin: 6px 0 0; padding-left: 20px; }
  .bubble.ai li { margin-bottom: 6px; }
  .thinking {
    display: flex;
    align-items: center;
    gap: 10px;
    color: #555;
  }
  .avatar {
    flex-shrink: 0;
    width: 64px;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .actions { display: flex; justify-content: flex-start; padding-left: 76px; }
  .go {
    background: #111827;
    color: #fff;
    border: none;
    border-radius: 999px;
    padding: 10px 22px;
    font-size: 15px;
    cursor: pointer;
    transition: opacity 0.2s, transform 0.1s;
  }
  .go:hover { opacity: 0.85; }
  .go:active { transform: scale(0.98); }
  .go:disabled { opacity: 0.5; cursor: not-allowed; }
`,g=["\u4EE5\u4E0B\u662F\u53F0\u5317\u672C\u9031\u672B\u7684\u6D3B\u52D5\u63A8\u85A6\uFF1A"],x=["\u83EF\u5C711914\u6587\u5275\u5712\u5340\uFF1A\u5E38\u6709\u5E02\u96C6\u3001\u5C55\u89BD\u8207\u8868\u6F14\u6D3B\u52D5\uFF0C\u9069\u5408\u901B\u8857\u8207\u62CD\u7167\u3002","\u5927\u7A3B\u57D5\u78BC\u982D\uFF1A\u6CBF\u6CB3\u6563\u6B65\u6216\u9A0E\u8ECA\uFF0C\u508D\u665A\u53EF\u4EE5\u6B23\u8CDE\u5915\u967D\u3002","\u570B\u7ACB\u6545\u5BAE\u535A\u7269\u9662\uFF1A\u5B9A\u671F\u6709\u7279\u5C55\u8207\u5C0E\u89BD\uFF0C\u9069\u5408\u534A\u5929\u7684\u6587\u5316\u884C\u7A0B\u3002","\u58EB\u6797\u591C\u5E02\uFF0F\u5BE7\u590F\u591C\u5E02\uFF1A\u9031\u672B\u4EBA\u6F6E\u591A\uFF0C\u662F\u54C1\u5690\u53F0\u5317\u5C0F\u5403\u7684\u597D\u5730\u65B9\u3002","\u677E\u5C71\u6587\u5275\u5712\u5340\uFF1A\u4E0D\u5B9A\u671F\u8209\u8FA6\u8A2D\u8A08\u5C55\u8207\u624B\u4F5C\u6D3B\u52D5\u3002"],h="\u51FA\u767C\u524D\u8ACB\u5230\u5404\u5834\u9928\u5B98\u7DB2\u78BA\u8A8D\u7576\u9031\u7684\u71DF\u696D\u6642\u9593\u8207\u6D3B\u52D5\u65E5\u671F\u3002";function s(){let[t,n]=(0,i.useState)("idle"),o=(0,i.useRef)(null);(0,i.useEffect)(()=>()=>clearTimeout(o.current),[]);let u=()=>{t==="idle"&&(n("thinking"),clearTimeout(o.current),o.current=setTimeout(()=>n("done"),5e3))};return(0,e.jsxs)("div",{className:"app",children:[(0,e.jsx)("style",{children:m}),(0,e.jsxs)("div",{className:"chat",children:[(0,e.jsx)("div",{className:"row user",children:(0,e.jsx)("div",{className:"bubble user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"})}),t==="thinking"&&(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("div",{className:"avatar",children:(0,e.jsx)(r,{state:"searching",size:64,dark:!1})}),(0,e.jsx)("div",{className:"bubble ai thinking",children:"\u601D\u8003\u4E2D\u2026"})]}),t==="done"&&(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("div",{className:"avatar",children:(0,e.jsx)(r,{state:"composing",size:64,dark:!1,paused:!0})}),(0,e.jsxs)("div",{className:"bubble ai",children:[g[0],(0,e.jsx)("ul",{children:x.map(d=>(0,e.jsx)("li",{children:d},d))}),`
`,h]})]}),t==="idle"&&(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{"data-testid":"go",className:"go",onClick:u,disabled:t!=="idle",children:"\u958B\u59CB"})})]})]})}(0,f.createRoot)(document.getElementById("root")).render(c.default.createElement(s));
