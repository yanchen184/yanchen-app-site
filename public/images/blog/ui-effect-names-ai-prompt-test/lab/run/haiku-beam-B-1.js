import{b as h}from"./c-57MNAJFG.js";import{a as m,b}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var u=o(m(),1),g=o(h(),1);var a=o(m(),1),e=o(b(),1),y=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: #f1f5f9;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
    color: #0f172a;
  }
  .card {
    width: 100%;
    max-width: 560px;
    background: #ffffff;
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 4px 18px rgba(15, 23, 42, 0.08);
  }
  .title { margin: 0 0 16px; font-size: 20px; font-weight: 700; }

  /* Border beam: \u5916\u5C64\u7559 2px \u7D66\u5149\u675F\uFF0C\u5167\u5C64\u662F\u5BE6\u969B\u7684\u8F38\u5165\u5340 */
  .beam {
    position: relative;
    border-radius: 14px;
    padding: 2px;
    overflow: hidden;
    isolation: isolate;
  }
  .beam::before {
    content: "";
    position: absolute;
    inset: -60%;
    z-index: -1;
    background: conic-gradient(
      from 0deg,
      transparent 0deg,
      transparent 280deg,
      #38bdf8 320deg,
      #a78bfa 345deg,
      #f472b6 360deg
    );
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  .beam.active::before {
    opacity: 1;
    animation: beam-spin 1.6s linear infinite;
  }
  .beam-inner {
    position: relative;
    background: #ffffff;
    border-radius: 12px;
  }
  @keyframes beam-spin {
    to { transform: rotate(360deg); }
  }
  @media (prefers-reduced-motion: reduce) {
    .beam.active::before { animation-duration: 6s; }
  }

  .textarea {
    width: 100%;
    min-height: 120px;
    resize: vertical;
    border: none;
    outline: none;
    background: transparent;
    padding: 14px 16px;
    font: inherit;
    font-size: 15px;
    line-height: 1.6;
    color: #0f172a;
    border-radius: 12px;
  }
  .textarea::placeholder { color: #94a3b8; }
  .textarea:read-only { cursor: default; }

  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 16px;
    gap: 12px;
  }
  .hint { font-size: 13px; color: #64748b; }
  .primary {
    border: none;
    border-radius: 10px;
    padding: 10px 22px;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    color: #ffffff;
    background: #2563eb;
    cursor: pointer;
    transition: background 0.2s ease, transform 0.05s ease;
  }
  .primary:hover:not(:disabled) { background: #1d4ed8; }
  .primary:active:not(:disabled) { transform: scale(0.98); }
  .primary:disabled { background: #94a3b8; cursor: not-allowed; }

  .answer {
    margin-top: 20px;
    padding: 14px 16px;
    border-radius: 10px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    font-size: 15px;
    line-height: 1.6;
    word-break: break-word;
  }
  .answer-label { font-size: 12px; color: #64748b; margin-bottom: 4px; }
  .status { margin-top: 20px; font-size: 14px; color: #475569; }
`;function v(i){let r=i.trim();return r?`\u95DC\u65BC\u300C${(r.length>30?r.slice(0,30)+"\u2026":r).replace(/\s+/g," ")}\u300D\uFF1A\u9019\u662F\u4E00\u500B\u793A\u7BC4\u7528\u7684\u56DE\u7B54\u3002`:"\u4F60\u6C92\u6709\u8F38\u5165\u4EFB\u4F55\u554F\u984C\uFF0C\u4F46\u6211\u5DF2\u7D93\u6536\u5230\u4F60\u7684\u9001\u51FA\u4E86\u3002"}function c(){let[i,r]=(0,a.useState)(""),[s,p]=(0,a.useState)("idle"),[x,l]=(0,a.useState)(""),d=(0,a.useRef)(null);(0,a.useEffect)(()=>()=>clearTimeout(d.current),[]);let n=s==="loading",f=()=>{if(n)return;let t=i;p("loading"),l(""),clearTimeout(d.current),d.current=setTimeout(()=>{l(v(t)),p("done")},5e3)};return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:y}),(0,e.jsxs)("main",{className:"card",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u63D0\u554F"}),(0,e.jsx)("div",{className:`beam ${n?"active":""}`,children:(0,e.jsx)("div",{className:"beam-inner",children:(0,e.jsx)("textarea",{className:"textarea",placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\u2026\uFF08\u53EF\u4EE5\u7559\u7A7A\uFF09",value:i,onChange:t=>r(t.target.value),onKeyDown:t=>{t.key==="Enter"&&(t.ctrlKey||t.metaKey)&&(t.preventDefault(),f())},readOnly:n,rows:5})})}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{className:"hint",children:"Ctrl / \u2318 + Enter \u9001\u51FA"}),(0,e.jsx)("button",{className:"primary","data-testid":"go",onClick:f,disabled:n,children:n?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})]}),n&&(0,e.jsx)("div",{className:"status",children:"AI \u6B63\u5728\u601D\u8003\u4E2D\uFF0C\u8ACB\u7A0D\u5019\u2026"}),s==="done"&&(0,e.jsxs)("div",{className:"answer",children:[(0,e.jsx)("div",{className:"answer-label",children:"\u56DE\u7B54"}),x]})]})]})}(0,g.createRoot)(document.getElementById("root")).render(u.default.createElement(c));
