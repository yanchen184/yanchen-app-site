import{b as h}from"./c-57MNAJFG.js";import{a as p,b as g}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var u=o(p(),1),b=o(h(),1);var n=o(p(),1),e=o(g(),1),w=`
@property --angle {
  syntax: '<angle>';
  initial-value: 0deg;
  inherits: false;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
}

.page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #f3f4f6;
  font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
  color: #111827;
}

.card {
  width: 100%;
  max-width: 560px;
  background: #ffffff;
  border-radius: 16px;
  padding: 28px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
}

.title {
  margin: 0 0 16px;
  font-size: 22px;
  font-weight: 700;
}

.field {
  position: relative;
  border-radius: 12px;
  padding: 2px;
  background: #d1d5db;
  transition: background 0.3s ease;
}

.field.loading {
  background: conic-gradient(
    from var(--angle),
    #e5e7eb 0deg,
    #e5e7eb 220deg,
    #38bdf8 290deg,
    #a78bfa 320deg,
    #e5e7eb 360deg
  );
  animation: flow 1.6s linear infinite;
}

@keyframes flow {
  to {
    --angle: 360deg;
  }
}

.textarea {
  display: block;
  width: 100%;
  min-height: 120px;
  padding: 12px 14px;
  border: none;
  border-radius: 10px;
  background: #ffffff;
  font: inherit;
  font-size: 15px;
  line-height: 1.6;
  color: inherit;
  resize: vertical;
  outline: none;
}

.textarea:disabled {
  background: #f9fafb;
  color: #6b7280;
  cursor: not-allowed;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
}

.hint {
  font-size: 13px;
  color: #6b7280;
}

.button {
  padding: 10px 22px;
  border: none;
  border-radius: 10px;
  background: #2563eb;
  color: #ffffff;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.05s ease;
}

.button:hover:not(:disabled) {
  background: #1d4ed8;
}

.button:active:not(:disabled) {
  transform: scale(0.98);
}

.button:disabled {
  background: #93c5fd;
  cursor: not-allowed;
}

.answer-box {
  margin-top: 20px;
  min-height: 28px;
}

.answer {
  margin: 0;
  padding: 10px 14px;
  border-radius: 10px;
  background: #eff6ff;
  color: #1e3a8a;
  font-size: 15px;
  line-height: 1.5;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.status {
  margin: 0;
  font-size: 14px;
  color: #6b7280;
}
`;function i(){let[r,m]=(0,n.useState)(""),[s,d]=(0,n.useState)("idle"),[x,l]=(0,n.useState)(""),f=(0,n.useRef)(null);(0,n.useEffect)(()=>()=>clearTimeout(f.current),[]);let a=s==="loading",c=()=>{if(a)return;let t=r.trim().replace(/\s+/g," ");d("loading"),l(""),f.current=setTimeout(()=>{l(`AI\uFF1A\u95DC\u65BC\u300C${t||"\uFF08\u672A\u8F38\u5165\u554F\u984C\uFF09"}\u300D\uFF0C\u9019\u662F\u4E00\u5247\u793A\u7BC4\u56DE\u7B54\u3002`),d("done")},5e3)};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:w}),(0,e.jsx)("div",{className:"page",children:(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u63D0\u554F\u6846"}),(0,e.jsx)("div",{className:`field${a?" loading":""}`,children:(0,e.jsx)("textarea",{className:"textarea",placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\uFF08\u53EF\u591A\u884C\uFF0CCtrl + Enter \u9001\u51FA\uFF09",value:r,onChange:t=>m(t.target.value),onKeyDown:t=>{t.key==="Enter"&&(t.ctrlKey||t.metaKey)&&(t.preventDefault(),c())},disabled:a,rows:5})}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{className:"hint",children:a?"\u8655\u7406\u4E2D\uFF0C\u8ACB\u7A0D\u5019\u2026":" "}),(0,e.jsx)("button",{type:"button",className:"button","data-testid":"go",onClick:c,disabled:a,children:a?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})]}),(0,e.jsx)("div",{className:"answer-box",children:s==="done"&&(0,e.jsx)("p",{className:"answer","data-testid":"answer",children:x})})]})})]})}(0,b.createRoot)(document.getElementById("root")).render(u.default.createElement(i));
