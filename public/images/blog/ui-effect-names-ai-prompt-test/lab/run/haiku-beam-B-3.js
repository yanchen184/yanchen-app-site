import{b as v}from"./c-57MNAJFG.js";import{a as f,b}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var m=o(f(),1),g=o(v(),1);var a=o(f(),1),e=o(b(),1),w=`
  * { box-sizing: border-box; }

  .page {
    min-height: 100vh;
    margin: 0;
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
    max-width: 520px;
    background: #ffffff;
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.08);
  }

  .title {
    margin: 0 0 16px;
    font-size: 20px;
    font-weight: 700;
  }

  /* ---------- Border beam ---------- */
  .beam {
    position: relative;
    border-radius: 16px;
    padding: 2px;
    background: #e5e7eb;
    overflow: hidden;
    isolation: isolate;
  }

  .beam::before {
    content: "";
    position: absolute;
    left: 50%;
    top: 50%;
    width: 150vmax;
    height: 150vmax;
    background: conic-gradient(
      from 0deg,
      transparent 0deg,
      transparent 250deg,
      #6366f1 300deg,
      #a855f7 330deg,
      #ec4899 350deg,
      transparent 360deg
    );
    opacity: 0;
    z-index: 0;
    pointer-events: none;
  }

  .beam.active::before {
    opacity: 1;
    animation: beam-spin 1.6s linear infinite;
  }

  .beam.active {
    box-shadow: 0 0 18px rgba(168, 85, 247, 0.35);
  }

  @keyframes beam-spin {
    from { transform: translate(-50%, -50%) rotate(0deg); }
    to   { transform: translate(-50%, -50%) rotate(360deg); }
  }

  .beam-inner {
    position: relative;
    z-index: 1;
    background: #ffffff;
    border-radius: 14px;
  }

  .textarea {
    display: block;
    width: 100%;
    min-height: 120px;
    resize: vertical;
    border: none;
    outline: none;
    border-radius: 14px;
    padding: 14px;
    font: inherit;
    font-size: 15px;
    line-height: 1.6;
    background: transparent;
    color: inherit;
  }

  .textarea:disabled {
    color: #6b7280;
    cursor: not-allowed;
  }

  .row {
    display: flex;
    justify-content: flex-end;
    margin-top: 14px;
  }

  .btn {
    min-width: 96px;
    height: 40px;
    padding: 0 20px;
    border: none;
    border-radius: 10px;
    background: #4f46e5;
    color: #ffffff;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s, transform 0.05s;
  }

  .btn:hover:not(:disabled) { background: #4338ca; }
  .btn:active:not(:disabled) { transform: translateY(1px); }
  .btn:disabled {
    background: #a5b4fc;
    cursor: wait;
  }

  .answer-box {
    margin-top: 20px;
    padding: 14px 16px;
    border-radius: 10px;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
  }

  .answer-label {
    font-size: 12px;
    color: #6b7280;
    margin-bottom: 6px;
  }

  .answer-text {
    font-size: 15px;
    line-height: 1.5;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .hint {
    margin-top: 10px;
    font-size: 12px;
    color: #9ca3af;
  }
`;function i(){let[s,x]=(0,a.useState)(""),[d,l]=(0,a.useState)("idle"),[u,c]=(0,a.useState)(""),r=(0,a.useRef)(null);(0,a.useEffect)(()=>()=>clearTimeout(r.current),[]);let n=d==="loading",p=()=>{if(n)return;let t=s.trim().replace(/\s+/g," ");l("loading"),c(""),clearTimeout(r.current),r.current=setTimeout(()=>{let h=t?`\u95DC\u65BC\u300C${t.slice(0,30)}\u300D\uFF1A\u9019\u662F\u6A21\u64EC\u7684 AI \u56DE\u7B54\u3002`:"\u4F60\u6C92\u6709\u8F38\u5165\u554F\u984C\uFF0C\u9019\u662F\u6A21\u64EC\u7684 AI \u56DE\u7B54\u3002";c(h),l("done")},5e3)};return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:w}),(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u63D0\u554F"}),(0,e.jsx)("div",{className:`beam ${n?"active":""}`,children:(0,e.jsx)("div",{className:"beam-inner",children:(0,e.jsx)("textarea",{className:"textarea",placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\u2026\uFF08Ctrl + Enter \u9001\u51FA\uFF09",value:s,onChange:t=>x(t.target.value),onKeyDown:t=>{t.key==="Enter"&&(t.ctrlKey||t.metaKey)&&(t.preventDefault(),p())},disabled:n})})}),(0,e.jsx)("div",{className:"row",children:(0,e.jsx)("button",{type:"button",className:"btn","data-testid":"go",onClick:p,disabled:n,children:n?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})}),d==="done"&&(0,e.jsxs)("div",{className:"answer-box",children:[(0,e.jsx)("div",{className:"answer-label",children:"\u56DE\u7B54"}),(0,e.jsx)("div",{className:"answer-text",children:u})]})]})]})}(0,g.createRoot)(document.getElementById("root")).render(m.default.createElement(i));
