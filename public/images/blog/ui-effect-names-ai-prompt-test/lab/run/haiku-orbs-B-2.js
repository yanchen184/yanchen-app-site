import{b}from"./c-57MNAJFG.js";import{a as l,b as c}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var p=i(l(),1),m=i(b(),1);var n=i(l(),1),e=i(c(),1),o=5e3,h=["#a78bfa","#67e8f9","#f472b6","#fde68a"],u=[{title:"\u83EF\u5C71\u6587\u5275\u5712\u5340",desc:"\u5E02\u96C6\u3001\u5C55\u89BD\u8207\u7368\u7ACB\u5496\u5561\u5E97\u5F88\u591A\uFF0C\u9069\u5408\u4E0B\u5348\u6162\u6162\u901B\u3002",tag:"\u5348\u5F8C"},{title:"\u5927\u7A3B\u57D5\u78BC\u982D\u8207\u8FEA\u5316\u8857",desc:"\u8001\u8857\u6563\u6B65\u3001\u5E74\u8CA8\u8207\u5728\u5730\u5C0F\u5403\uFF0C\u508D\u665A\u6C23\u6C1B\u6700\u597D\u3002",tag:"\u508D\u665A"},{title:"\u53F0\u5317\u690D\u7269\u5712",desc:"\u6A39\u852D\u591A\u3001\u9069\u5408\u4E0A\u5348\u6563\u6B65\uFF0C\u62CD\u7167\u8207\u91CE\u9910\u90FD\u53EF\u4EE5\u3002",tag:"\u4E0A\u5348"},{title:"\u8C61\u5C71\u6B65\u9053",desc:"\u6B65\u7A0B\u4E0D\u9577\uFF0C\u508D\u665A\u4E0A\u53BB\u53EF\u4EE5\u770B\u53F0\u5317 101 \u8207\u5E02\u5340\u591C\u666F\u3002",tag:"\u508D\u665A"},{title:"\u58EB\u6797\u591C\u5E02\u6216\u9952\u6CB3\u591C\u5E02",desc:"\u9031\u672B\u665A\u9910\u7684\u71B1\u9580\u9078\u64C7\uFF0C\u5C0F\u5403\u7A2E\u985E\u591A\uFF0C\u5EFA\u8B70\u63D0\u65E9\u524D\u5F80\u3002",tag:"\u665A\u4E0A"}];function y({seconds:a}){let s=Math.min(a/(o/1e3),1)*100;return(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)("div",{className:"orbs","aria-hidden":"true",children:h.map((r,t)=>(0,e.jsx)("span",{className:"orb",style:{"--c":r,animationDelay:`${t*.15}s`}},r))}),(0,e.jsxs)("div",{className:"thinking-text",children:["\u601D\u8003\u4E2D\u2026 ",a.toFixed(1),"s / 5s"]}),(0,e.jsx)("div",{className:"bar",children:(0,e.jsx)("div",{className:"bar-fill",style:{width:`${s}%`}})})]})}function v(){return(0,e.jsxs)("div",{className:"answer",children:[(0,e.jsx)("p",{className:"answer-intro",children:"\u9019\u500B\u9031\u672B\uFF0812/26\u201312/27\uFF09\u5728\u53F0\u5317\uFF0C\u53EF\u4EE5\u8003\u616E\u4EE5\u4E0B\u5E7E\u500B\u5730\u9EDE\u3002\u5BE6\u969B\u6D3B\u52D5\u8207\u71DF\u696D\u6642\u9593\u8ACB\u51FA\u767C\u524D\u81F3\u5B98\u65B9\u7DB2\u7AD9\u78BA\u8A8D\u3002"}),(0,e.jsx)("ul",{className:"answer-list",children:u.map(a=>(0,e.jsxs)("li",{className:"answer-item",children:[(0,e.jsxs)("div",{className:"answer-head",children:[(0,e.jsx)("strong",{children:a.title}),(0,e.jsx)("span",{className:"tag",children:a.tag})]}),(0,e.jsx)("div",{className:"answer-desc",children:a.desc})]},a.title))}),(0,e.jsx)("p",{className:"answer-tip",children:"\u63D0\u793A\uFF1A\u9031\u672B\u4EBA\u6F6E\u8F03\u591A\uFF0C\u5EFA\u8B70\u5B89\u6392\u5927\u773E\u904B\u8F38\uFF0C\u4E26\u9810\u7559\u6392\u968A\u6642\u9593\u3002"})]})}function d(){let[a,s]=(0,n.useState)("idle"),[r,t]=(0,n.useState)(0);return(0,n.useEffect)(()=>{if(a!=="thinking")return;let f=Date.now(),g=setInterval(()=>{t(Math.min((Date.now()-f)/1e3,o/1e3))},100),x=setTimeout(()=>{t(o/1e3),s("done")},o);return()=>{clearInterval(g),clearTimeout(x)}},[a]),(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:w}),(0,e.jsx)("div",{className:"app",children:(0,e.jsxs)("div",{className:"chat",children:[(0,e.jsx)("div",{className:"msg-user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"}),a==="idle"&&(0,e.jsx)("div",{className:"ai ai-hint",children:"\u6309\u4E0B\u300C\u958B\u59CB\u300D\uFF0CAI \u6703\u5E6B\u4F60\u6574\u7406\u9031\u672B\u884C\u7A0B\u5EFA\u8B70\u3002"}),a!=="idle"&&(0,e.jsxs)("div",{className:"ai",children:[(0,e.jsx)("div",{className:"ai-label",children:"AI \u52A9\u7406"}),a==="thinking"?(0,e.jsx)(y,{seconds:r}):(0,e.jsx)(v,{})]}),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{type:"button","data-testid":"go",className:"go",onClick:()=>{t(0),s("thinking")},disabled:a==="thinking",children:a==="idle"?"\u958B\u59CB":a==="thinking"?"\u601D\u8003\u4E2D\u2026":"\u91CD\u65B0\u958B\u59CB"})})]})})]})}var w=`
* { box-sizing: border-box; }

.app {
  min-height: 100vh;
  background: linear-gradient(180deg, #0f172a, #1e293b);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 40px 16px;
  font-family: system-ui, "Microsoft JhengHei", "PingFang TC", sans-serif;
  color: #e2e8f0;
}

.chat {
  width: 100%;
  max-width: 640px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.msg-user {
  align-self: flex-end;
  background: #2563eb;
  color: #fff;
  padding: 12px 16px;
  border-radius: 18px 18px 4px 18px;
  max-width: 80%;
  line-height: 1.5;
}

.ai {
  align-self: stretch;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 18px 18px 18px 4px;
  padding: 16px 18px;
  min-height: 60px;
  animation: fadeIn 0.4s ease;
}

.ai-hint {
  color: #94a3b8;
  font-size: 14px;
}

.ai-label {
  font-size: 12px;
  color: #94a3b8;
  margin-bottom: 8px;
}

/* ---------- Thinking orbs ---------- */
.thinking {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
}

.orbs {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  height: 60px;
}

.orb {
  position: relative;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 30% 30%,
    #ffffff 0%,
    var(--c) 45%,
    transparent 75%
  );
  box-shadow: 0 0 14px var(--c), 0 0 30px var(--c);
  animation: orbFloat 1.2s ease-in-out infinite;
}

.orb::after {
  content: "";
  position: absolute;
  inset: -10px;
  border-radius: 50%;
  border: 1px solid var(--c);
  opacity: 0;
  animation: orbRing 1.2s ease-out infinite;
  animation-delay: inherit;
}

.thinking-text {
  font-size: 14px;
  color: #cbd5e1;
  font-variant-numeric: tabular-nums;
}

.bar {
  width: 100%;
  max-width: 320px;
  height: 4px;
  background: #334155;
  border-radius: 999px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #a78bfa, #67e8f9, #f472b6);
  transition: width 0.1s linear;
}

@keyframes orbFloat {
  0%, 100% { transform: translateY(0) scale(1); opacity: 0.7; }
  50% { transform: translateY(-12px) scale(1.25); opacity: 1; }
}

@keyframes orbRing {
  0% { transform: scale(0.6); opacity: 0.8; }
  100% { transform: scale(1.6); opacity: 0; }
}

/* ---------- Answer ---------- */
.answer-intro {
  margin: 0 0 12px;
  line-height: 1.6;
  color: #e2e8f0;
}

.answer-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.answer-item {
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 12px 14px;
  animation: fadeUp 0.4s ease both;
}

.answer-item:nth-child(2) { animation-delay: 0.08s; }
.answer-item:nth-child(3) { animation-delay: 0.16s; }
.answer-item:nth-child(4) { animation-delay: 0.24s; }
.answer-item:nth-child(5) { animation-delay: 0.32s; }

.answer-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.answer-desc {
  font-size: 14px;
  color: #94a3b8;
  line-height: 1.5;
}

.tag {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 999px;
  background: #312e81;
  color: #c4b5fd;
  white-space: nowrap;
}

.answer-tip {
  margin: 12px 0 0;
  font-size: 13px;
  color: #94a3b8;
}

/* ---------- Button ---------- */
.actions {
  display: flex;
  justify-content: flex-end;
}

.go {
  background: linear-gradient(135deg, #7c3aed, #2563eb);
  color: #fff;
  border: none;
  border-radius: 999px;
  padding: 10px 24px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(124, 58, 237, 0.35);
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.go:hover:not(:disabled) { transform: translateY(-1px); }
.go:disabled { opacity: 0.6; cursor: not-allowed; }

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}

@media (prefers-reduced-motion: reduce) {
  .orb, .orb::after, .answer-item, .ai { animation: none; }
}
`;(0,m.createRoot)(document.getElementById("root")).render(p.default.createElement(d));
