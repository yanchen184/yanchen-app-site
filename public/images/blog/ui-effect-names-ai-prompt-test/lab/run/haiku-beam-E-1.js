import{a as m}from"./c-XKZE3Q3M.js";import{b as g}from"./c-57MNAJFG.js";import{a as p,b as f}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var x=r(p(),1),u=r(g(),1);var o=r(p(),1);var e=r(f(),1),h=`
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
    background: #0f172a;
    color: #e2e8f0;
  }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
  }
  .wrap {
    width: 100%;
    max-width: 520px;
  }
  .title {
    margin: 0 0 16px;
    font-size: 22px;
    font-weight: 600;
    text-align: center;
  }
  .card {
    background: #1e293b;
    border: 1px solid #334155;
    border-radius: 16px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .textarea {
    width: 100%;
    min-height: 120px;
    resize: vertical;
    padding: 12px 14px;
    border-radius: 10px;
    border: 1px solid #475569;
    background: #0f172a;
    color: #e2e8f0;
    font: inherit;
    font-size: 15px;
    line-height: 1.5;
    outline: none;
  }
  .textarea:focus { border-color: #38bdf8; }
  .textarea:disabled { opacity: 0.6; }
  .row {
    display: flex;
    justify-content: flex-end;
  }
  .btn {
    padding: 10px 22px;
    border: none;
    border-radius: 10px;
    background: #38bdf8;
    color: #0f172a;
    font: inherit;
    font-weight: 600;
    font-size: 15px;
    cursor: pointer;
  }
  .btn:hover:not(:disabled) { background: #7dd3fc; }
  .btn:disabled { opacity: 0.6; cursor: not-allowed; }
  .status {
    font-size: 14px;
    color: #94a3b8;
    min-height: 20px;
  }
  .answer {
    font-size: 16px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: #f1f5f9;
  }
`;function n(){let[a,b]=(0,o.useState)(""),[t,s]=(0,o.useState)(!1),[d,l]=(0,o.useState)("");(0,o.useEffect)(()=>{if(!t)return;let i=setTimeout(()=>{l(a.trim()?`\u4F60\u554F\u7684\u662F\u300C${a.trim().replace(/\s+/g," ")}\u300D\uFF0C\u9019\u662F\u6A21\u64EC\u56DE\u7B54\u3002`:"\u4F60\u9001\u51FA\u7684\u662F\u7A7A\u767D\u554F\u984C\uFF0C\u9019\u662F\u6A21\u64EC\u56DE\u7B54\u3002"),s(!1)},5e3);return()=>clearTimeout(i)},[t]);let c=(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("textarea",{className:"textarea",placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\uFF08\u53EF\u7559\u7A7A\uFF09",value:a,onChange:i=>b(i.target.value),disabled:t}),(0,e.jsx)("div",{className:"row",children:(0,e.jsx)("button",{className:"btn","data-testid":"go",onClick:()=>{t||(l(""),s(!0))},disabled:t,children:"\u9001\u51FA"})})]});return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:h}),(0,e.jsx)("div",{className:"page",children:(0,e.jsxs)("div",{className:"wrap",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u63D0\u554F"}),t?(0,e.jsx)(m,{size:"md",colorVariant:"colorful",strength:.7,active:t,theme:"dark",children:c}):c,(0,e.jsx)("div",{className:"status",children:t?"\u8655\u7406\u4E2D\uFF0C\u8ACB\u7A0D\u5019\u2026":""}),d&&(0,e.jsx)("div",{className:"answer",children:d})]})})]})}(0,u.createRoot)(document.getElementById("root")).render(x.default.createElement(n));
