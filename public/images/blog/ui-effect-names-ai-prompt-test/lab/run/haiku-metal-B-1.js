import{b}from"./c-57MNAJFG.js";import{a as n,b as r}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var s=a(n(),1),p=a(b(),1);var o=a(n(),1),e=a(r(),1),f=`
  * { box-sizing: border-box; }

  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: radial-gradient(circle at 30% 20%, #1e293b, #0b1120 70%);
    font-family: "Microsoft JhengHei", system-ui, -apple-system, sans-serif;
  }

  .card {
    width: 100%;
    max-width: 360px;
    padding: 32px 28px;
    border-radius: 24px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(12px);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
    color: #e2e8f0;
  }

  .badge {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #0b1120;
    background: linear-gradient(90deg, #cbd5e1, #f8fafc, #94a3b8);
  }

  .plan-name {
    margin: 16px 0 8px;
    font-size: 26px;
    font-weight: 800;
    color: #f8fafc;
  }

  .price {
    display: flex;
    align-items: baseline;
    gap: 4px;
    margin-bottom: 24px;
  }

  .price-amount {
    font-size: 40px;
    font-weight: 900;
    color: #f8fafc;
  }

  .price-unit {
    font-size: 15px;
    color: #94a3b8;
  }

  .features {
    list-style: none;
    margin: 0 0 28px;
    padding: 0;
    display: grid;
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
    flex: 0 0 auto;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 12px;
    font-weight: 900;
    color: #0b1120;
    background: linear-gradient(135deg, #f8fafc, #94a3b8);
  }

  /* Liquid metal button */
  .liquid-btn {
    position: relative;
    width: 100%;
    padding: 16px 24px;
    border: none;
    border-radius: 999px;
    overflow: hidden;
    cursor: pointer;
    font-size: 17px;
    font-weight: 800;
    letter-spacing: 0.04em;
    color: #0b1120;
    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.6);
    background: linear-gradient(
      120deg,
      #5b6472 0%,
      #e5e7eb 18%,
      #8a93a3 34%,
      #ffffff 50%,
      #6b7280 66%,
      #d1d5db 82%,
      #5b6472 100%
    );
    background-size: 300% 300%;
    animation: liquid-flow 5s ease-in-out infinite;
    box-shadow:
      inset 0 2px 2px rgba(255, 255, 255, 0.9),
      inset 0 -3px 6px rgba(0, 0, 0, 0.3),
      0 10px 28px rgba(148, 163, 184, 0.35);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  /* moving specular sheen */
  .liquid-btn::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 60%;
    height: 100%;
    background: linear-gradient(
      105deg,
      transparent 20%,
      rgba(255, 255, 255, 0.85) 50%,
      transparent 80%
    );
    transform: translateX(-120%) skewX(-15deg);
    animation: sheen 3.2s ease-in-out infinite;
    pointer-events: none;
  }

  /* soft highlight blob that drifts like liquid */
  .liquid-btn::after {
    content: "";
    position: absolute;
    left: 15%;
    top: -40%;
    width: 70%;
    height: 180%;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.55), transparent 65%);
    filter: blur(6px);
    animation: blob 6s ease-in-out infinite alternate;
    pointer-events: none;
  }

  .liquid-btn:hover {
    transform: translateY(-2px) scale(1.02);
    box-shadow:
      inset 0 2px 2px rgba(255, 255, 255, 0.9),
      inset 0 -3px 6px rgba(0, 0, 0, 0.3),
      0 14px 34px rgba(203, 213, 225, 0.45);
  }

  .liquid-btn:active {
    transform: translateY(1px) scale(0.98);
  }

  .liquid-btn:focus-visible {
    outline: 3px solid #f8fafc;
    outline-offset: 4px;
  }

  .liquid-btn span {
    position: relative;
    z-index: 1;
  }

  .hint {
    margin-top: 14px;
    min-height: 20px;
    text-align: center;
    font-size: 14px;
    color: #94a3b8;
  }

  @keyframes liquid-flow {
    0%, 100% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
  }

  @keyframes sheen {
    0% { transform: translateX(-120%) skewX(-15deg); }
    60%, 100% { transform: translateX(220%) skewX(-15deg); }
  }

  @keyframes blob {
    from { transform: translateX(-10%) scale(1); }
    to { transform: translateX(30%) scale(1.15); }
  }

  @media (prefers-reduced-motion: reduce) {
    .liquid-btn,
    .liquid-btn::before,
    .liquid-btn::after {
      animation: none;
    }
  }
`,g=["\u7121\u9650\u5C08\u6848\u6578\u91CF","\u9032\u968E\u6578\u64DA\u5206\u6790\u5831\u8868","\u512A\u5148\u5BA2\u670D\u8207\u6280\u8853\u652F\u63F4"];function t(){let[l,d]=(0,o.useState)(""),c=()=>{d("\u5DF2\u9001\u51FA\u5347\u7D1A\u7533\u8ACB\uFF0C\u611F\u8B1D\u60A8\u9078\u64C7 Pro \u65B9\u6848\uFF01")};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:f}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"card","aria-labelledby":"plan-title",children:[(0,e.jsx)("span",{className:"badge",children:"\u63A8\u85A6\u65B9\u6848"}),(0,e.jsx)("h2",{id:"plan-title",className:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{className:"price-amount",children:"NT$300"}),(0,e.jsx)("span",{className:"price-unit",children:"\uFF0F\u6708"})]}),(0,e.jsx)("ul",{className:"features",children:g.map(i=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"check","aria-hidden":"true",children:"\u2713"}),i]},i))}),(0,e.jsx)("button",{type:"button",className:"liquid-btn","data-testid":"go",onClick:c,children:(0,e.jsx)("span",{children:"\u5347\u7D1A Pro"})}),(0,e.jsx)("p",{className:"hint",role:"status",children:l})]})})]})}(0,p.createRoot)(document.getElementById("root")).render(s.default.createElement(t));
