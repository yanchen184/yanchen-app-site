import{a as s}from"./c-BORD4HDR.js";import{b as c}from"./c-57MNAJFG.js";import{a as l,b as o}from"./c-K5K75P3W.js";import{b as t}from"./c-427Z5ASM.js";var r=t(l(),1),p=t(c(),1);var e=t(o(),1),d=["\u7121\u9650\u6B21 AI \u5C0D\u8A71\u8207\u751F\u6210","\u9032\u968E\u5206\u6790\u5831\u8868\u8207\u532F\u51FA","\u512A\u5148\u5BA2\u670D\u8207\u5C08\u5C6C\u652F\u63F4"],m=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: #0b0b0c;
    font-family: system-ui, -apple-system, "Segoe UI", "Noto Sans TC", "Microsoft JhengHei", sans-serif;
    color: #e2e2e2;
  }
  .card {
    width: 100%;
    max-width: 360px;
    padding: 32px 28px;
    border-radius: 20px;
    background: #161618;
    border: 1px solid #2a2a2e;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
  }
  .eyebrow {
    margin: 0 0 8px;
    font-size: 13px;
    letter-spacing: 0.08em;
    color: #8a8a93;
    text-transform: uppercase;
  }
  .title {
    margin: 0;
    font-size: 28px;
    font-weight: 600;
  }
  .price {
    margin: 16px 0 24px;
    display: flex;
    align-items: baseline;
    gap: 6px;
  }
  .amount {
    font-size: 40px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
  .period {
    font-size: 15px;
    color: #8a8a93;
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
    color: #cfcfd4;
  }
  .check {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 999px;
    background: #24242a;
    color: #e2e2e2;
    font-size: 12px;
    flex-shrink: 0;
  }
  .cta {
    display: flex;
    justify-content: center;
  }
  .cta-btn {
    height: 44px;
    padding: 0 28px;
    border: none;
    border-radius: 999px;
    background: transparent;
    color: #e2e2e2;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }
  .cta-btn:focus-visible {
    outline: 2px solid #8a8a93;
    outline-offset: 3px;
  }
`;function a(){let i=typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:m}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"card","aria-labelledby":"plan-title",children:[(0,e.jsx)("p",{className:"eyebrow",children:"\u65B9\u6848"}),(0,e.jsx)("h2",{id:"plan-title",className:"title",children:"Pro"}),(0,e.jsxs)("p",{className:"price",children:[(0,e.jsx)("span",{className:"amount",children:"NT$300"}),(0,e.jsx)("span",{className:"period",children:"/ \u6708"})]}),(0,e.jsx)("ul",{className:"features",children:d.map(n=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"check","aria-hidden":"true",children:"\u2713"}),n]},n))}),(0,e.jsx)("div",{className:"cta",children:(0,e.jsx)(s,{preset:"chromatic",strength:.9,paused:i,disableGlow:i,children:(0,e.jsx)("button",{type:"button",className:"cta-btn","data-testid":"go",children:"\u5347\u7D1A Pro"})})})]})})]})}(0,p.createRoot)(document.getElementById("root")).render(r.default.createElement(a));
