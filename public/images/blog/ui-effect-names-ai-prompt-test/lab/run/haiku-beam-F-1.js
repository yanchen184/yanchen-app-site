import{a as c}from"./c-XKZE3Q3M.js";import{b as v}from"./c-57MNAJFG.js";import{a as p,b}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var h=i(p(),1),g=i(v(),1);var n=i(p(),1);var e=i(b(),1),w=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: #0f0f12;
    color: #eeeef2;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
  }
  .card {
    width: min(560px, 100%);
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .title {
    margin: 0;
    font-size: 22px;
    font-weight: 600;
  }
  .field {
    background: #1d1d24;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
  }
  .field textarea {
    display: block;
    width: 100%;
    min-height: 120px;
    padding: 14px 16px;
    border: none;
    border-radius: 16px;
    background: transparent;
    color: inherit;
    font: inherit;
    line-height: 1.5;
    resize: vertical;
    outline: none;
  }
  .actions {
    display: flex;
    justify-content: flex-end;
  }
  .btn {
    padding: 10px 22px;
    border: none;
    border-radius: 12px;
    background: #7c5cff;
    color: #fff;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .btn:hover:not(:disabled) { background: #6a4af; }
  .btn:focus-visible { outline: 2px solid #b9a8ff; outline-offset: 2px; }
  .btn:disabled { opacity: 0.6; cursor: wait; }
  .answer {
    min-height: 28px;
    margin: 0;
    font-size: 16px;
    line-height: 1.5;
    color: #cfd0da;
    word-break: break-word;
  }
  .hint {
    margin: 0;
    font-size: 13px;
    color: #7d7f8c;
  }
`;function k(){let[a,s]=(0,n.useState)(!1);return(0,n.useEffect)(()=>{let r=window.matchMedia("(prefers-reduced-motion: reduce)");s(r.matches);let o=d=>s(d.matches);return r.addEventListener("change",o),()=>r.removeEventListener("change",o)},[]),a}function u(){let[a,s]=(0,n.useState)(""),[r,o]=(0,n.useState)(!1),[d,f]=(0,n.useState)(""),l=(0,n.useRef)(null),x=k();(0,n.useEffect)(()=>()=>clearTimeout(l.current),[]);let m=()=>{if(r)return;let t=a.trim();o(!0),f(""),clearTimeout(l.current),l.current=setTimeout(()=>{let y=t.length>30?t.slice(0,30)+"\u2026":t;f(t?`\u95DC\u65BC\u300C${y}\u300D\u7684\u56DE\u7B54\uFF1A\u9019\u662F\u793A\u7BC4\u7528\u7684 AI \u56DE\u8986\u3002`:"\u4F60\u6C92\u6709\u8F38\u5165\u4EFB\u4F55\u554F\u984C\uFF0C\u9019\u662F\u793A\u7BC4\u7528\u7684 AI \u56DE\u8986\u3002"),o(!1)},5e3)};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:w}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("form",{className:"card",onSubmit:t=>{t.preventDefault(),m()},children:[(0,e.jsx)("h1",{className:"title",children:"AI \u63D0\u554F"}),(0,e.jsx)(c,{size:"line",active:r&&!x,children:(0,e.jsx)("div",{className:"field",children:(0,e.jsx)("textarea",{placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\uFF08\u53EF\u4EE5\u591A\u884C\uFF0CCtrl/\u2318 + Enter \u9001\u51FA\uFF09",value:a,onChange:t=>s(t.target.value),onKeyDown:t=>{t.key==="Enter"&&(t.ctrlKey||t.metaKey)&&(t.preventDefault(),m())},"aria-busy":r,"aria-label":"\u554F\u984C\u5167\u5BB9"})})}),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)(c,{size:"pulse-inner",style:{display:"inline-block"},children:(0,e.jsx)("button",{type:"submit",className:"btn","data-testid":"go",disabled:r,children:r?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})})}),(0,e.jsx)("p",{className:"answer",role:"status","aria-live":"polite",children:d}),(0,e.jsx)("p",{className:"hint",children:"\u7A7A\u767D\u4E5F\u53EF\u4EE5\u9001\u51FA\u3002"})]})})]})}(0,g.createRoot)(document.getElementById("root")).render(h.default.createElement(u));
