import{b as d}from"./c-57MNAJFG.js";import{a as n,b as r}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var s=i(n(),1),p=i(d(),1);var o=i(n(),1),e=i(r(),1),f=`
  * { box-sizing: border-box; }

  .page {
    min-height: 100vh;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: radial-gradient(circle at 30% 20%, #1e2530 0%, #0b0e13 70%);
    font-family: "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    color: #e8ecf2;
  }

  .card {
    width: 100%;
    max-width: 360px;
    padding: 32px 28px 28px;
    border-radius: 24px;
    background: linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02));
    border: 1px solid rgba(255,255,255,0.12);
    box-shadow: 0 20px 50px rgba(0,0,0,0.45);
    backdrop-filter: blur(8px);
  }

  .badge {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 1px;
    color: #cfd6df;
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.15);
  }

  .plan {
    margin: 14px 0 6px;
    font-size: 26px;
    font-weight: 800;
  }

  .price {
    margin: 0 0 22px;
    display: flex;
    align-items: baseline;
    gap: 4px;
    font-size: 44px;
    font-weight: 800;
    line-height: 1;
  }

  .price .currency {
    font-size: 18px;
    font-weight: 600;
    color: #9aa4b2;
  }

  .price .unit {
    font-size: 15px;
    font-weight: 500;
    color: #9aa4b2;
    margin-left: 4px;
  }

  .features {
    list-style: none;
    margin: 0 0 28px;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .features li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 15px;
    color: #d5dbe4;
  }

  .features li::before {
    content: "\u2713";
    flex-shrink: 0;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
    color: #1b1f26;
    background: linear-gradient(135deg, #f5f7fa, #9aa1ab);
  }

  /* ===== Liquid metal button ===== */
  .liquid-btn {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    width: 100%;
    padding: 15px 24px;
    border: 1px solid rgba(255,255,255,0.7);
    border-radius: 14px;
    cursor: pointer;
    font-size: 17px;
    font-weight: 800;
    letter-spacing: 1px;
    color: #14171c;
    text-shadow: 0 1px 0 rgba(255,255,255,0.6);
    background: linear-gradient(
      115deg,
      #7d8189 0%,
      #e9ecf1 14%,
      #9aa0a8 28%,
      #f8f9fb 42%,
      #6d727a 56%,
      #d6dae0 70%,
      #8d939b 84%,
      #eef1f5 100%
    );
    background-size: 250% 100%;
    animation: liquid-flow 8s ease-in-out infinite;
    box-shadow:
      inset 0 1px 1px rgba(255,255,255,0.9),
      inset 0 -3px 6px rgba(0,0,0,0.3),
      0 8px 22px rgba(0,0,0,0.4);
    transition: filter 0.35s ease, box-shadow 0.35s ease, transform 0.2s ease;
  }

  /* \u53CD\u5149\u5E36\uFF1A\u6162\u6162\u6A6B\u5411\u6383\u904E */
  .liquid-btn::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    background: linear-gradient(
      105deg,
      transparent 35%,
      rgba(255,255,255,0.95) 50%,
      transparent 65%
    );
    opacity: 0.55;
    transform: translateX(-120%);
    animation: liquid-sheen 5s ease-in-out infinite;
    transition: opacity 0.35s ease;
  }

  .liquid-btn .label {
    position: relative;
    z-index: 1;
  }

  .liquid-btn:hover {
    filter: brightness(1.12) saturate(1.1);
    transform: translateY(-1px);
    box-shadow:
      inset 0 1px 1px rgba(255,255,255,1),
      inset 0 -3px 6px rgba(0,0,0,0.2),
      0 0 26px rgba(220,228,240,0.55),
      0 10px 28px rgba(0,0,0,0.4);
  }

  .liquid-btn:hover::before {
    opacity: 1;
  }

  .liquid-btn:active {
    transform: translateY(0);
  }

  .liquid-btn:focus-visible {
    outline: 2px solid #ffffff;
    outline-offset: 3px;
  }

  @keyframes liquid-flow {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes liquid-sheen {
    0%, 40%   { transform: translateX(-120%); }
    100%      { transform: translateX(120%); }
  }

  @media (prefers-reduced-motion: reduce) {
    .liquid-btn,
    .liquid-btn::before {
      animation: none;
    }
  }
`;function a(){let[t,l]=(0,o.useState)("");return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:f}),(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("span",{className:"badge",children:"PRO"}),(0,e.jsx)("h2",{className:"plan",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("p",{className:"price",children:[(0,e.jsx)("span",{className:"currency",children:"NT$"}),"300",(0,e.jsx)("span",{className:"unit",children:"/ \u6708"})]}),(0,e.jsxs)("ul",{className:"features",children:[(0,e.jsx)("li",{children:"\u7121\u9650\u5C08\u6848\u6578\u91CF"}),(0,e.jsx)("li",{children:"\u9032\u968E\u6578\u64DA\u5206\u6790\u5831\u8868"}),(0,e.jsx)("li",{children:"\u512A\u5148\u5BA2\u670D\u652F\u63F4"})]}),(0,e.jsx)("button",{type:"button",className:"liquid-btn","data-testid":"go",onClick:()=>{l("\u5DF2\u958B\u59CB\u5347\u7D1A\u6D41\u7A0B\uFF0C\u611F\u8B1D\u4F60\u9078\u64C7 Pro\uFF01")},children:(0,e.jsx)("span",{className:"label",children:"\u5347\u7D1A Pro"})}),t&&(0,e.jsx)("p",{style:{marginTop:16,textAlign:"center",fontSize:14,color:"#cfd6df"},children:t})]})]})}(0,p.createRoot)(document.getElementById("root")).render(s.default.createElement(a));
