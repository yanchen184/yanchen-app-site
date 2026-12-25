import{b as c}from"./c-57MNAJFG.js";import{a as o,b as r}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var p=a(o(),1),l=a(c(),1);var s=a(o(),1),e=a(r(),1),b=`
  * { box-sizing: border-box; }

  .page {
    min-height: 100vh;
    margin: 0;
    display: grid;
    place-items: center;
    background: radial-gradient(circle at 30% 20%, #1e293b, #0f172a 70%);
    font-family: "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    padding: 24px;
  }

  .card {
    width: 100%;
    max-width: 340px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 20px;
    padding: 32px 28px;
    color: #e2e8f0;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(10px);
  }

  .badge {
    display: inline-block;
    font-size: 12px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #a5b4fc;
    border: 1px solid rgba(165, 180, 252, 0.4);
    border-radius: 999px;
    padding: 4px 10px;
  }

  .plan-name {
    margin: 16px 0 4px;
    font-size: 28px;
    font-weight: 700;
    color: #f8fafc;
  }

  .price {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin-bottom: 24px;
  }
  .price .amount {
    font-size: 44px;
    font-weight: 800;
    color: #f8fafc;
    line-height: 1;
  }
  .price .unit {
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
    flex-shrink: 0;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 12px;
    font-weight: 700;
    color: #0f172a;
    background: linear-gradient(135deg, #e2e8f0, #94a3b8);
  }

  /* ---------- Liquid metal \u6309\u9215 ---------- */
  .metal-btn {
    position: relative;
    width: 100%;
    padding: 16px 20px;
    border: none;
    border-radius: 14px;
    cursor: pointer;
    font-size: 17px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: #0f172a;
    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.6);
    background: linear-gradient(
      115deg,
      #7c8594 0%,
      #f1f5f9 14%,
      #9aa3b2 28%,
      #5b6372 42%,
      #e8edf4 56%,
      #8a93a3 70%,
      #f8fafc 84%,
      #6b7383 100%
    );
    background-size: 300% 300%;
    box-shadow:
      inset 0 2px 2px rgba(255, 255, 255, 0.8),
      inset 0 -2px 3px rgba(0, 0, 0, 0.35),
      0 8px 24px rgba(148, 163, 184, 0.25);
    animation: metal-flow 6s ease-in-out infinite;
    overflow: hidden;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  /* \u6D41\u52D5\u7684\u9AD8\u5149\u5C64 */
  .metal-btn::before {
    content: "";
    position: absolute;
    inset: 0;
    background: radial-gradient(
      ellipse 60% 120% at var(--x, 30%) var(--y, 50%),
      rgba(255, 255, 255, 0.85),
      rgba(255, 255, 255, 0) 60%
    );
    mix-blend-mode: soft-light;
    pointer-events: none;
    animation: sheen 4s ease-in-out infinite alternate;
  }

  /* \u6383\u904E\u7684\u5149\u6FA4 */
  .metal-btn::after {
    content: "";
    position: absolute;
    top: 0;
    left: -60%;
    width: 40%;
    height: 100%;
    background: linear-gradient(
      100deg,
      transparent,
      rgba(255, 255, 255, 0.75),
      transparent
    );
    transform: skewX(-20deg);
    pointer-events: none;
    animation: glint 3.5s ease-in-out infinite;
  }

  .metal-btn:hover {
    transform: translateY(-2px) scale(1.01);
    box-shadow:
      inset 0 2px 2px rgba(255, 255, 255, 0.9),
      inset 0 -2px 3px rgba(0, 0, 0, 0.3),
      0 12px 32px rgba(203, 213, 225, 0.35);
    animation-duration: 2.5s;
  }

  .metal-btn:active {
    transform: translateY(1px) scale(0.98);
  }

  .metal-btn:focus-visible {
    outline: 2px solid #e2e8f0;
    outline-offset: 3px;
  }

  .metal-btn .label {
    position: relative;
    z-index: 1;
  }

  .hint {
    margin: 14px 0 0;
    text-align: center;
    font-size: 12px;
    color: #64748b;
  }

  .hint.done {
    color: #86efac;
  }

  @keyframes metal-flow {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes sheen {
    0%   { --x: 20%; --y: 30%; }
    100% { --x: 80%; --y: 70%; }
  }

  @keyframes glint {
    0%, 100% { left: -60%; }
    50%      { left: 120%; }
  }

  @media (prefers-reduced-motion: reduce) {
    .metal-btn, .metal-btn::before, .metal-btn::after {
      animation: none;
    }
  }
`,f=["\u7121\u9650\u6B21\u6578\u7684\u5C08\u6848\u5EFA\u7ACB","\u9032\u968E\u6578\u64DA\u5206\u6790\u8207\u532F\u51FA\u5831\u8868","\u512A\u5148\u5BA2\u670D\u8207 24 \u5C0F\u6642\u5167\u56DE\u8986"];function t(){let[n,d]=(0,s.useState)(!1);return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:b}),(0,e.jsxs)("section",{className:"card","aria-labelledby":"plan-title",children:[(0,e.jsx)("span",{className:"badge",children:"\u63A8\u85A6\u65B9\u6848"}),(0,e.jsx)("h2",{id:"plan-title",className:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{className:"amount",children:"NT$300"}),(0,e.jsx)("span",{className:"unit",children:"/ \u6708"})]}),(0,e.jsx)("ul",{className:"features",children:f.map(i=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"check",children:"\u2713"}),i]},i))}),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"metal-btn",onClick:()=>d(!0),children:(0,e.jsx)("span",{className:"label",children:"\u5347\u7D1A Pro"})}),(0,e.jsx)("p",{className:`hint ${n?"done":""}`,children:n?"\u5DF2\u9001\u51FA\u5347\u7D1A\u7533\u8ACB\uFF01":"\u96A8\u6642\u53EF\u53D6\u6D88\uFF0C\u7121\u7D81\u7D04"})]})]})}(0,l.createRoot)(document.getElementById("root")).render(p.default.createElement(t));
