import{a as u}from"./c-XKZE3Q3M.js";import{b as x}from"./c-57MNAJFG.js";import{a as c,b as m}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var f=n(c(),1),b=n(x(),1);var t=n(c(),1);var e=n(m(),1),h=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: #0b0b0f;
    color: #f2f2f5;
    font-family: system-ui, -apple-system, "Segoe UI", "Noto Sans TC", sans-serif;
  }
  .panel {
    width: 100%;
    max-width: 560px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .title {
    margin: 0;
    font-size: 22px;
    font-weight: 600;
  }
  .box {
    background: #1b1b22;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    padding: 12px;
  }
  .input {
    width: 100%;
    min-height: 120px;
    resize: vertical;
    background: transparent;
    border: none;
    outline: none;
    color: inherit;
    font: inherit;
    font-size: 15px;
    line-height: 1.5;
  }
  .input::placeholder { color: #7a7a88; }
  .row {
    display: flex;
    justify-content: flex-end;
    margin-top: 8px;
  }
  .btn {
    padding: 10px 20px;
    border: none;
    border-radius: 10px;
    background: #6d5efc;
    color: #fff;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
  }
  .btn:hover:not(:disabled) { background: #5b4bea; }
  .btn:disabled {
    background: #3a3a48;
    color: #9a9aaa;
    cursor: wait;
  }
  .answer {
    min-height: 24px;
    margin: 0;
    padding: 0 4px;
    font-size: 15px;
    line-height: 1.5;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: #d6d6e0;
  }
  .answer-empty { color: #5e5e6c; }
`,w=5e3;function r(){let[i,g]=(0,t.useState)(""),[s,l]=(0,t.useState)(""),[o,d]=(0,t.useState)(!1),p=(0,t.useRef)(null);return(0,t.useEffect)(()=>()=>clearTimeout(p.current),[]),(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:h}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("div",{className:"panel",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u63D0\u554F"}),(0,e.jsx)(u,{size:"md",active:o,children:(0,e.jsx)("div",{className:"box",children:(0,e.jsx)("textarea",{className:"input",placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\u2026",value:i,onChange:a=>g(a.target.value),"aria-busy":o,disabled:o})})}),(0,e.jsx)("div",{className:"row",children:(0,e.jsx)("button",{type:"button",className:"btn","data-testid":"go",onClick:()=>{if(o)return;let a=i.trim().replace(/\s+/g," ");l(""),d(!0),p.current=setTimeout(()=>{l(a?`\u95DC\u65BC\u300C${a}\u300D\uFF1A\u9019\u662F\u4E00\u5247\u793A\u7BC4\u56DE\u7B54\u3002`:"\u4F60\u6C92\u6709\u8F38\u5165\u4EFB\u4F55\u554F\u984C\uFF0C\u9019\u662F\u4E00\u5247\u793A\u7BC4\u56DE\u7B54\u3002"),d(!1)},w)},disabled:o,children:o?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})}),(0,e.jsx)("p",{className:s?"answer":"answer answer-empty",role:"status","aria-live":"polite",children:s||"\u56DE\u7B54\u6703\u986F\u793A\u5728\u9019\u88E1"})]})})]})}(0,b.createRoot)(document.getElementById("root")).render(f.default.createElement(r));
