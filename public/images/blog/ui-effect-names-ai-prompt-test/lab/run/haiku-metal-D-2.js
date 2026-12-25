import{a as o}from"./c-BORD4HDR.js";import{b as f}from"./c-57MNAJFG.js";import{a as r,b as n}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var s=a(r(),1),d=a(f(),1);var p=a(r(),1);var e=a(n(),1),g=["\u7121\u9650\u5C08\u6848\u6578\u91CF","\u9032\u968E\u6578\u64DA\u5206\u6790\u5831\u8868","\u512A\u5148\u5BA2\u670D\u652F\u63F4"],m=`
  * { box-sizing: border-box; }

  body {
    margin: 0;
    min-height: 100vh;
    display: grid;
    place-items: center;
    background: linear-gradient(135deg, #0f172a, #1e293b);
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
  }

  .page {
    padding: 24px;
  }

  .card {
    width: 320px;
    padding: 32px 28px;
    border-radius: 20px;
    background: #ffffff;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
    color: #0f172a;
  }

  .plan-name {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #6366f1;
  }

  .price {
    margin: 12px 0 4px;
    display: flex;
    align-items: baseline;
    gap: 6px;
  }

  .price-amount {
    font-size: 40px;
    font-weight: 800;
  }

  .price-unit {
    font-size: 15px;
    color: #64748b;
  }

  .divider {
    height: 1px;
    background: #e2e8f0;
    margin: 20px 0;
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
  }

  .check {
    flex: none;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #e0e7ff;
    color: #4338ca;
    font-size: 12px;
    font-weight: 700;
    display: grid;
    place-items: center;
  }

  .upgrade-btn {
    width: 100%;
    padding: 14px 0;
    border: none;
    border-radius: 999px;
    background: linear-gradient(180deg, #4f46e5, #3730a3);
    color: #ffffff;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 0 6px 16px rgba(79, 70, 229, 0.35);
  }

  .upgrade-btn:focus-visible {
    outline: 3px solid #a5b4fc;
    outline-offset: 3px;
  }

  .done {
    margin: 16px 0 0;
    text-align: center;
    font-size: 14px;
    color: #16a34a;
  }
`;function t(){let[l,c]=(0,p.useState)(!1);return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:m}),(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("p",{className:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{className:"price-amount",children:"NT$300"}),(0,e.jsx)("span",{className:"price-unit",children:"/ \u6BCF\u6708"})]}),(0,e.jsx)("div",{className:"divider"}),(0,e.jsx)("ul",{className:"features",children:g.map(i=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"check",children:"\u2713"}),i]},i))}),(0,e.jsx)(o,{preset:"chromatic",variant:"button",strength:1,children:(0,e.jsx)("button",{"data-testid":"go",className:"upgrade-btn",onClick:()=>c(!0),children:"\u5347\u7D1A Pro"})}),l&&(0,e.jsx)("p",{className:"done",children:"\u5DF2\u9001\u51FA\u5347\u7D1A\u7533\u8ACB\uFF0C\u611F\u8B1D\u4F60\u9078\u64C7 Pro\uFF01"})]})]})}(0,d.createRoot)(document.getElementById("root")).render(s.default.createElement(t));
