import{b as c}from"./c-57MNAJFG.js";import{a as i,b as r}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var s=a(i(),1),p=a(c(),1);var o=a(i(),1),e=a(r(),1),g=`
  * { box-sizing: border-box; }

  body {
    margin: 0;
    font-family: "Microsoft JhengHei", "PingFang TC", system-ui, sans-serif;
  }

  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background:
      radial-gradient(circle at 20% 10%, #1d2430 0%, transparent 45%),
      radial-gradient(circle at 80% 90%, #1a1f2b 0%, transparent 50%),
      #0b0d12;
    color: #e6e9ef;
  }

  .card {
    width: 100%;
    max-width: 360px;
    padding: 36px 32px 32px;
    border-radius: 24px;
    background: linear-gradient(180deg, #171b23 0%, #12151c 100%);
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: 0 30px 60px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  }

  .badge {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 12px;
    letter-spacing: 0.08em;
    color: #c9d1dc;
    border: 1px solid rgba(255, 255, 255, 0.15);
  }

  .plan-name {
    margin: 18px 0 8px;
    font-size: 28px;
    font-weight: 700;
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
    color: #f4f6fa;
  }

  .price-unit {
    font-size: 14px;
    color: #8b93a1;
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
    gap: 12px;
    font-size: 15px;
    color: #c9d1dc;
  }

  .check {
    flex: 0 0 auto;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 12px;
    font-weight: 700;
    color: #1b1f27;
    background: linear-gradient(135deg, #f5f7fa, #9aa2ad);
  }

  /* ---------- Liquid metal button ---------- */
  .metal-btn {
    position: relative;
    width: 100%;
    padding: 15px 24px;
    border: none;
    border-radius: 999px;
    overflow: hidden;
    cursor: pointer;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: #1c2029;
    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.7);
    background: linear-gradient(
      110deg,
      #7b818b 0%,
      #d7dbe2 14%,
      #8d939d 28%,
      #f8fafc 42%,
      #9aa1ab 56%,
      #5f656e 70%,
      #cfd4db 84%,
      #7b818b 100%
    );
    background-size: 300% 100%;
    box-shadow:
      inset 0 2px 1px rgba(255, 255, 255, 0.7),
      inset 0 -2px 3px rgba(0, 0, 0, 0.3),
      0 8px 20px rgba(0, 0, 0, 0.45);
    animation: metal-flow 7s linear infinite;
    transition: filter 0.4s ease, box-shadow 0.4s ease, transform 0.2s ease;
  }

  /* \u79FB\u52D5\u4E2D\u7684\u5149\u6FA4\u689D */
  .metal-btn::before {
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
    transform: translateX(-120%);
    opacity: 0;
    pointer-events: none;
    transition: transform 0.9s ease, opacity 0.4s ease;
  }

  .metal-btn:hover {
    animation-duration: 3s;
    filter: brightness(1.18) saturate(1.1);
    box-shadow:
      inset 0 2px 1px rgba(255, 255, 255, 0.9),
      inset 0 -2px 3px rgba(0, 0, 0, 0.25),
      0 10px 28px rgba(200, 210, 225, 0.35),
      0 0 0 1px rgba(255, 255, 255, 0.25);
    transform: translateY(-1px);
  }

  .metal-btn:hover::before {
    transform: translateX(220%);
    opacity: 1;
  }

  .metal-btn:active {
    transform: translateY(1px) scale(0.99);
  }

  .metal-btn:focus-visible {
    outline: 2px solid #e6e9ef;
    outline-offset: 3px;
  }

  @keyframes metal-flow {
    from { background-position: 0% 50%; }
    to   { background-position: 300% 50%; }
  }

  .hint {
    margin: 14px 0 0;
    min-height: 20px;
    text-align: center;
    font-size: 13px;
    color: #8b93a1;
  }

  @media (prefers-reduced-motion: reduce) {
    .metal-btn { animation: none; }
  }
`;function t(){let[d,l]=(0,o.useState)("");return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:g}),(0,e.jsxs)("section",{className:"card",children:[(0,e.jsx)("span",{className:"badge",children:"\u63A8\u85A6\u65B9\u6848"}),(0,e.jsx)("h2",{className:"plan-name",children:"Pro"}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{className:"price-amount",children:"NT$300"}),(0,e.jsx)("span",{className:"price-unit",children:"/ \u6708"})]}),(0,e.jsx)("ul",{className:"features",children:["\u7121\u9650\u5C08\u6848\u6578\u91CF","\u9032\u968E\u6578\u64DA\u5206\u6790","\u512A\u5148\u5BA2\u670D\u652F\u63F4"].map(n=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"check",children:"\u2713"}),n]},n))}),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"metal-btn",onClick:()=>l("\u5DF2\u9001\u51FA\u5347\u7D1A\u7533\u8ACB\uFF08\u793A\u7BC4\uFF09"),children:"\u5347\u7D1A Pro"}),(0,e.jsx)("p",{className:"hint",children:d})]})]})}(0,p.createRoot)(document.getElementById("root")).render(s.default.createElement(t));
