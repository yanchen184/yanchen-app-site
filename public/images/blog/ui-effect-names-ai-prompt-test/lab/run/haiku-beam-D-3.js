import{a as m}from"./c-XKZE3Q3M.js";import{b as h}from"./c-57MNAJFG.js";import{a as p,b as u}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var g=n(p(),1),x=n(h(),1);var o=n(p(),1);var e=n(u(),1),w=5e3,y=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f4f5f7;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
    padding: 24px;
  }
  .card {
    width: 100%;
    max-width: 520px;
    background: #ffffff;
    border-radius: 16px;
    padding: 20px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  }
  .title {
    margin: 0 0 14px;
    font-size: 18px;
    font-weight: 600;
    color: #1f2328;
  }
  .textarea {
    width: 100%;
    min-height: 120px;
    resize: vertical;
    padding: 12px;
    border: 1px solid #d0d7de;
    border-radius: 12px;
    font: inherit;
    font-size: 15px;
    line-height: 1.5;
    outline: none;
    background: #fff;
  }
  .textarea:focus { border-color: #6366f1; }
  .row {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 12px;
    margin-top: 12px;
  }
  .status { font-size: 14px; color: #6b7280; }
  .button {
    padding: 10px 20px;
    border: none;
    border-radius: 10px;
    background: #4f46e5;
    color: #fff;
    font: inherit;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
  }
  .button:hover:not(:disabled) { background: #4338ca; }
  .button:disabled { background: #a5b4fc; cursor: not-allowed; }
  .answer {
    margin-top: 16px;
    padding: 12px 14px;
    border-radius: 12px;
    background: #f3f4f6;
    font-size: 15px;
    color: #1f2328;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;function a(){let[i,b]=(0,o.useState)(""),[r,s]=(0,o.useState)(!1),[d,l]=(0,o.useState)(""),f=(0,o.useRef)(null);(0,o.useEffect)(()=>()=>clearTimeout(f.current),[]);let c=()=>{if(r)return;let t=i.trim().replace(/\s+/g," ");l(""),s(!0),f.current=setTimeout(()=>{l(t?`\u95DC\u65BC\u300C${t}\u300D\uFF1A\u9019\u662F\u4E00\u500B\u793A\u7BC4\u56DE\u7B54\u3002`:"\uFF08\u672A\u8F38\u5165\u554F\u984C\uFF09\u9019\u662F\u4E00\u500B\u793A\u7BC4\u56DE\u7B54\u3002"),s(!1)},w)};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:y}),(0,e.jsx)("div",{className:"page",children:(0,e.jsx)(m,{active:r,size:"md",colorVariant:"colorful",strength:.7,theme:"light",children:(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u63D0\u554F"}),(0,e.jsx)("textarea",{className:"textarea",placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\uFF08\u53EF\u70BA\u7A7A\u767D\uFF09\u2026",value:i,onChange:t=>b(t.target.value),onKeyDown:t=>{t.key==="Enter"&&(t.ctrlKey||t.metaKey)&&(t.preventDefault(),c())},disabled:r}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{className:"status",children:r?"\u8655\u7406\u4E2D\u2026":""}),(0,e.jsx)("button",{type:"button",className:"button","data-testid":"go",onClick:c,disabled:r,children:"\u9001\u51FA"})]}),d&&(0,e.jsx)("div",{className:"answer",children:d})]})})})]})}(0,x.createRoot)(document.getElementById("root")).render(g.default.createElement(a));
