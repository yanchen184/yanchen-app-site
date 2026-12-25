import{a as m}from"./c-XKZE3Q3M.js";import{b as g}from"./c-57MNAJFG.js";import{a as p,b as f}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var u=a(p(),1),x=a(g(),1);var t=a(p(),1);var e=a(f(),1),h=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: #0f172a;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  }
  .panel {
    width: 100%;
    max-width: 560px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 24px;
    border-radius: 16px;
    background: #1e293b;
    color: #e2e8f0;
  }
  .title { margin: 0; font-size: 20px; font-weight: 600; }
  .card {
    border-radius: 12px;
    background: #1e293b;
  }
  .textarea {
    display: block;
    width: 100%;
    min-height: 120px;
    resize: vertical;
    padding: 12px;
    border: 1px solid #334155;
    border-radius: 12px;
    background: #0f172a;
    color: #e2e8f0;
    font: inherit;
    font-size: 15px;
    line-height: 1.5;
    outline: none;
  }
  .textarea:focus { border-color: #6366f1; }
  .textarea:read-only { opacity: 0.7; }
  .row { display: flex; justify-content: flex-end; }
  .btn {
    padding: 10px 20px;
    border: none;
    border-radius: 10px;
    background: #6366f1;
    color: #fff;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
  }
  .btn:hover:not(:disabled) { background: #4f46e5; }
  .btn:disabled { opacity: 0.6; cursor: wait; }
  .answerBox {
    min-height: 28px;
    font-size: 15px;
  }
  .answer {
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .hint { color: #94a3b8; font-size: 14px; }
`,w=5e3;function i(){let[n,b]=(0,t.useState)(""),[o,s]=(0,t.useState)(!1),[d,l]=(0,t.useState)(""),c=(0,t.useRef)(null);return(0,t.useEffect)(()=>()=>clearTimeout(c.current),[]),(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:h}),(0,e.jsx)("div",{className:"page",children:(0,e.jsxs)("div",{className:"panel",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u63D0\u554F"}),(0,e.jsx)(m,{size:"md",colorVariant:"colorful",strength:.7,active:o,children:(0,e.jsx)("div",{className:"card",children:(0,e.jsx)("textarea",{className:"textarea",placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\uFF08\u53EF\u7559\u7A7A\uFF09\u2026",value:n,onChange:r=>b(r.target.value),readOnly:o,rows:5})})}),(0,e.jsx)("div",{className:"row",children:(0,e.jsx)("button",{type:"button",className:"btn","data-testid":"go",onClick:()=>{if(o)return;let r=n.trim();s(!0),l(""),c.current=setTimeout(()=>{l(r?`\u95DC\u65BC\u300C${r}\u300D\uFF1A\u9019\u662F\u793A\u7BC4\u7528\u7684\u56DE\u7B54\u3002`:"\uFF08\u4F60\u6C92\u6709\u8F38\u5165\u554F\u984C\uFF09\u9019\u662F\u793A\u7BC4\u7528\u7684\u56DE\u7B54\u3002"),s(!1)},w)},disabled:o,children:o?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})}),(0,e.jsxs)("div",{className:"answerBox",children:[o&&(0,e.jsx)("p",{className:"hint",children:"AI \u601D\u8003\u4E2D\uFF0C\u8ACB\u7A0D\u5019\u2026"}),!o&&d&&(0,e.jsx)("p",{className:"answer",children:d})]})]})})]})}(0,x.createRoot)(document.getElementById("root")).render(u.default.createElement(i));
