import{b as p}from"./c-57MNAJFG.js";import{a as r,b as i}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var s=a(r(),1),o=a(p(),1);var g=a(r(),1),e=a(i(),1),d=`
  * { box-sizing: border-box; }

  body {
    margin: 0;
  }

  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: radial-gradient(circle at top, #1e293b 0%, #0f172a 70%);
    font-family: "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  }

  .card {
    width: 100%;
    max-width: 340px;
    padding: 32px 28px 28px;
    border-radius: 20px;
    background: linear-gradient(160deg, #1f2937 0%, #111827 100%);
    border: 1px solid rgba(148, 163, 184, 0.18);
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
    color: #e5e7eb;
  }

  .badge {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: #fde68a;
    background: rgba(250, 204, 21, 0.12);
    border: 1px solid rgba(250, 204, 21, 0.3);
  }

  .plan-name {
    margin: 16px 0 8px;
    font-size: 26px;
    font-weight: 700;
    color: #f9fafb;
  }

  .price {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin-bottom: 24px;
  }

  .price-amount {
    font-size: 40px;
    font-weight: 800;
    color: #f9fafb;
  }

  .price-unit {
    font-size: 14px;
    color: #94a3b8;
  }

  .divider {
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(148, 163, 184, 0.35), transparent);
    margin-bottom: 20px;
  }

  .features {
    list-style: none;
    padding: 0;
    margin: 0 0 28px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .features li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 15px;
    color: #cbd5e1;
  }

  .check {
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 12px;
    font-weight: 700;
    color: #0f172a;
    background: linear-gradient(135deg, #fde68a, #f59e0b);
  }

  .btn {
    position: relative;
    width: 100%;
    padding: 14px 16px;
    border: none;
    border-radius: 12px;
    overflow: hidden;
    cursor: pointer;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: #1c1917;
    background: linear-gradient(180deg, #e7e5e4 0%, #a8a29e 48%, #d6d3d1 52%, #f5f5f4 100%);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.8),
      inset 0 -1px 0 rgba(0, 0, 0, 0.25),
      0 6px 16px rgba(0, 0, 0, 0.35);
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  }

  .btn::after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 60%;
    height: 100%;
    pointer-events: none;
    background: linear-gradient(
      105deg,
      transparent 0%,
      transparent 35%,
      rgba(255, 255, 255, 0.15) 42%,
      rgba(255, 255, 255, 0.9) 50%,
      rgba(255, 255, 255, 0.15) 58%,
      transparent 65%,
      transparent 100%
    );
    transform: translateX(-120%) skewX(-15deg);
    animation: sheen 2.8s ease-in-out infinite;
  }

  @keyframes sheen {
    0%   { transform: translateX(-120%) skewX(-15deg); }
    55%  { transform: translateX(-120%) skewX(-15deg); }
    100% { transform: translateX(260%) skewX(-15deg); }
  }

  .btn:hover {
    transform: translateY(-1px);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.9),
      inset 0 -1px 0 rgba(0, 0, 0, 0.25),
      0 10px 22px rgba(0, 0, 0, 0.4);
  }

  .btn:active {
    transform: translateY(1px);
  }

  .btn:focus-visible {
    outline: 2px solid #fde68a;
    outline-offset: 3px;
  }

  .btn-label {
    position: relative;
    z-index: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    .btn::after { animation: none; }
  }
`,l=["\u7121\u9650\u5C08\u6848\u6578\u91CF","\u9032\u968E\u6578\u64DA\u5206\u6790\u5831\u8868","\u512A\u5148\u5BA2\u670D\u652F\u63F4"];function t(){return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:d}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"card","aria-labelledby":"plan-title",children:[(0,e.jsx)("span",{className:"badge",children:"\u63A8\u85A6\u65B9\u6848"}),(0,e.jsx)("h2",{id:"plan-title",className:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{className:"price-amount",children:"NT$300"}),(0,e.jsx)("span",{className:"price-unit",children:"/ \u6BCF\u6708"})]}),(0,e.jsx)("div",{className:"divider"}),(0,e.jsx)("ul",{className:"features",children:l.map(n=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"check",children:"\u2713"}),n]},n))}),(0,e.jsx)("button",{type:"button",className:"btn","data-testid":"go",children:(0,e.jsx)("span",{className:"btn-label",children:"\u5347\u7D1A Pro"})})]})})]})}(0,o.createRoot)(document.getElementById("root")).render(s.default.createElement(t));
