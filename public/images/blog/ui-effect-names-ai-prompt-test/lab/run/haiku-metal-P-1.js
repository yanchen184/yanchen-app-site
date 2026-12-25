import{b as p}from"./c-57MNAJFG.js";import{a as o,b as r}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var i=a(o(),1),s=a(p(),1);var c=a(o(),1),e=a(r(),1),l=`
  * { box-sizing: border-box; }

  body {
    margin: 0;
  }

  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    padding: 24px;
    font-family: "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", system-ui, sans-serif;
  }

  .card {
    width: 100%;
    max-width: 360px;
    background: #ffffff;
    border-radius: 20px;
    padding: 32px 28px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
    color: #0f172a;
  }

  .badge {
    display: inline-block;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #7c3aed;
    background: #ede9fe;
    padding: 4px 10px;
    border-radius: 999px;
    text-transform: uppercase;
  }

  .plan-name {
    margin: 16px 0 8px;
    font-size: 28px;
    font-weight: 800;
  }

  .price {
    display: flex;
    align-items: baseline;
    gap: 4px;
    margin-bottom: 24px;
  }

  .price-currency {
    font-size: 18px;
    font-weight: 600;
    color: #475569;
  }

  .price-amount {
    font-size: 44px;
    font-weight: 800;
    line-height: 1;
  }

  .price-unit {
    font-size: 14px;
    color: #64748b;
  }

  .features {
    list-style: none;
    padding: 0;
    margin: 0 0 28px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .features li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 15px;
    color: #334155;
  }

  .check {
    flex-shrink: 0;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #ede9fe;
    color: #7c3aed;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 700;
  }

  .btn {
    position: relative;
    overflow: hidden;
    width: 100%;
    padding: 14px 20px;
    border: none;
    border-radius: 12px;
    cursor: pointer;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: #ffffff;
    background: linear-gradient(180deg, #8b5cf6 0%, #6d28d9 100%);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.35),
      0 6px 16px rgba(109, 40, 217, 0.35);
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  }

  .btn::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 60%;
    height: 100%;
    pointer-events: none;
    background: linear-gradient(
      100deg,
      rgba(255, 255, 255, 0) 0%,
      rgba(255, 255, 255, 0.15) 25%,
      rgba(255, 255, 255, 0.85) 50%,
      rgba(230, 236, 255, 0.5) 60%,
      rgba(255, 255, 255, 0) 100%
    );
    transform: translateX(-120%) skewX(-20deg);
    animation: metal-sheen 2.8s ease-in-out infinite;
    mix-blend-mode: overlay;
  }

  .btn:hover {
    transform: translateY(-1px);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.4),
      0 10px 22px rgba(109, 40, 217, 0.45);
  }

  .btn:active {
    transform: translateY(1px);
  }

  .btn:focus-visible {
    outline: 3px solid #c4b5fd;
    outline-offset: 3px;
  }

  @keyframes metal-sheen {
    0% { transform: translateX(-120%) skewX(-20deg); }
    55% { transform: translateX(260%) skewX(-20deg); }
    100% { transform: translateX(260%) skewX(-20deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .btn::before { animation: none; display: none; }
  }

  .note {
    margin: 14px 0 0;
    text-align: center;
    font-size: 12px;
    color: #94a3b8;
  }
`,d=["\u7121\u9650\u5C08\u6848\u6578\u91CF","\u9032\u968E\u6578\u64DA\u5206\u6790\u5831\u8868","\u512A\u5148\u5BA2\u670D\u652F\u63F4"];function n(){return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:l}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"card",children:[(0,e.jsx)("span",{className:"badge",children:"Pro"}),(0,e.jsx)("h2",{className:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{className:"price-currency",children:"NT$"}),(0,e.jsx)("span",{className:"price-amount",children:"300"}),(0,e.jsx)("span",{className:"price-unit",children:"/ \u6708"})]}),(0,e.jsx)("ul",{className:"features",children:d.map(t=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"check",children:"\u2713"}),(0,e.jsx)("span",{children:t})]},t))}),(0,e.jsx)("button",{type:"button",className:"btn","data-testid":"go",children:"\u5347\u7D1A Pro"}),(0,e.jsx)("p",{className:"note",children:"\u96A8\u6642\u53EF\u53D6\u6D88\uFF0C\u4E0D\u7D81\u7D04"})]})})]})}(0,s.createRoot)(document.getElementById("root")).render(i.default.createElement(n));
