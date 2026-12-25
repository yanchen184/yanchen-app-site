import{b as j}from"./c-57MNAJFG.js";import{a as M,b as A}from"./c-K5K75P3W.js";import{b as f}from"./c-427Z5ASM.js";var R=f(M(),1),T=f(j(),1);var n=f(M(),1),t=f(A(),1),q=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .app {
    min-height: 100vh;
    background: #f3f4f8;
    display: flex;
    justify-content: center;
    padding: 24px 16px;
    font-family: system-ui, -apple-system, "Microsoft JhengHei", "PingFang TC", sans-serif;
    color: #1f2937;
  }
  .chat {
    width: 100%;
    max-width: 640px;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 8px 30px rgba(0,0,0,0.08);
    display: flex;
    flex-direction: column;
    height: calc(100vh - 48px);
    min-height: 480px;
    overflow: hidden;
  }
  .chat-header {
    padding: 16px 20px;
    border-bottom: 1px solid #e5e7eb;
    font-weight: 600;
    font-size: 16px;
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
    width: 32px; height: 32px; border-radius: 50%;
    background: #6366f1; color: #fff;
    display: flex; align-items: center; justify-content: center;
    font-size: 13px; font-weight: 600; flex-shrink: 0;
  }
  .bubble {
    max-width: 80%;
    padding: 10px 14px;
    border-radius: 14px;
    line-height: 1.6;
    font-size: 15px;
    white-space: pre-wrap;
  }
  .bubble.user {
    background: #6366f1; color: #fff;
    border-bottom-right-radius: 4px;
  }
  .bubble.ai {
    background: #f1f2f6; color: #1f2937;
    border-bottom-left-radius: 4px;
  }
  .thinking {
    display: flex; align-items: center; gap: 10px;
    color: #6b7280; font-size: 14px;
  }
  .footer {
    padding: 14px 20px;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: flex-end;
  }
  .btn {
    padding: 10px 22px;
    border: none;
    border-radius: 10px;
    background: #6366f1;
    color: #fff;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s, opacity 0.2s;
  }
  .btn:hover:not(:disabled) { background: #4f46e5; }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .answer-title { font-weight: 700; margin-bottom: 6px; }
  .answer-list { margin: 0; padding-left: 18px; }
  .answer-list li { margin-bottom: 4px; }
  .answer-note { margin-top: 8px; color: #6b7280; font-size: 13px; }
`,C=["\u83EF\u5C71\u6587\u5275\u5712\u5340\uFF1A\u5047\u65E5\u5E38\u6709\u5E02\u96C6\u3001\u5C55\u89BD\u8207\u624B\u4F5C\u6524\u4F4D\uFF0C\u9069\u5408\u901B\u4E00\u6574\u500B\u4E0B\u5348\u3002","\u5927\u7A3B\u57D5\u78BC\u982D\u8207\u8FEA\u5316\u8857\uFF1A\u6563\u6B65\u770B\u8001\u5EFA\u7BC9\uFF0C\u508D\u665A\u5728\u6CB3\u5CB8\u5439\u98A8\u5F88\u8212\u670D\u3002","\u677E\u5C71\u6587\u5275\u5712\u5340\uFF1A\u56FA\u5B9A\u6709\u8A2D\u8A08\u5C55\u8207\u85DD\u6587\u6D3B\u52D5\uFF0C\u53EF\u4EE5\u5148\u67E5\u5B98\u7DB2\u6A94\u671F\u3002","\u5927\u5B89\u68EE\u6797\u516C\u5712\uFF1A\u5047\u65E5\u6709\u6236\u5916\u97F3\u6A02\u6216\u91CE\u9910\u6D3B\u52D5\uFF0C\u9069\u5408\u653E\u9B06\u3002","\u58EB\u6797\u591C\u5E02\u8207\u6DE1\u6C34\u6CB3\u5CB8\uFF1A\u9031\u672B\u4EBA\u591A\uFF0C\u5EFA\u8B70\u642D\u6377\u904B\u907F\u958B\u585E\u8ECA\uFF0C\u665A\u4E0A\u518D\u901B\u3002"];function F({size:e=56,dots:r=90}){let l=(0,n.useRef)(null);return(0,n.useEffect)(()=>{let c=l.current,o=c.getContext("2d"),i=window.devicePixelRatio||1;c.width=e*i,c.height=e*i,o.setTransform(i,0,0,i,0,0);let x=[],I=Math.PI*(3-Math.sqrt(5));for(let s=0;s<r;s++){let d=1-s/(r-1)*2,p=Math.sqrt(1-d*d),a=I*s;x.push({x:Math.cos(a)*p,y:d,z:Math.sin(a)*p})}let u=.4,g=Math.cos(u),m=Math.sin(u),v=e/2-5,b=0,w,y=()=>{o.clearRect(0,0,e,e);let s=Math.cos(b),d=Math.sin(b),p=e/2;for(let a of x){let S=a.x*s+a.z*d,k=-a.x*d+a.z*s,E=a.y*g-k*m,N=(a.y*m+k*g+1)/2,P=.15+N*.85,z=.8+N*1.4;o.beginPath(),o.fillStyle=`rgba(99, 102, 241, ${P})`,o.arc(p+S*v,p+E*v,z,0,Math.PI*2),o.fill()}b+=.03,w=requestAnimationFrame(y)};return y(),()=>cancelAnimationFrame(w)},[e,r]),(0,t.jsx)("canvas",{ref:l,style:{width:e,height:e},"aria-label":"\u601D\u8003\u4E2D"})}function h(){let[e,r]=(0,n.useState)("idle"),l=(0,n.useRef)(null);(0,n.useEffect)(()=>()=>clearTimeout(l.current),[]);let c=()=>{e!=="thinking"&&(clearTimeout(l.current),r("thinking"),l.current=setTimeout(()=>r("done"),5e3))},o=e==="idle"?"\u958B\u59CB":e==="thinking"?"\u601D\u8003\u4E2D\u2026":"\u91CD\u65B0\u958B\u59CB";return(0,t.jsxs)("div",{className:"app",children:[(0,t.jsx)("style",{children:q}),(0,t.jsxs)("div",{className:"chat",children:[(0,t.jsx)("div",{className:"chat-header",children:"AI \u52A9\u7406"}),(0,t.jsxs)("div",{className:"messages",role:"log","aria-live":"polite",children:[(0,t.jsx)("div",{className:"row user",children:(0,t.jsx)("div",{className:"bubble user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"})}),e==="thinking"&&(0,t.jsxs)("div",{className:"row",children:[(0,t.jsx)("div",{className:"avatar",children:"AI"}),(0,t.jsxs)("div",{className:"bubble ai thinking",children:[(0,t.jsx)(F,{}),(0,t.jsx)("span",{children:"AI \u6B63\u5728\u601D\u8003\u2026"})]})]}),e==="done"&&(0,t.jsxs)("div",{className:"row",children:[(0,t.jsx)("div",{className:"avatar",children:"AI"}),(0,t.jsxs)("div",{className:"bubble ai",children:[(0,t.jsx)("div",{className:"answer-title",children:"\u4EE5\u4E0B\u662F\u53F0\u5317\u9069\u5408\u9031\u672B\u53BB\u7684\u5E7E\u500B\u5730\u65B9\uFF1A"}),(0,t.jsx)("ul",{className:"answer-list",children:C.map(i=>(0,t.jsx)("li",{children:i},i))}),(0,t.jsx)("div",{className:"answer-note",children:"\u6D3B\u52D5\u6642\u9593\u6703\u8B8A\u52D5\uFF0C\u51FA\u9580\u524D\u5EFA\u8B70\u5230\u5404\u5834\u9928\u5B98\u7DB2\u6216\u6587\u5316\u5C40\u6D3B\u52D5\u9801\u78BA\u8A8D\u3002"})]})]})]}),(0,t.jsx)("div",{className:"footer",children:(0,t.jsx)("button",{type:"button",className:"btn","data-testid":"go",onClick:c,disabled:e==="thinking",children:o})})]})]})}(0,T.createRoot)(document.getElementById("root")).render(R.default.createElement(h));
