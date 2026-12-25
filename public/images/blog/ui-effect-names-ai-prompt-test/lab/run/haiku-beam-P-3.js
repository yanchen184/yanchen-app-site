import{b as v}from"./c-57MNAJFG.js";import{a as p,b as f}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var g=a(p(),1),b=a(v(),1);var r=a(p(),1),e=a(f(),1),w=`
@property --angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}

@keyframes spin {
  to { --angle: 360deg; }
}

body {
  margin: 0;
}

.page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #f3f4f6;
  font-family: system-ui, "Microsoft JhengHei", "PingFang TC", sans-serif;
}

.card {
  width: min(560px, 92vw);
  background: #fff;
  border-radius: 16px;
  padding: 28px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  box-sizing: border-box;
}

.title {
  margin: 0 0 18px;
  font-size: 22px;
  color: #111827;
}

.frame {
  position: relative;
  padding: 2px;
  border-radius: 14px;
  background: #d1d5db;
  transition: box-shadow 0.3s;
}

.frame.loading {
  background: conic-gradient(
    from var(--angle),
    #d1d5db 0deg,
    #d1d5db 230deg,
    #38bdf8 300deg,
    #c4b5fd 330deg,
    #d1d5db 360deg
  );
  animation: spin 1.6s linear infinite;
  box-shadow: 0 0 14px rgba(56, 189, 248, 0.45);
}

.frame textarea {
  display: block;
  width: 100%;
  box-sizing: border-box;
  border: none;
  border-radius: 12px;
  padding: 12px 14px;
  font: inherit;
  font-size: 16px;
  line-height: 1.5;
  color: #111827;
  background: #fff;
  resize: vertical;
  outline: none;
}

.frame textarea:disabled {
  background: #f9fafb;
  color: #6b7280;
}

.row {
  display: flex;
  justify-content: flex-end;
  margin-top: 14px;
}

.btn {
  padding: 10px 22px;
  border: none;
  border-radius: 10px;
  background: #2563eb;
  color: #fff;
  font-size: 15px;
  cursor: pointer;
}

.btn:hover:not(:disabled) {
  background: #1d4ed8;
}

.btn:disabled {
  background: #93c5fd;
  cursor: not-allowed;
}

.answer {
  margin-top: 20px;
  min-height: 24px;
  font-size: 16px;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.muted {
  color: #6b7280;
}
`;function n(){let[i,m]=(0,r.useState)(""),[u,d]=(0,r.useState)("idle"),[x,s]=(0,r.useState)(""),l=(0,r.useRef)(null);(0,r.useEffect)(()=>()=>clearTimeout(l.current),[]);let t=u==="loading",c=()=>{if(t)return;let o=i.replace(/\s+/g," ").trim();d("loading"),s(""),l.current=setTimeout(()=>{let h=Array.from(o).length>20?Array.from(o).slice(0,20).join("")+"\u2026":o;s(o?`\u95DC\u65BC\u300C${h}\u300D\uFF1A\u9019\u662F\u793A\u7BC4\u56DE\u7B54\u3002`:"\u4F60\u6C92\u6709\u8F38\u5165\u554F\u984C\uFF0C\u4F46\u6211\u6536\u5230\u4E86\u7A7A\u767D\u7684\u63D0\u554F\u3002"),d("done")},5e3)};return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:w}),(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u63D0\u554F"}),(0,e.jsx)("div",{className:`frame ${t?"loading":""}`,children:(0,e.jsx)("textarea",{value:i,onChange:o=>m(o.target.value),onKeyDown:o=>{(o.ctrlKey||o.metaKey)&&o.key==="Enter"&&c()},disabled:t,rows:4,placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\u2026\uFF08\u53EF\u63DB\u884C\uFF0CCtrl/\u2318 + Enter \u9001\u51FA\uFF09"})}),(0,e.jsx)("div",{className:"row",children:(0,e.jsx)("button",{"data-testid":"go",className:"btn",onClick:c,disabled:t,children:t?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})}),(0,e.jsx)("div",{className:"answer","aria-live":"polite",children:t?(0,e.jsx)("span",{className:"muted",children:"\u601D\u8003\u4E2D\u2026"}):x})]})]})}(0,b.createRoot)(document.getElementById("root")).render(g.default.createElement(n));
