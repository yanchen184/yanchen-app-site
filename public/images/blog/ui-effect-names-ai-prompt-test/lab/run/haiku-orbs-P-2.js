import{b as m}from"./c-57MNAJFG.js";import{a as p,b as f}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var b=a(p(),1),g=a(m(),1);var i=a(p(),1),e=a(f(),1),c=7,x=46,h=12;function v(){let o=[];for(let t=0;t<c;t++){let r=-75+t*150/(c-1),n=Math.max(3,Math.round(h*Math.cos(r*Math.PI/180))),l=t%2===0?0:180/n;for(let s=0;s<n;s++){let u=s*360/n+l;o.push({lat:r,lon:u,key:`${t}-${s}`})}}return o}function w(){let o=(0,i.useMemo)(()=>v(),[]);return(0,e.jsx)("div",{className:"orb-wrap",children:(0,e.jsx)("div",{className:"orb",children:o.map((t,r)=>(0,e.jsx)("span",{className:"orb-dot",style:{transform:`rotateY(${t.lon}deg) rotateX(${t.lat}deg) translateZ(${x}px)`,background:`hsl(${r*7%360}, 80%, 65%)`,animationDelay:`${r%10*.1}s`}},t.key))})})}function y(){return(0,e.jsxs)("div",{className:"answer",children:[(0,e.jsx)("p",{children:"\u9019\u500B\u9031\u672B\u5728\u53F0\u5317\u53EF\u4EE5\u8003\u616E\u4EE5\u4E0B\u6D3B\u52D5\uFF1A"}),(0,e.jsxs)("ol",{children:[(0,e.jsxs)("li",{children:[(0,e.jsx)("strong",{children:"\u83EF\u5C71\u6587\u5275\u5712\u5340"}),"\uFF1A\u4E0D\u5B9A\u671F\u6709\u5E02\u96C6\u8207\u5C55\u89BD\uFF0C\u9069\u5408\u901B\u8857\u3001\u62CD\u7167\u3002"]}),(0,e.jsxs)("li",{children:[(0,e.jsx)("strong",{children:"\u5927\u7A3B\u57D5\u8207\u8FEA\u5316\u8857\u6563\u6B65"}),"\uFF1A\u8001\u8857\u98A8\u60C5\u52A0\u4E0A\u4F34\u624B\u79AE\u8207\u5C0F\u5403\uFF0C\u9069\u5408\u534A\u5929\u884C\u7A0B\u3002"]}),(0,e.jsxs)("li",{children:[(0,e.jsx)("strong",{children:"\u570B\u7ACB\u6545\u5BAE\u535A\u7269\u9662"}),"\uFF1A\u9928\u85CF\u8C50\u5BCC\uFF0C\u4E0B\u96E8\u5929\u4E5F\u5F88\u9069\u5408\u3002"]}),(0,e.jsxs)("li",{children:[(0,e.jsx)("strong",{children:"\u677E\u5C71\u6587\u5275\u5712\u5340"}),"\uFF1A\u6587\u5275\u5E97\u5BB6\u8207\u5C55\u89BD\u96C6\u4E2D\uFF0C\u9644\u8FD1\u4E5F\u6709\u9910\u5EF3\u53EF\u4EE5\u5B89\u6392\u665A\u9910\u3002"]}),(0,e.jsxs)("li",{children:[(0,e.jsx)("strong",{children:"\u967D\u660E\u5C71\u6216\u8C61\u5C71\u6B65\u9053"}),"\uFF1A\u508D\u665A\u4E0A\u5C71\u770B\u53F0\u5317\u591C\u666F\uFF0C\u8A18\u5F97\u5E36\u5916\u5957\u3002"]})]}),(0,e.jsx)("p",{className:"tip",children:"\u63D0\u9192\uFF1A\u6D3B\u52D5\u6642\u9593\u8207\u71DF\u696D\u72C0\u6CC1\u53EF\u80FD\u8B8A\u52D5\uFF0C\u51FA\u767C\u524D\u8ACB\u5148\u67E5\u8A62\u5B98\u65B9\u7DB2\u7AD9\u6216\u5730\u5716\u78BA\u8A8D\u3002"})]})}var k=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .app {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #e0e7ff, #fdf2f8);
    font-family: "Microsoft JhengHei", "PingFang TC", system-ui, sans-serif;
    padding: 16px;
  }
  .chat {
    width: 100%;
    max-width: 560px;
    height: 640px;
    max-height: 92vh;
    background: #fff;
    border-radius: 18px;
    box-shadow: 0 12px 40px rgba(30, 41, 59, 0.15);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .chat header {
    padding: 16px 20px;
    font-weight: 700;
    font-size: 18px;
    color: #1e293b;
    border-bottom: 1px solid #e2e8f0;
  }
  .messages {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .row { display: flex; gap: 10px; align-items: flex-start; }
  .row.user { justify-content: flex-end; }
  .avatar {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: linear-gradient(135deg, #6366f1, #ec4899);
    color: #fff;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .bubble {
    max-width: 80%;
    padding: 12px 16px;
    border-radius: 16px;
    line-height: 1.6;
    font-size: 15px;
    color: #1e293b;
    word-break: break-word;
  }
  .user-b {
    background: #6366f1;
    color: #fff;
    border-bottom-right-radius: 4px;
  }
  .ai-b {
    background: #f1f5f9;
    border-bottom-left-radius: 4px;
  }
  .thinking {
    display: flex;
    align-items: center;
    gap: 12px;
    color: #64748b;
  }
  .orb-wrap {
    width: 64px;
    height: 64px;
    perspective: 400px;
    flex-shrink: 0;
  }
  .orb {
    position: relative;
    width: 100%;
    height: 100%;
    transform-style: preserve-3d;
    animation: spin 3s linear infinite;
  }
  .orb-dot {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 6px;
    height: 6px;
    margin: -3px 0 0 -3px;
    border-radius: 50%;
    box-shadow: 0 0 6px currentColor;
    animation: pulse 1.2s ease-in-out infinite;
  }
  @keyframes spin {
    from { transform: rotateY(0deg) rotateX(-15deg); }
    to { transform: rotateY(360deg) rotateX(-15deg); }
  }
  @keyframes pulse {
    0%, 100% { opacity: 0.35; }
    50% { opacity: 1; }
  }
  .answer p { margin: 0 0 8px; }
  .answer ol { margin: 0 0 8px; padding-left: 20px; }
  .answer li { margin-bottom: 6px; }
  .answer .tip { font-size: 13px; color: #64748b; margin-bottom: 0; }
  .footer {
    padding: 14px 20px;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: flex-end;
  }
  .footer button {
    padding: 10px 24px;
    border: none;
    border-radius: 999px;
    background: #6366f1;
    color: #fff;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s, transform 0.1s;
  }
  .footer button:hover:not(:disabled) { background: #4f46e5; }
  .footer button:active:not(:disabled) { transform: scale(0.97); }
  .footer button:disabled {
    background: #a5b4fc;
    cursor: not-allowed;
  }
`;function d(){let[o,t]=(0,i.useState)("idle"),r=(0,i.useRef)(null);return(0,i.useEffect)(()=>()=>clearTimeout(r.current),[]),(0,e.jsxs)("div",{className:"app",children:[(0,e.jsx)("style",{children:k}),(0,e.jsxs)("div",{className:"chat",children:[(0,e.jsx)("header",{children:"AI \u52A9\u7406"}),(0,e.jsxs)("div",{className:"messages",children:[(0,e.jsx)("div",{className:"row user",children:(0,e.jsx)("div",{className:"bubble user-b",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"})}),o==="thinking"&&(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("div",{className:"avatar",children:"AI"}),(0,e.jsxs)("div",{className:"bubble ai-b thinking",children:[(0,e.jsx)(w,{}),(0,e.jsx)("span",{children:"\u601D\u8003\u4E2D\u2026"})]})]}),o==="done"&&(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("div",{className:"avatar",children:"AI"}),(0,e.jsx)("div",{className:"bubble ai-b",children:(0,e.jsx)(y,{})})]})]}),(0,e.jsx)("div",{className:"footer",children:(0,e.jsx)("button",{"data-testid":"go",onClick:()=>{clearTimeout(r.current),t("thinking"),r.current=setTimeout(()=>t("done"),5e3)},disabled:o==="thinking",children:o==="idle"?"\u958B\u59CB":o==="thinking"?"\u601D\u8003\u4E2D\u2026":"\u91CD\u65B0\u958B\u59CB"})})]})]})}(0,g.createRoot)(document.getElementById("root")).render(b.default.createElement(d));
