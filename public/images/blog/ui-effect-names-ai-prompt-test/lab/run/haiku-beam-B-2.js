import{b as x}from"./c-57MNAJFG.js";import{a as m,b as f}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var g=i(m(),1),u=i(x(),1);var a=i(m(),1),e=i(f(),1),h=`
  * { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f5f7;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
    color: #111;
  }

  .card {
    width: min(560px, 92vw);
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .title {
    margin: 0;
    font-size: 22px;
    font-weight: 700;
  }

  /* Border beam \u5916\u6846 */
  .beam {
    position: relative;
    border-radius: 16px;
    padding: 3px;
    overflow: hidden;
    isolation: isolate;
  }

  .beam::before {
    content: "";
    position: absolute;
    inset: -100%;
    background: conic-gradient(
      from 0deg,
      transparent 0deg,
      transparent 230deg,
      #7c3aed 290deg,
      #06b6d4 330deg,
      #ffffff 350deg,
      transparent 360deg
    );
    opacity: 0;
    transition: opacity 0.3s ease;
    animation: beam-spin 1.6s linear infinite;
    pointer-events: none;
  }

  .beam.active::before {
    opacity: 1;
  }

  .beam-inner {
    position: relative;
    z-index: 1;
    background: #fff;
    border-radius: 13px;
    padding: 12px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  }

  .textarea {
    width: 100%;
    min-height: 120px;
    border: none;
    outline: none;
    resize: vertical;
    background: transparent;
    font: inherit;
    font-size: 16px;
    line-height: 1.5;
    color: inherit;
  }

  .textarea:disabled {
    color: #888;
  }

  .row {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 12px;
  }

  .hint {
    margin-right: auto;
    font-size: 13px;
    color: #888;
  }

  .go {
    padding: 10px 22px;
    border: none;
    border-radius: 10px;
    background: #111;
    color: #fff;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.2s ease;
  }

  .go:hover:not(:disabled) {
    opacity: 0.85;
  }

  .go:disabled {
    opacity: 0.5;
    cursor: wait;
  }

  .answer-box {
    min-height: 28px;
    padding: 0 4px;
  }

  .answer {
    margin: 0;
    font-size: 16px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .answer-status {
    font-size: 15px;
    color: #888;
  }

  @keyframes beam-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .beam::before {
      animation-duration: 6s;
    }
  }
`;function r(){let[s,b]=(0,a.useState)(""),[n,d]=(0,a.useState)(!1),[l,c]=(0,a.useState)(""),o=(0,a.useRef)(null);(0,a.useEffect)(()=>()=>clearTimeout(o.current),[]);let p=()=>{if(n)return;let t=s.trim();d(!0),c(""),clearTimeout(o.current),o.current=setTimeout(()=>{d(!1),c(t?`\u95DC\u65BC\u300C${t}\u300D\uFF1A\u9019\u662F\u4E00\u500B\u793A\u7BC4\u56DE\u7B54\u3002`:"\u4F60\u6C92\u6709\u8F38\u5165\u554F\u984C\uFF0C\u9019\u662F\u4E00\u500B\u793A\u7BC4\u56DE\u7B54\u3002")},5e3)};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:h}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u63D0\u554F"}),(0,e.jsx)("div",{className:`beam ${n?"active":""}`,children:(0,e.jsx)("div",{className:"beam-inner",children:(0,e.jsx)("textarea",{className:"textarea",placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\uFF08\u53EF\u591A\u884C\uFF09...",value:s,onChange:t=>b(t.target.value),onKeyDown:t=>{t.key==="Enter"&&(t.ctrlKey||t.metaKey)&&(t.preventDefault(),p())},disabled:n,rows:5})})}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{className:"hint",children:"Ctrl + Enter \u5FEB\u901F\u9001\u51FA"}),(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go",onClick:p,disabled:n,children:n?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})]}),(0,e.jsxs)("div",{className:"answer-box",children:[n&&(0,e.jsx)("p",{className:"answer-status",children:"AI \u601D\u8003\u4E2D\u2026"}),!n&&l&&(0,e.jsx)("p",{className:"answer","data-testid":"answer",children:l})]})]})})]})}(0,u.createRoot)(document.getElementById("root")).render(g.default.createElement(r));
