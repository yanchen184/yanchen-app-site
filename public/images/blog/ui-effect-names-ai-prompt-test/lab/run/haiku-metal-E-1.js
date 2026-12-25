import{a as n}from"./c-BORD4HDR.js";import{b as g}from"./c-57MNAJFG.js";import{a as i,b as s}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var p=a(i(),1),l=a(g(),1);var o=a(i(),1);var e=a(s(),1),f=["\u7121\u9650\u5C08\u6848\u8207\u5354\u4F5C\u6210\u54E1","\u9032\u968E\u6578\u64DA\u5206\u6790\u8207\u5831\u8868\u532F\u51FA","\u512A\u5148\u5BA2\u670D\u8207\u5C08\u5C6C\u652F\u63F4"],m=`
  * { box-sizing: border-box; }

  body {
    margin: 0;
    font-family: "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", system-ui, sans-serif;
    background: #0b0b10;
  }

  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
  }

  .card {
    width: 100%;
    max-width: 340px;
    padding: 32px 28px;
    border-radius: 20px;
    background: #15151d;
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: #e2e2e2;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
  }

  .plan {
    margin: 0;
    font-size: 14px;
    letter-spacing: 0.08em;
    color: #9a9ab0;
    text-transform: uppercase;
  }

  .price {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin: 12px 0 24px;
  }

  .price span {
    font-size: 40px;
    font-weight: 700;
  }

  .price small {
    font-size: 16px;
    color: #9a9ab0;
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
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
    font-size: 12px;
    flex-shrink: 0;
  }

  .btn-wrap {
    width: 100%;
  }

  .upgrade {
    width: 100%;
    padding: 14px 16px;
    border: none;
    border-radius: 12px;
    background: #e2e2e2;
    color: #0b0b10;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
  }

  .upgrade:focus-visible {
    outline: 2px solid #ffffff;
    outline-offset: 3px;
  }
`;function t(){let[d,c]=(0,o.useState)(!1);return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:m}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"card",children:[(0,e.jsx)("p",{className:"plan",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{children:"NT$300"}),(0,e.jsx)("small",{children:"/ \u6708"})]}),(0,e.jsx)("ul",{className:"features",children:f.map(r=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"check",children:"\u2713"}),r]},r))}),(0,e.jsx)("div",{className:"btn-wrap",children:(0,e.jsx)(n,{preset:"chromatic",strength:1,theme:"dark",children:(0,e.jsx)("button",{className:"upgrade","data-testid":"go",onClick:()=>c(!0),children:d?"\u5DF2\u5347\u7D1A Pro":"\u5347\u7D1A Pro"})})})]})})]})}(0,l.createRoot)(document.getElementById("root")).render(p.default.createElement(t));
