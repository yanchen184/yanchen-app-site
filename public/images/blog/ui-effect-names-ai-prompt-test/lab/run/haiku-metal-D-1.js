import{a as n}from"./c-BORD4HDR.js";import{b as f}from"./c-57MNAJFG.js";import{a as r,b as s}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var p=a(r(),1),d=a(f(),1);var o=a(r(),1);var e=a(s(),1),g=["\u7121\u9650\u5C08\u6848\u6578\u91CF","\u9032\u968E\u6578\u64DA\u5206\u6790\u5831\u8868","\u512A\u5148\u5BA2\u670D\u652F\u63F4"],m=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    background: #0b0d12;
    font-family: "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    padding: 24px;
  }
  .card {
    width: 100%;
    max-width: 360px;
    background: linear-gradient(160deg, #181b24 0%, #0f1117 100%);
    border: 1px solid #2a2e3a;
    border-radius: 20px;
    padding: 32px 28px;
    color: #e8eaf0;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  }
  .badge {
    display: inline-block;
    font-size: 12px;
    letter-spacing: 0.08em;
    color: #c9ccd6;
    border: 1px solid #3a3f4d;
    border-radius: 999px;
    padding: 4px 12px;
  }
  .plan {
    margin: 16px 0 4px;
    font-size: 28px;
    font-weight: 700;
  }
  .price {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin-bottom: 24px;
  }
  .amount {
    font-size: 40px;
    font-weight: 700;
    color: #ffffff;
  }
  .unit {
    font-size: 14px;
    color: #8b90a0;
  }
  .features {
    list-style: none;
    padding: 0;
    margin: 0 0 28px;
    display: grid;
    gap: 12px;
  }
  .features li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 15px;
    color: #d6d9e3;
  }
  .check {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: linear-gradient(135deg, #f5f7fb, #9aa1b2);
    color: #0b0d12;
    font-size: 12px;
    font-weight: 700;
    flex-shrink: 0;
  }
  .metal-wrap {
    width: 100%;
  }
  .btn {
    width: 100%;
    height: 52px;
    border: none;
    border-radius: 14px;
    cursor: pointer;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: #111318;
    background: linear-gradient(180deg, #ffffff 0%, #c4c9d6 50%, #8e95a6 51%, #d9dde7 100%);
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.8), 0 6px 18px rgba(0,0,0,0.4);
    transition: transform 0.15s ease, filter 0.2s ease;
  }
  .btn:hover { filter: brightness(1.06); }
  .btn:active { transform: scale(0.98); }
  .btn:focus-visible { outline: 2px solid #ffffff; outline-offset: 3px; }
  .done {
    margin: 16px 0 0;
    text-align: center;
    font-size: 14px;
    color: #9fd6b4;
  }
`;function t(){let[l,c]=(0,o.useState)(!1);return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:m}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"card","aria-labelledby":"plan-title",children:[(0,e.jsx)("span",{className:"badge",children:"\u63A8\u85A6\u65B9\u6848"}),(0,e.jsx)("h2",{className:"plan",id:"plan-title",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{className:"amount",children:"NT$300"}),(0,e.jsx)("span",{className:"unit",children:"/ \u6BCF\u6708"})]}),(0,e.jsx)("ul",{className:"features",children:g.map(i=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"check","aria-hidden":"true",children:"\u2713"}),i]},i))}),(0,e.jsx)("div",{className:"metal-wrap",children:(0,e.jsx)(n,{preset:"chromatic",strength:1,children:(0,e.jsx)("button",{type:"button",className:"btn","data-testid":"go",onClick:()=>c(!0),children:"\u5347\u7D1A Pro"})})}),l&&(0,e.jsx)("p",{className:"done",children:"\u5DF2\u9001\u51FA\u5347\u7D1A\u7533\u8ACB\uFF0C\u611F\u8B1D\u4F60\u7684\u652F\u6301\uFF01"})]})})]})}(0,d.createRoot)(document.getElementById("root")).render(p.default.createElement(t));
