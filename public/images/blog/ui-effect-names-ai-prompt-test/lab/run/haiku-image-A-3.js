import{b as m}from"./c-57MNAJFG.js";import{a as d,b as p}from"./c-K5K75P3W.js";import{b as t}from"./c-427Z5ASM.js";var l=t(d(),1),c=t(m(),1);var a=t(d(),1),e=t(p(),1),b=`
  *, *::before, *::after { box-sizing: border-box; }

  .stage {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
    margin: 0;
    color: #eef0ff;
    font-family: -apple-system, "Segoe UI", "Microsoft JhengHei", "PingFang TC", sans-serif;
    background:
      radial-gradient(circle at 18% 12%, rgba(139, 92, 246, 0.35), transparent 45%),
      radial-gradient(circle at 85% 88%, rgba(34, 211, 238, 0.22), transparent 50%),
      #0a0a12;
  }

  .card {
    width: min(360px, 100%);
    padding: 28px;
    border-radius: 28px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 22px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow:
      0 30px 80px rgba(0, 0, 0, 0.55),
      inset 0 1px 0 rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
  }

  .head {
    text-align: center;
  }
  .head h1 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    letter-spacing: 0.04em;
  }
  .head p {
    margin: 6px 0 0;
    font-size: 12px;
    color: rgba(238, 240, 255, 0.55);
    letter-spacing: 0.08em;
  }

  .frame {
    position: relative;
    width: 320px;
    height: 320px;
    max-width: 100%;
    aspect-ratio: 1 / 1;
    border-radius: 20px;
    overflow: hidden;
    background: #12122a;
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: inset 0 0 40px rgba(0, 0, 0, 0.4);
  }

  .photo {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    animation: reveal 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }
  @keyframes reveal {
    from { opacity: 0; transform: scale(1.06); filter: blur(12px); }
    to   { opacity: 1; transform: none; filter: none; }
  }

  .empty, .loading {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    text-align: center;
  }
  .empty .spark {
    font-size: 34px;
    background: linear-gradient(135deg, #c4b5fd, #67e8f9);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: float 3s ease-in-out infinite;
  }
  .empty p {
    margin: 0;
    font-size: 14px;
    color: rgba(238, 240, 255, 0.5);
  }
  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50%      { transform: translateY(-6px); }
  }

  .shimmer {
    position: absolute;
    inset: 0;
    background: linear-gradient(110deg, transparent 30%, rgba(255, 255, 255, 0.1) 50%, transparent 70%);
    background-size: 200% 100%;
    animation: shimmer 1.6s linear infinite;
  }
  @keyframes shimmer {
    from { background-position: 200% 0; }
    to   { background-position: -200% 0; }
  }

  .ring {
    width: 68px;
    height: 68px;
    border-radius: 50%;
    border: 3px solid transparent;
    border-top-color: #a78bfa;
    border-right-color: #22d3ee;
    animation: spin 1.1s linear infinite;
    filter: drop-shadow(0 0 12px rgba(167, 139, 250, 0.5));
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  .loading p {
    margin: 0;
    font-size: 13px;
    letter-spacing: 0.12em;
    color: rgba(238, 240, 255, 0.7);
  }

  .bar {
    width: 180px;
    height: 3px;
    border-radius: 3px;
    background: rgba(255, 255, 255, 0.1);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    width: 0;
    background: linear-gradient(90deg, #8b5cf6, #22d3ee);
    animation: fill 4s linear forwards;
  }
  @keyframes fill {
    from { width: 0; }
    to   { width: 100%; }
  }

  .btn {
    position: relative;
    padding: 14px 48px;
    border: 0;
    border-radius: 999px;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: #fff;
    cursor: pointer;
    background: linear-gradient(135deg, #8b5cf6, #ec4899 55%, #f59e0b);
    box-shadow: 0 12px 30px rgba(139, 92, 246, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.25);
    transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
  }
  .btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 16px 40px rgba(236, 72, 153, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.25);
  }
  .btn:active:not(:disabled) {
    transform: scale(0.98);
  }
  .btn:focus-visible {
    outline: 2px solid #c4b5fd;
    outline-offset: 4px;
  }
  .btn:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
    }
  }
`,f=4e3;function n(){let[r,s]=(0,a.useState)("idle"),i=(0,a.useRef)(null);(0,a.useEffect)(()=>()=>clearTimeout(i.current),[]);let g=()=>{r!=="loading"&&(clearTimeout(i.current),s("loading"),i.current=setTimeout(()=>s("done"),f))},o=r==="loading";return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:b}),(0,e.jsx)("main",{className:"stage",children:(0,e.jsxs)("section",{className:"card",children:[(0,e.jsxs)("header",{className:"head",children:[(0,e.jsx)("h1",{children:"AI \u5F71\u50CF\u751F\u6210"}),(0,e.jsx)("p",{children:"CREATE WITH AI"})]}),(0,e.jsxs)("div",{className:"frame",children:[r==="idle"&&(0,e.jsxs)("div",{className:"empty",children:[(0,e.jsx)("span",{className:"spark",children:"\u2726"}),(0,e.jsx)("p",{children:"\u6309\u4E0B\u7522\u751F\uFF0C\u958B\u59CB\u5275\u4F5C"})]}),o&&(0,e.jsxs)("div",{className:"loading",children:[(0,e.jsx)("div",{className:"shimmer"}),(0,e.jsx)("div",{className:"ring"}),(0,e.jsx)("p",{children:"GENERATING"}),(0,e.jsx)("div",{className:"bar",children:(0,e.jsx)("i",{})})]}),r==="done"&&(0,e.jsx)("img",{className:"photo",src:"./photo.jpg",alt:"AI \u751F\u6210\u7684\u5716\u7247"})]}),(0,e.jsx)("button",{"data-testid":"go",className:"btn",onClick:g,disabled:o,children:o?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"})]})})]})}(0,c.createRoot)(document.getElementById("root")).render(l.default.createElement(n));
