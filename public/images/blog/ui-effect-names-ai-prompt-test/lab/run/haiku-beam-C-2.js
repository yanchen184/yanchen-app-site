import{b as y}from"./c-57MNAJFG.js";import{a as u,b as g}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var x=r(u(),1),h=r(y(),1);var o=r(u(),1),t=r(g(),1),b=["\u9019\u500B\u554F\u984C\u7684\u95DC\u9375\u5728\u65BC\u5148\u91D0\u6E05\u76EE\u6A19\uFF0C\u518D\u9010\u6B65\u62C6\u89E3\u3002","\u6839\u64DA\u76EE\u524D\u7684\u8CC7\u8A0A\uFF0C\u6211\u7684\u5EFA\u8B70\u662F\u5148\u5F9E\u6700\u5C0F\u7684\u53EF\u884C\u65B9\u6848\u958B\u59CB\u3002","\u7C21\u55AE\u4F86\u8AAA\uFF1A\u7B54\u6848\u53D6\u6C7A\u65BC\u4F60\u7684\u4F7F\u7528\u60C5\u5883\uFF0C\u4F46\u901A\u5E38\u503C\u5F97\u4E00\u8A66\u3002","\u6211\u7684\u770B\u6CD5\u662F\uFF1A\u5148\u78BA\u8A8D\u5047\u8A2D\uFF0C\u518D\u6C7A\u5B9A\u4E0B\u4E00\u6B65\u3002"];function v(e){let i=b[Math.floor(Math.random()*b.length)];return e?`\u95DC\u65BC\u300C${e.replace(/\s+/g," ").slice(0,30)}\u300D\uFF1A${i}`:`\u4F60\u6C92\u6709\u8F38\u5165\u554F\u984C\uFF0C\u4E0D\u904E\u6211\u9084\u662F\u56DE\u7B54\u4F60\uFF1A${i}`}function p(){let[e,i]=(0,o.useState)(""),[s,l]=(0,o.useState)("idle"),[c,f]=(0,o.useState)(""),d=(0,o.useRef)(null);(0,o.useEffect)(()=>()=>clearTimeout(d.current),[]);let a=s==="loading",m=()=>{if(a)return;let n=e.trim();l("loading"),f(""),clearTimeout(d.current),d.current=setTimeout(()=>{f(v(n)),l("done")},5e3)};return(0,t.jsx)("div",{className:"page",children:(0,t.jsx)("div",{className:`frame ${a?"on":""}`,children:(0,t.jsxs)("div",{className:"card",children:[(0,t.jsx)("textarea",{className:"input",placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\uFF08Ctrl/\u2318 + Enter \u9001\u51FA\uFF09",value:e,onChange:n=>i(n.target.value),onKeyDown:n=>{n.key==="Enter"&&(n.ctrlKey||n.metaKey)&&(n.preventDefault(),m())},disabled:a,rows:4}),(0,t.jsx)("div",{className:"row",children:(0,t.jsx)("button",{"data-testid":"go",className:"btn",onClick:m,disabled:a,children:a?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})}),s==="done"&&(0,t.jsx)("p",{className:"answer",title:c,children:c})]})})})}var w=`
@property --angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}

@keyframes beam-spin {
  to { --angle: 360deg; }
}

* { box-sizing: border-box; }

body {
  margin: 0;
}

.page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f4f6fb;
  font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
  padding: 24px;
}

/* \u5916\u6846\uFF1A\u7559\u51FA 1.5px \u7D66\u5149\u675F */
.frame {
  position: relative;
  width: min(560px, 92vw);
  border-radius: 18px;
  padding: 1.5px;
}

/* \u5149\u675F\uFF1A\u53EA\u756B\u5728\u5916\u6846\u7684 1.5px \u74B0\u4E0A\uFF0C\u4E26\u6301\u7E8C\u65CB\u8F49\uFF083 \u79D2\u4E00\u5708\uFF09 */
.frame::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1.5px;
  pointer-events: none;
  background: conic-gradient(
    from var(--angle),
    transparent 0deg,
    transparent 280deg,
    #60a5fa 320deg,
    #ffffff 345deg,
    #60a5fa 358deg,
    transparent 360deg
  );
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#000 0 0) content-box exclude,
    linear-gradient(#000 0 0);
  opacity: 0;
  transition: opacity 0.6s ease;
  animation: beam-spin 3s linear infinite;
}

.frame.on::before {
  opacity: 1;
}

.card {
  position: relative;
  background: #ffffff;
  border-radius: 16.5px;
  box-shadow: 0 6px 24px rgba(15, 23, 42, 0.08);
  padding: 16px;
}

.input {
  width: 100%;
  min-height: 96px;
  resize: vertical;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px 14px;
  font: inherit;
  font-size: 15px;
  line-height: 1.5;
  color: #0f172a;
  background: #f8fafc;
  outline: none;
  transition: border-color 0.2s;
}

.input:focus {
  border-color: #60a5fa;
  background: #fff;
}

.input:disabled {
  opacity: 0.7;
}

.row {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}

.btn {
  background: #0f172a;
  color: #fff;
  border: none;
  border-radius: 10px;
  padding: 10px 22px;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.1s;
}

.btn:hover:not(:disabled) {
  opacity: 0.88;
}

.btn:active:not(:disabled) {
  transform: scale(0.98);
}

.btn:disabled {
  opacity: 0.6;
  cursor: wait;
}

.answer {
  margin: 16px 0 0;
  padding-top: 14px;
  border-top: 1px solid #e2e8f0;
  color: #1e293b;
  font-size: 15px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (prefers-reduced-motion: reduce) {
  .frame::before {
    animation-duration: 6s;
  }
}
`;if(typeof document<"u"&&!document.getElementById("ask-box-style")){let e=document.createElement("style");e.id="ask-box-style",e.textContent=w,document.head.appendChild(e)}(0,h.createRoot)(document.getElementById("root")).render(x.default.createElement(p));
