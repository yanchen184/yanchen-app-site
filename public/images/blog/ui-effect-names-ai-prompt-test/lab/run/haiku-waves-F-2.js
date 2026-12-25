import{a as c}from"./c-WPLBAH2Q.js";import{b as y}from"./c-57MNAJFG.js";import{a as n,b as d}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var f=o(n(),1),x=o(y(),1);var t=o(n(),1);var e=o(d(),1),m=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],l=m.reduce((a,i)=>a+i.price,0),h=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: #f2ece4;
    color: #2b2118;
    font-family: system-ui, "Noto Sans TC", "Microsoft JhengHei", sans-serif;
  }
  .card {
    border-radius: 24px;
    box-shadow: 0 18px 40px rgba(60, 40, 20, 0.15);
  }
  .view { background: #fffdf9; }
  .summary { padding: 28px 24px 112px; }
  .title { margin: 0 0 16px; font-size: 20px; }
  .row {
    display: flex;
    justify-content: space-between;
    padding: 10px 0;
    font-size: 15px;
    color: #5a4a3c;
  }
  .row.total {
    margin-top: 8px;
    padding-top: 16px;
    border-top: 1px dashed #d9cbb8;
    font-size: 17px;
    font-weight: 700;
    color: #2b2118;
  }
  .action {
    position: absolute;
    left: 24px;
    right: 24px;
    bottom: 24px;
  }
  .pay-btn {
    width: 100%;
    padding: 14px;
    border: 0;
    border-radius: 14px;
    background: #6b3f1d;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
  }
  .pay-btn:hover { background: #5a3416; }
  .pay-btn:focus-visible {
    outline: 3px solid #d9a86c;
    outline-offset: 3px;
  }
  .receipt {
    padding: 40px 24px;
    text-align: center;
  }
  .check {
    width: 56px;
    height: 56px;
    margin: 0 auto 16px;
    border-radius: 50%;
    background: #2f7d4f;
    color: #fff;
    display: grid;
    place-items: center;
    font-size: 28px;
  }
  .receipt h2 { margin: 0 0 8px; font-size: 22px; }
  .receipt p { margin: 0; color: #7a6a5a; font-size: 14px; }
  .order {
    margin-top: 24px;
    padding: 14px;
    border-radius: 12px;
    background: #f6efe5;
    font-size: 14px;
    color: #5a4a3c;
  }
  .order strong {
    display: block;
    margin-top: 4px;
    font-size: 16px;
    letter-spacing: 0.04em;
    color: #2b2118;
  }
`;function s(){let[a,i]=(0,t.useState)(!1),[g,b]=(0,t.useState)(""),p=(0,t.useRef)(null),v=()=>{b(`ORD-${Date.now().toString(36).toUpperCase()}`),i(!0)},u=(0,e.jsxs)("div",{className:"view summary",children:[(0,e.jsx)("h1",{className:"title",children:"\u8A02\u55AE\u6458\u8981"}),m.map(r=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:r.name}),(0,e.jsxs)("span",{children:["NT$",r.price]})]},r.name)),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsxs)("span",{children:["NT$",l]})]})]});return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:h}),(0,e.jsx)("div",{className:"card",children:(0,e.jsx)(c,{revealed:a,source:p,revealedContent:(0,e.jsxs)("div",{className:"view receipt",children:[(0,e.jsx)("div",{className:"check",children:"\u2713"}),(0,e.jsx)("h2",{children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("p",{children:"\u611F\u8B1D\u60A8\u7684\u8CFC\u8CB7"}),(0,e.jsxs)("div",{className:"order",children:["\u8A02\u55AE\u7DE8\u865F",(0,e.jsx)("strong",{children:g})]}),(0,e.jsxs)("div",{className:"row total",style:{marginTop:20},children:[(0,e.jsx)("span",{children:"\u5DF2\u4ED8\u91D1\u984D"}),(0,e.jsxs)("span",{children:["NT$",l]})]})]}),style:{width:360,borderRadius:24,overflow:"hidden",position:"relative"},overlay:(0,e.jsx)("div",{className:"action",style:{visibility:a?"hidden":"visible"},children:(0,e.jsx)("button",{ref:p,className:"pay-btn","data-testid":"go",onClick:v,children:"\u78BA\u8A8D\u4ED8\u6B3E"})}),children:u})})]})}(0,x.createRoot)(document.getElementById("root")).render(f.default.createElement(s));
