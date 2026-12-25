import{b as l}from"./c-57MNAJFG.js";import{a as r,b as s}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var p=a(r(),1),d=a(l(),1);var o=a(r(),1),e=a(s(),1),g=`
  * { box-sizing: border-box; }

  .page {
    min-height: 100vh;
    margin: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: radial-gradient(circle at top, #1e2233 0%, #0b0d14 70%);
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", "PingFang TC", sans-serif;
    color: #e9ecf5;
  }

  .card {
    width: 100%;
    max-width: 360px;
    padding: 32px 28px;
    border-radius: 20px;
    background: linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02));
    border: 1px solid rgba(255,255,255,0.12);
    box-shadow: 0 24px 60px rgba(0,0,0,0.45);
    backdrop-filter: blur(8px);
  }

  .tag {
    display: inline-block;
    margin: 0 0 12px;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: #0b0d14;
    background: linear-gradient(90deg, #f7d774, #e8b64c);
  }

  .title {
    margin: 0;
    font-size: 26px;
    font-weight: 700;
  }

  .price {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin: 16px 0 20px;
  }

  .price .amount {
    font-size: 40px;
    font-weight: 800;
    letter-spacing: -0.02em;
  }

  .price .unit {
    font-size: 14px;
    color: #9aa3b8;
  }

  .features {
    list-style: none;
    margin: 0 0 28px;
    padding: 0;
    display: grid;
    gap: 12px;
  }

  .features li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 15px;
    color: #cdd3e3;
  }

  .features li::before {
    content: "\u2713";
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    font-size: 12px;
    font-weight: 700;
    color: #0b0d14;
    background: #c9d1e6;
    flex-shrink: 0;
  }

  .btn {
    position: relative;
    overflow: hidden;
    width: 100%;
    padding: 14px 0;
    border: none;
    border-radius: 12px;
    cursor: pointer;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: #1a1d28;
    background: linear-gradient(135deg, #f4f6fb 0%, #aeb4c2 35%, #e9ecf3 55%, #8b92a3 80%, #d7dce7 100%);
    box-shadow:
      inset 0 1px 0 rgba(255,255,255,0.9),
      inset 0 -2px 4px rgba(0,0,0,0.25),
      0 8px 20px rgba(120,130,160,0.35);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .btn:hover {
    transform: translateY(-2px);
    box-shadow:
      inset 0 1px 0 rgba(255,255,255,0.9),
      inset 0 -2px 4px rgba(0,0,0,0.25),
      0 12px 28px rgba(120,130,160,0.45);
  }

  .btn:active {
    transform: translateY(0);
  }

  .btn:focus-visible {
    outline: 2px solid #f7d774;
    outline-offset: 3px;
  }

  .label {
    position: relative;
    z-index: 1;
  }

  .shine {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 60%;
    pointer-events: none;
    background: linear-gradient(
      105deg,
      transparent 0%,
      rgba(255,255,255,0.15) 35%,
      rgba(255,255,255,0.95) 50%,
      rgba(255,255,255,0.15) 65%,
      transparent 100%
    );
    transform: translateX(-120%);
    animation: metal-sweep 2.8s ease-in-out infinite;
  }

  @keyframes metal-sweep {
    0%, 15% { transform: translateX(-120%); }
    55%, 100% { transform: translateX(220%); }
  }

  @media (prefers-reduced-motion: reduce) {
    .shine { animation: none; display: none; }
    .btn { transition: none; }
  }
`;function t(){let[n,i]=(0,o.useState)(!1);return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:g}),(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("span",{className:"tag",children:"PRO"}),(0,e.jsx)("h1",{className:"title",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{className:"amount",children:"NT$300"}),(0,e.jsx)("span",{className:"unit",children:"/ \u6BCF\u6708"})]}),(0,e.jsxs)("ul",{className:"features",children:[(0,e.jsx)("li",{children:"\u7121\u9650\u5C08\u6848\u6578\u91CF"}),(0,e.jsx)("li",{children:"\u9032\u968E\u5206\u6790\u5831\u8868"}),(0,e.jsx)("li",{children:"\u512A\u5148\u5BA2\u670D\u652F\u63F4"})]}),(0,e.jsxs)("button",{type:"button",className:"btn","data-testid":"go",onClick:()=>{i(!0),setTimeout(()=>i(!1),1200)},disabled:n,children:[(0,e.jsx)("span",{className:"label",children:n?"\u8655\u7406\u4E2D\u2026":"\u5347\u7D1A Pro"}),(0,e.jsx)("span",{className:"shine","aria-hidden":"true"})]})]})]})}(0,d.createRoot)(document.getElementById("root")).render(p.default.createElement(t));
