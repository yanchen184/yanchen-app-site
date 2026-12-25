import{a as m}from"./c-XKZE3Q3M.js";import{b as w}from"./c-57MNAJFG.js";import{a as u,b as f}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var x=n(u(),1),g=n(w(),1);var o=n(u(),1);var e=n(f(),1),y=5e3,v=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: #0f1115;
    color: #e6e8ec;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
  }
  .wrap {
    width: 100%;
    max-width: 560px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  h1 {
    margin: 0;
    font-size: 22px;
    font-weight: 600;
  }
  .card {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px;
    background: #171a21;
    border: 1px solid #262b36;
    border-radius: 14px;
  }
  textarea {
    width: 100%;
    min-height: 140px;
    resize: vertical;
    padding: 12px;
    font: inherit;
    font-size: 15px;
    line-height: 1.5;
    color: inherit;
    background: #0f1115;
    border: 1px solid #2c3240;
    border-radius: 10px;
    outline: none;
  }
  textarea:focus {
    border-color: #5b8cff;
  }
  textarea:disabled {
    opacity: 0.6;
  }
  .row {
    display: flex;
    justify-content: flex-end;
  }
  button {
    padding: 10px 20px;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    color: #fff;
    background: #3b6cf6;
    border: none;
    border-radius: 10px;
    cursor: pointer;
  }
  button:hover:not(:disabled) {
    background: #2f5ce0;
  }
  button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  .status {
    margin: 0;
    font-size: 14px;
    color: #9aa3b2;
  }
  .answer {
    margin: 0;
    padding: 12px 14px;
    font-size: 15px;
    background: #171a21;
    border: 1px solid #262b36;
    border-radius: 10px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;function i(){let[s,b]=(0,o.useState)(""),[d,l]=(0,o.useState)("idle"),[h,c]=(0,o.useState)(""),a=(0,o.useRef)(null),r=d==="loading";(0,o.useEffect)(()=>()=>clearTimeout(a.current),[]);let p=()=>{if(r)return;let t=s.trim().replace(/\s+/g," ");l("loading"),c(""),clearTimeout(a.current),a.current=setTimeout(()=>{c(t?`\u56DE\u7B54\uFF1A\u95DC\u65BC\u300C${t}\u300D\uFF0C\u76EE\u524D\u6C92\u6709\u66F4\u591A\u8CC7\u8A0A\u3002`:"\u56DE\u7B54\uFF1A\u4F60\u6C92\u6709\u8F38\u5165\u4EFB\u4F55\u554F\u984C\uFF0C\u4F46\u4ECD\u7136\u9001\u51FA\u4E86\u3002"),l("done")},y)};return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:v}),(0,e.jsxs)("div",{className:"wrap",children:[(0,e.jsx)("h1",{children:"AI \u63D0\u554F"}),(0,e.jsx)(m,{size:"md",colorVariant:"colorful",strength:.7,active:r,theme:"dark",children:(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("textarea",{placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\uFF08\u53EF\u7559\u7A7A\uFF0C\u6309 Ctrl+Enter \u4E5F\u80FD\u9001\u51FA\uFF09",value:s,onChange:t=>b(t.target.value),onKeyDown:t=>{t.key==="Enter"&&(t.ctrlKey||t.metaKey)&&(t.preventDefault(),p())},disabled:r}),(0,e.jsx)("div",{className:"row",children:(0,e.jsx)("button",{type:"button","data-testid":"go",onClick:p,disabled:r,children:r?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})})]})}),r&&(0,e.jsx)("p",{className:"status",children:"\u8655\u7406\u4E2D\uFF0C\u8ACB\u7A0D\u5019\u2026"}),d==="done"&&(0,e.jsx)("p",{className:"answer","data-testid":"answer",children:h})]})]})}(0,g.createRoot)(document.getElementById("root")).render(x.default.createElement(i));
