import{b as f}from"./c-57MNAJFG.js";import{a as s,b as d}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var l=i(s(),1),c=i(f(),1);var o=i(s(),1),e=i(d(),1),m=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #0d0e1f;
    font-family: system-ui, -apple-system, "Microsoft JhengHei", sans-serif;
  }
  .card {
    width: 360px;
    padding: 24px;
    border-radius: 20px;
    background: #171831;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 18px;
    color: #eef0ff;
  }
  .title { margin: 0; font-size: 18px; font-weight: 600; }

  .frame {
    position: relative;
    width: 320px;
    height: 320px;
    border-radius: 14px;
    overflow: hidden;
    background: #0a0b18;
    border: 1px solid #2a2c50;
  }
  .placeholder {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #6b6f99;
    font-size: 14px;
  }
  .photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    animation: fadeIn 0.6s ease;
  }

  /* ---- Image generation effect ---- */
  .gen { position: absolute; inset: 0; }
  .gen-grid {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    grid-template-rows: repeat(8, 1fr);
    gap: 2px;
    padding: 2px;
  }
  .cell {
    border-radius: 3px;
    background: #3b3fa8;
    opacity: 0;
    animation: cellFlash 1.2s ease-in-out infinite;
  }
  .gen-shimmer {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      110deg,
      transparent 30%,
      rgba(140, 150, 255, 0.35) 50%,
      transparent 70%
    );
    background-size: 250% 100%;
    animation: shimmer 1.6s linear infinite;
    mix-blend-mode: screen;
  }
  .gen-scan {
    position: absolute;
    left: 0;
    right: 0;
    height: 3px;
    top: 0;
    background: linear-gradient(90deg, transparent, #9aa6ff, transparent);
    box-shadow: 0 0 14px 4px rgba(154, 166, 255, 0.6);
    animation: scan 1.4s ease-in-out infinite alternate;
  }
  .gen-label {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 56px;
    text-align: center;
    font-size: 14px;
    color: #dfe3ff;
    text-shadow: 0 0 8px rgba(0, 0, 0, 0.8);
  }
  .gen-label span::after {
    content: "";
    display: inline-block;
    width: 1.2em;
    text-align: left;
    animation: dots 1.2s steps(4, end) infinite;
  }
  .gen-bar {
    position: absolute;
    left: 24px;
    right: 24px;
    bottom: 28px;
    height: 6px;
    border-radius: 3px;
    background: rgba(255, 255, 255, 0.12);
    overflow: hidden;
  }
  .gen-bar-fill {
    height: 100%;
    width: 0;
    background: linear-gradient(90deg, #6c7cff, #c77dff);
    animation: grow 4s linear forwards;
  }

  /* ---- Button ---- */
  .btn {
    padding: 12px 40px;
    border: none;
    border-radius: 999px;
    font-size: 16px;
    font-weight: 600;
    color: #fff;
    background: linear-gradient(135deg, #6c7cff, #c77dff);
    cursor: pointer;
    transition: transform 0.15s ease, opacity 0.2s ease;
  }
  .btn:hover:not(:disabled) { transform: translateY(-2px); }
  .btn:disabled { opacity: 0.55; cursor: not-allowed; }

  @keyframes cellFlash {
    0%, 100% { opacity: 0; }
    50% { opacity: 0.9; }
  }
  @keyframes shimmer {
    from { background-position: 150% 0; }
    to   { background-position: -150% 0; }
  }
  @keyframes scan {
    from { top: 0; }
    to   { top: calc(100% - 3px); }
  }
  @keyframes dots {
    0%   { content: ""; }
    25%  { content: "."; }
    50%  { content: ".."; }
    75%  { content: "..."; }
  }
  @keyframes grow {
    from { width: 0; }
    to   { width: 100%; }
  }
  @keyframes fadeIn {
    from { opacity: 0; transform: scale(1.02); }
    to   { opacity: 1; transform: scale(1); }
  }
`,b=Array.from({length:64},(t,a)=>({delay:`${a*137%1e3/1e3*1.2}s`,hue:230+a*29%60}));function r(){let[t,a]=(0,o.useState)("idle");(0,o.useEffect)(()=>{if(t!=="loading")return;let n=setTimeout(()=>a("done"),4e3);return()=>clearTimeout(n)},[t]);let p=()=>{t!=="loading"&&a("loading")};return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:m}),(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u7522\u5716"}),(0,e.jsxs)("div",{className:"frame",children:[t==="idle"&&(0,e.jsx)("div",{className:"placeholder",children:"\u6309\u4E0B\u300C\u7522\u751F\u300D\u958B\u59CB\u5EFA\u7ACB\u5716\u7247"}),t==="loading"&&(0,e.jsxs)("div",{className:"gen","aria-live":"polite",children:[(0,e.jsx)("div",{className:"gen-grid",children:b.map((n,g)=>(0,e.jsx)("div",{className:"cell",style:{animationDelay:n.delay,background:`hsl(${n.hue}, 70%, 60%)`}},g))}),(0,e.jsx)("div",{className:"gen-shimmer"}),(0,e.jsx)("div",{className:"gen-scan"}),(0,e.jsx)("div",{className:"gen-label",children:(0,e.jsx)("span",{children:"AI \u6B63\u5728\u7E6A\u88FD\u4E2D"})}),(0,e.jsx)("div",{className:"gen-bar",children:(0,e.jsx)("div",{className:"gen-bar-fill"})})]}),t==="done"&&(0,e.jsx)("img",{className:"photo",src:"./photo.jpg",alt:"AI \u751F\u6210\u5716\u7247"})]}),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"btn",onClick:p,disabled:t==="loading",children:t==="loading"?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"})]})]})}(0,c.createRoot)(document.getElementById("root")).render(l.default.createElement(r));
