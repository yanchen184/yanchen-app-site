import{b as c}from"./c-57MNAJFG.js";import{a as s,b as l}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var d=a(s(),1),p=a(c(),1);var t=a(s(),1),e=a(l(),1),f=`
*{box-sizing:border-box}
body{margin:0}
.page{min-height:100vh;display:flex;justify-content:center;align-items:center;background:#f3f4f8;font-family:system-ui,-apple-system,"Microsoft JhengHei","PingFang TC",sans-serif;padding:24px;color:#1f2330}
.chat{width:100%;max-width:640px;background:#fff;border-radius:20px;box-shadow:0 10px 40px rgba(30,40,80,.12);padding:24px;display:flex;flex-direction:column;gap:20px}
.title{margin:0;font-size:16px;font-weight:600;color:#6b7280}
.row{display:flex;gap:12px;align-items:flex-start}
.row.user{justify-content:flex-end}
.avatar{flex:0 0 36px;height:36px;border-radius:50%;background:#4f6bed;color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700}
.bubble{padding:14px 16px;border-radius:16px;line-height:1.7;font-size:15px}
.bubble.user{max-width:80%;background:#4f6bed;color:#fff;border-bottom-right-radius:4px}
.bubble.ai{flex:1;min-width:0;background:#f1f3f9;border-bottom-left-radius:4px;min-height:64px;display:flex;align-items:center}
.answer{margin:0;padding-left:20px}
.answer li{margin-bottom:6px}
.answer-tip{margin:10px 0 0;font-size:13px;color:#6b7280}

.thinking{display:flex;align-items:center;gap:14px}
.think-text{font-size:15px;color:#4b5563}

.orbs{position:relative;width:64px;height:64px;flex:0 0 64px}
.orbs-spin{position:absolute;inset:0;animation:orb-spin 9s linear infinite;will-change:transform}
.ring{position:absolute;inset:0}
.dot{position:absolute;left:50%;top:0;width:22px;height:22px;margin-left:-11px;border-radius:50%;
  background:radial-gradient(circle at 35% 35%,#fff 0 12%,var(--c) 45%,transparent 72%);
  box-shadow:0 0 14px var(--c);opacity:.95}
@keyframes orb-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion: reduce){.orbs-spin{animation-duration:20s}}

.go{align-self:flex-end;padding:10px 22px;border:0;border-radius:999px;background:#4f6bed;color:#fff;font-size:15px;cursor:pointer;transition:opacity .2s}
.go:hover:not(:disabled){opacity:.9}
.go:disabled{opacity:.5;cursor:not-allowed}
`,g=[{deg:0,color:"#7c9cff"},{deg:120,color:"#ff8fb1"},{deg:240,color:"#6ee7c1"}];function b(){return(0,e.jsx)("div",{className:"orbs","aria-hidden":"true",children:(0,e.jsx)("div",{className:"orbs-spin",children:g.map(i=>(0,e.jsx)("div",{className:"ring",style:{transform:`rotate(${i.deg}deg)`},children:(0,e.jsx)("span",{className:"dot",style:{"--c":i.color}})},i.deg))})})}function m(){return(0,e.jsxs)("div",{children:[(0,e.jsxs)("ol",{className:"answer",children:[(0,e.jsx)("li",{children:"\u83EF\u5C71\u6587\u5275\u5712\u5340\uFF1A\u5047\u65E5\u5E38\u6709\u5E02\u96C6\u8207\u5C55\u89BD\uFF0C\u5BA4\u5167\u5916\u7A7A\u9593\u90FD\u9069\u5408\u901B\u8857\u62CD\u7167\u3002"}),(0,e.jsx)("li",{children:"\u5927\u7A3B\u57D5\u78BC\u982D\u8207\u8FEA\u5316\u8857\uFF1A\u4E0B\u5348\u6563\u6B65\uFF0C\u508D\u665A\u53EF\u4EE5\u9806\u8DEF\u5403\u53F0\u5317\u8001\u8857\u5C0F\u5403\u3002"}),(0,e.jsx)("li",{children:"\u5927\u5B89\u68EE\u6797\u516C\u5712\u6216\u4E2D\u6B63\u7D00\u5FF5\u5802\uFF1A\u5929\u6C23\u597D\u6642\u9069\u5408\u91CE\u9910\u3001\u9A0E\u8ECA\u6216\u6162\u8DD1\u3002"}),(0,e.jsx)("li",{children:"\u677E\u5C71\u6587\u5275\u5712\u5340\u6216\u58EB\u6797\u5B98\u90B8\uFF1A\u9069\u5408\u534A\u5929\u7684\u6587\u85DD\u8207\u6B77\u53F2\u884C\u7A0B\u3002"})]}),(0,e.jsx)("p",{className:"answer-tip",children:"\u63D0\u9192\uFF1A\u9019\u500B\u9031\u672B\u662F 12/26\u201312/27\uFF0C\u8056\u8A95\u5047\u671F\u5F8C\u7684\u6D3B\u52D5\u5834\u6B21\u548C\u71DF\u696D\u6642\u9593\u53EF\u80FD\u8ABF\u6574\uFF0C\u51FA\u767C\u524D\u8ACB\u5230\u5B98\u65B9\u7DB2\u7AD9\u78BA\u8A8D\u3002"})]})}function r(){let[i,n]=(0,t.useState)("idle"),o=(0,t.useRef)(null);return(0,t.useEffect)(()=>()=>clearTimeout(o.current),[]),(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:f}),(0,e.jsxs)("main",{className:"chat",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u52A9\u7406"}),(0,e.jsx)("div",{className:"row user",children:(0,e.jsx)("div",{className:"bubble user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"})}),i!=="idle"&&(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("div",{className:"avatar",children:"AI"}),(0,e.jsx)("div",{className:"bubble ai",children:i==="thinking"?(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(b,{}),(0,e.jsx)("span",{className:"think-text",children:"\u601D\u8003\u4E2D\uFF0C\u6B63\u5728\u6574\u7406\u53F0\u5317\u9031\u672B\u7684\u6D3B\u52D5\u2026"})]}):(0,e.jsx)(m,{})})]}),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"go",onClick:()=>{clearTimeout(o.current),n("thinking"),o.current=setTimeout(()=>n("done"),5e3)},disabled:i==="thinking",children:i==="idle"?"\u958B\u59CB":i==="thinking"?"\u601D\u8003\u4E2D\u2026":"\u91CD\u65B0\u958B\u59CB"})]})]})}(0,p.createRoot)(document.getElementById("root")).render(d.default.createElement(r));
