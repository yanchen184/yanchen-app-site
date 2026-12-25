import{b as f}from"./c-57MNAJFG.js";import{a as i,b as r}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var s=a(i(),1),p=a(f(),1);var o=a(i(),1),e=a(r(),1),g=`
  * { box-sizing: border-box; }

  body {
    margin: 0;
  }

  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: radial-gradient(circle at top, #1e2233 0%, #0b0d14 70%);
    font-family: system-ui, -apple-system, "Microsoft JhengHei", "PingFang TC", sans-serif;
    color: #e8ebf5;
  }

  .card {
    width: 100%;
    max-width: 360px;
    padding: 32px 28px;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45);
    backdrop-filter: blur(12px);
  }

  .plan-name {
    margin: 0;
    font-size: 14px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #9aa3c2;
  }

  .price {
    margin: 12px 0 4px;
    display: flex;
    align-items: baseline;
    gap: 6px;
  }

  .price-currency {
    font-size: 20px;
    font-weight: 600;
    color: #cfd5ea;
  }

  .price-amount {
    font-size: 52px;
    font-weight: 800;
    line-height: 1;
    color: #ffffff;
  }

  .price-period {
    font-size: 15px;
    color: #9aa3c2;
  }

  .divider {
    height: 1px;
    margin: 24px 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent);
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
    gap: 12px;
    font-size: 15px;
    color: #dfe4f5;
  }

  .check {
    flex: none;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 12px;
    font-weight: 700;
    color: #0b0d14;
    background: linear-gradient(135deg, #f5f7fb, #9ea6b8);
  }

  /* ===== Liquid metal \u6309\u9215 ===== */
  .metal-btn {
    position: relative;
    width: 100%;
    padding: 16px 20px;
    border: none;
    border-radius: 14px;
    cursor: pointer;
    overflow: hidden;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: #1a1d26;
    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.6);
    background: linear-gradient(
      120deg,
      #5d6475 0%,
      #e9edf5 18%,
      #8c94a8 32%,
      #ffffff 46%,
      #6b7388 60%,
      #d7dce8 74%,
      #7c8498 88%,
      #5d6475 100%
    );
    background-size: 300% 300%;
    box-shadow:
      inset 0 1px 1px rgba(255, 255, 255, 0.8),
      inset 0 -2px 4px rgba(0, 0, 0, 0.35),
      0 8px 24px rgba(120, 135, 170, 0.35);
    animation: metal-flow 6s ease-in-out infinite;
    transition: transform 0.2s ease, box-shadow 0.3s ease;
  }

  /* \u6DB2\u614B\u6D41\u52D5\u7684\u9AD8\u5149\u5C64 */
  .metal-btn::before {
    content: "";
    position: absolute;
    inset: -2px;
    background: radial-gradient(
      ellipse at var(--x, 30%) var(--y, 20%),
      rgba(255, 255, 255, 0.95) 0%,
      rgba(255, 255, 255, 0) 45%
    );
    mix-blend-mode: soft-light;
    opacity: 0.9;
    animation: sheen 4s ease-in-out infinite alternate;
    pointer-events: none;
  }

  /* \u6383\u904E\u7684\u5149\u6FA4\u689D */
  .metal-btn::after {
    content: "";
    position: absolute;
    top: 0;
    left: -60%;
    width: 40%;
    height: 100%;
    background: linear-gradient(
      100deg,
      rgba(255, 255, 255, 0) 0%,
      rgba(255, 255, 255, 0.7) 50%,
      rgba(255, 255, 255, 0) 100%
    );
    transform: skewX(-18deg);
    animation: glint 3.2s ease-in-out infinite;
    pointer-events: none;
  }

  .metal-btn:hover {
    transform: translateY(-2px);
    box-shadow:
      inset 0 1px 1px rgba(255, 255, 255, 0.9),
      inset 0 -2px 4px rgba(0, 0, 0, 0.35),
      0 14px 34px rgba(160, 180, 230, 0.5);
    animation-duration: 3s;
  }

  .metal-btn:active {
    transform: translateY(1px) scale(0.98);
  }

  .metal-btn:focus-visible {
    outline: 2px solid #ffffff;
    outline-offset: 3px;
  }

  .metal-label {
    position: relative;
    z-index: 1;
  }

  @keyframes metal-flow {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes sheen {
    0%   { --x: 20%; --y: 10%; transform: translate(0, 0); }
    100% { transform: translate(12%, 8%); }
  }

  @keyframes glint {
    0%   { left: -60%; }
    60%  { left: 130%; }
    100% { left: 130%; }
  }

  .note {
    margin: 14px 0 0;
    text-align: center;
    font-size: 12px;
    color: #7d86a3;
  }

  .status {
    margin-top: 16px;
    text-align: center;
    font-size: 14px;
    color: #b9f5cf;
    min-height: 20px;
  }

  @media (prefers-reduced-motion: reduce) {
    .metal-btn,
    .metal-btn::before,
    .metal-btn::after {
      animation: none;
    }
  }
`,m=["\u7121\u9650\u6B21\u5C08\u6848\u8207\u5DE5\u4F5C\u5340","\u9032\u968E\u5206\u6790\u5831\u8868\u8207\u532F\u51FA","\u512A\u5148\u5BA2\u670D\u8207 24 \u5C0F\u6642\u652F\u63F4"];function t(){let[l,d]=(0,o.useState)(""),c=()=>{d("\u5DF2\u9001\u51FA\u5347\u7D1A\u8ACB\u6C42\uFF0C\u611F\u8B1D\u4F60\u9078\u64C7 Pro\uFF01")};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:g}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"card","aria-labelledby":"plan-title",children:[(0,e.jsx)("h2",{id:"plan-title",className:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{className:"price-currency",children:"NT$"}),(0,e.jsx)("span",{className:"price-amount",children:"300"}),(0,e.jsx)("span",{className:"price-period",children:"/ \u6708"})]}),(0,e.jsx)("div",{className:"divider"}),(0,e.jsx)("ul",{className:"features",children:m.map(n=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"check","aria-hidden":"true",children:"\u2713"}),(0,e.jsx)("span",{children:n})]},n))}),(0,e.jsx)("button",{type:"button",className:"metal-btn","data-testid":"go",onClick:c,children:(0,e.jsx)("span",{className:"metal-label",children:"\u5347\u7D1A Pro"})}),(0,e.jsx)("p",{className:"note",children:"\u96A8\u6642\u53EF\u53D6\u6D88\uFF0C\u6309\u6708\u8A08\u8CBB"}),(0,e.jsx)("div",{className:"status",role:"status",children:l})]})})]})}(0,p.createRoot)(document.getElementById("root")).render(s.default.createElement(t));
