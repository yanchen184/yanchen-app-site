import{a as c}from"./c-SMUPS6KU.js";import{b as u}from"./c-57MNAJFG.js";import{a as d,b as l}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var f=o(d(),1),m=o(u(),1);var t=o(d(),1);var e=o(l(),1),g=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #0f1115;
    font-family: system-ui, -apple-system, "Segoe UI", "Noto Sans TC", sans-serif;
    color: #e8eaf0;
  }
  .card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    padding: 28px;
    border-radius: 24px;
    background: #181b22;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
  }
  .title {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
  }
  .frame {
    width: 320px;
    height: 320px;
    border-radius: 20px;
    background: #22262f;
    overflow: hidden;
  }
  .btn {
    min-width: 160px;
    padding: 12px 24px;
    border: none;
    border-radius: 999px;
    font-size: 16px;
    font-weight: 600;
    color: #0f1115;
    background: #8ab4ff;
    cursor: pointer;
    transition: transform 0.15s ease, opacity 0.15s ease;
  }
  .btn:hover:not(:disabled) { transform: translateY(-1px); }
  .btn:focus-visible { outline: 2px solid #ffffff; outline-offset: 3px; }
  .btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`,b=4e3;function i(){let n=(0,t.useRef)(null),a=(0,t.useRef)(null),[r,s]=(0,t.useState)(!1),p=typeof window<"u"&&window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;return(0,t.useEffect)(()=>()=>clearTimeout(a.current),[]),(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:g}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u7522\u5716"}),(0,e.jsx)(c,{ref:n,preset:"pixels-organic",images:["./photo.jpg"],paused:p&&r,role:"img","aria-label":r?"\u7522\u751F\u4E2D":"\u751F\u6210\u7D50\u679C","aria-busy":r,children:(0,e.jsx)("div",{className:"frame"})}),(0,e.jsx)("button",{type:"button",className:"btn","data-testid":"go",onClick:()=>{r||(s(!0),n.current?.triggerHide(),clearTimeout(a.current),a.current=setTimeout(()=>{s(!1),n.current?.triggerReveal({hold:"manual"})},b))},disabled:r,children:r?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"})]})})]})}(0,m.createRoot)(document.getElementById("root")).render(f.default.createElement(i));
