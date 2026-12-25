import{a as f}from"./c-XKZE3Q3M.js";import{b as x}from"./c-57MNAJFG.js";import{a as c,b as u}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var m=o(c(),1),b=o(x(),1);var t=o(c(),1);var e=o(u(),1),h=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #0f172a;
    font-family: system-ui, -apple-system, "Segoe UI", "Noto Sans TC", sans-serif;
    padding: 24px;
  }
  .card {
    width: 100%;
    max-width: 560px;
    background: #111827;
    color: #e5e7eb;
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.35);
  }
  .title { margin: 0 0 16px; font-size: 20px; font-weight: 600; }
  .inputWrap {
    border-radius: 12px;
    background: #1f2937;
  }
  .textarea {
    display: block;
    width: 100%;
    min-height: 120px;
    resize: vertical;
    border: 1px solid #374151;
    border-radius: 12px;
    background: #1f2937;
    color: #f9fafb;
    padding: 12px 14px;
    font: inherit;
    font-size: 15px;
    line-height: 1.5;
    outline: none;
  }
  .textarea:focus { border-color: #6366f1; }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 14px;
    gap: 12px;
  }
  .status { font-size: 13px; color: #9ca3af; }
  .button {
    border: none;
    border-radius: 10px;
    background: #6366f1;
    color: #fff;
    font: inherit;
    font-weight: 600;
    padding: 10px 20px;
    cursor: pointer;
  }
  .button:hover:not(:disabled) { background: #4f46e5; }
  .button:disabled { opacity: 0.6; cursor: not-allowed; }
  .answer {
    margin-top: 20px;
    padding: 12px 14px;
    border-radius: 10px;
    background: #1f2937;
    font-size: 15px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .answerLabel { color: #9ca3af; margin-right: 6px; }
`;function i(){let[s,g]=(0,t.useState)(""),[a,d]=(0,t.useState)(!1),[n,p]=(0,t.useState)(""),l=(0,t.useRef)(null);return(0,t.useEffect)(()=>()=>clearTimeout(l.current),[]),(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:h}),(0,e.jsx)("div",{className:"page",children:(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u63D0\u554F"}),(0,e.jsx)(f,{size:"md",colorVariant:"colorful",strength:.7,active:a,theme:"dark",children:(0,e.jsx)("div",{className:"inputWrap",children:(0,e.jsx)("textarea",{className:"textarea",placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\uFF08\u53EF\u591A\u884C\uFF09...",value:s,onChange:r=>g(r.target.value),disabled:a})})}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{className:"status",children:a?"\u8655\u7406\u4E2D\uFF0C\u8ACB\u7A0D\u5019\u2026":" "}),(0,e.jsx)("button",{"data-testid":"go",className:"button",onClick:()=>{if(a)return;let r=s.trim();d(!0),p(""),l.current=setTimeout(()=>{p(r?`\u5DF2\u6536\u5230\u4F60\u7684\u554F\u984C\u300C${r.split(`
`)[0]}\u300D\uFF0C\u9019\u662F\u793A\u7BC4\u56DE\u7B54\u3002`:"\u5DF2\u6536\u5230\u4F60\u7684\u63D0\u554F\uFF08\u5167\u5BB9\u70BA\u7A7A\uFF09\uFF0C\u9019\u662F\u793A\u7BC4\u56DE\u7B54\u3002"),d(!1)},5e3)},disabled:a,children:a?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})]}),n&&(0,e.jsxs)("div",{className:"answer",title:n,children:[(0,e.jsx)("span",{className:"answerLabel",children:"\u56DE\u7B54\uFF1A"}),n]})]})})]})}(0,b.createRoot)(document.getElementById("root")).render(m.default.createElement(i));
