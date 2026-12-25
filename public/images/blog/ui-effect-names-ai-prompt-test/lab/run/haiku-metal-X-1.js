import{a as o,b as r}from"./c-BORD4HDR.js";import{b as c}from"./c-57MNAJFG.js";import{a as l,b as i}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var n=a(l(),1),p=a(c(),1);var e=a(i(),1),d=["\u7121\u9650\u6B21\u6578\u5EFA\u7ACB\u5C08\u6848","\u9032\u968E\u6578\u64DA\u5206\u6790\u8207\u532F\u51FA","\u512A\u5148\u5BA2\u670D\u652F\u63F4\uFF0824 \u5C0F\u6642\u5167\u56DE\u8986\uFF09"],f=`
  * { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: #0b0b0f;
    font-family: system-ui, "Noto Sans TC", "Microsoft JhengHei", sans-serif;
  }

  .card {
    width: 100%;
    max-width: 340px;
    padding: 32px 28px;
    border-radius: 20px;
    border: 1px solid #2a2a35;
    background: #16161d;
    color: #e2e2e2;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
  }

  .plan-label {
    margin: 0 0 8px;
    font-size: 13px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #9a9aa8;
  }

  .price {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin: 0 0 24px;
  }

  .price-num {
    font-size: 40px;
    font-weight: 700;
    color: #f5f5f5;
  }

  .price-unit {
    font-size: 15px;
    color: #9a9aa8;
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
    gap: 10px;
    font-size: 15px;
    color: #d4d4dc;
  }

  .check {
    color: #c9c9d6;
    font-weight: 700;
  }

  .cta-btn {
    width: 100%;
    padding: 14px 20px;
    border: 0;
    border-radius: 12px;
    background: #0a0a0a;
    color: #ffffff;
    font: 600 16px/1.2 system-ui, "Noto Sans TC", "Microsoft JhengHei", sans-serif;
    cursor: pointer;
  }

  .cta-btn:focus-visible {
    outline: 2px solid #ffffff;
    outline-offset: 3px;
  }
`;function t(){return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:f}),(0,e.jsxs)("section",{className:"card","aria-labelledby":"plan-title",children:[(0,e.jsx)("p",{className:"plan-label",children:"\u65B9\u6848"}),(0,e.jsx)("h2",{id:"plan-title",style:{margin:"0 0 8px"},children:(0,e.jsx)(r,{font:"700 22px/1.2 system-ui, sans-serif",color:"#E2E2E2",children:"Pro"})}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{className:"price-num",children:"NT$300"}),(0,e.jsx)("span",{className:"price-unit",children:"/ \u6708"})]}),(0,e.jsx)("ul",{className:"features",children:d.map(s=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"check","aria-hidden":"true",children:"\u2713"}),(0,e.jsx)("span",{children:s})]},s))}),(0,e.jsx)(o,{preset:"chromatic",variant:"button",theme:"dark",strength:1,children:(0,e.jsx)("button",{type:"button",className:"cta-btn","data-testid":"go",children:"\u5347\u7D1A Pro"})})]})]})}(0,p.createRoot)(document.getElementById("root")).render(n.default.createElement(t));
