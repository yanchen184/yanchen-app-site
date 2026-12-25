import{a as m}from"./c-WPLBAH2Q.js";import{b as x}from"./c-57MNAJFG.js";import{a as p,b as c}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var u=a(p(),1),h=a(x(),1);var o=a(p(),1);var e=a(c(),1),f=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],g=f.reduce((t,i)=>t+i.price,0),n=t=>`NT$${t.toLocaleString("en-US")}`;function w(){let t=new Date;return`${[t.getFullYear(),t.getMonth()+1,t.getDate()].map(r=>String(r).padStart(2,"0")).join("")}-${Math.floor(1e3+Math.random()*9e3)}`}var v=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    grid-template-columns: minmax(0, 400px);
    place-content: center;
    padding: 24px 16px;
    background: #e6eaed;
    color: #17212b;
    font-family: system-ui, -apple-system, "PingFang TC", "Noto Sans TC",
      "Microsoft JhengHei", sans-serif;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  .view {
    height: 100%;
    min-height: 372px;
    padding: 28px;
    background: #fff;
  }
  .view h1 {
    margin: 0;
    font-size: 22px;
    font-weight: 650;
    line-height: 1.35;
  }
  .view h1:focus { outline: none; }

  .review { padding-bottom: 112px; }

  .rows { margin: 24px 0 0; }
  .row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 16px;
    padding: 8px 0;
  }
  .row dt { color: #566370; }
  .row dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .row.total {
    margin-top: 12px;
    padding-top: 18px;
    border-top: 1px solid #dce2e6;
  }
  .row.total dt { color: inherit; font-weight: 600; }
  .row.total dd {
    font-size: 26px;
    font-weight: 650;
    line-height: 1.2;
  }

  .receipt {
    display: flex;
    flex-direction: column;
  }
  .check {
    display: block;
    width: 52px;
    height: 52px;
    margin-bottom: 20px;
  }
  .receipt .rows {
    margin-top: auto;
    padding-top: 12px;
    border-top: 1px solid #dce2e6;
  }
  .receipt .row dd { font-weight: 600; }

  .pay {
    position: absolute;
    left: 28px;
    right: 28px;
    bottom: 28px;
    height: 54px;
    border: 0;
    border-radius: 14px;
    background: #17212b;
    color: #fff;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color 150ms ease, opacity 220ms ease,
      visibility 0s;
  }
  .pay:hover { background: #2b3a48; }
  .pay:active { background: #0b1219; }
  .pay:focus-visible {
    outline: 3px solid #2f7de1;
    outline-offset: 3px;
  }
  .pay:disabled {
    opacity: 0;
    visibility: hidden;
    cursor: default;
    transition: opacity 220ms ease, visibility 0s 220ms;
  }

  @media (prefers-reduced-motion: reduce) {
    .pay, .pay:disabled { transition: none; }
  }
`,y={position:"relative",width:"100%",borderRadius:28,overflow:"hidden",background:"#fff",boxShadow:"0 1px 2px rgba(23, 33, 43, 0.06), 0 18px 44px -14px rgba(23, 33, 43, 0.2)"};function k(){return(0,e.jsxs)("section",{className:"view review","aria-labelledby":"review-title",children:[(0,e.jsx)("h1",{id:"review-title",children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsxs)("dl",{className:"rows",children:[f.map(t=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("dt",{children:t.name}),(0,e.jsx)("dd",{children:n(t.price)})]},t.name)),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("dt",{children:"\u5408\u8A08"}),(0,e.jsx)("dd",{children:n(g)})]})]})]})}function N({orderId:t,titleRef:i}){return(0,e.jsxs)("section",{className:"view receipt","aria-labelledby":"receipt-title",children:[(0,e.jsxs)("svg",{className:"check",viewBox:"0 0 52 52","aria-hidden":"true",children:[(0,e.jsx)("circle",{cx:"26",cy:"26",r:"26",fill:"#14804a"}),(0,e.jsx)("path",{d:"M16 27l7 7 14-15",fill:"none",stroke:"#fff",strokeWidth:"4",strokeLinecap:"round",strokeLinejoin:"round"})]}),(0,e.jsx)("h1",{id:"receipt-title",ref:i,tabIndex:-1,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsxs)("dl",{className:"rows",children:[(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("dd",{children:t})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("dt",{children:"\u4ED8\u6B3E\u91D1\u984D"}),(0,e.jsx)("dd",{children:n(g)})]})]})]})}function d(){let[t,i]=(0,o.useState)(!1),[r]=(0,o.useState)(w),s=(0,o.useRef)(null),l=(0,o.useRef)(null);return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:v}),(0,e.jsx)(m,{type:"vertical",palette:"colorful",appearance:"light",revealed:t,source:s,revealedContent:(0,e.jsx)(N,{orderId:r,titleRef:l}),overlay:(0,e.jsx)("button",{ref:s,type:"button",className:"pay","data-testid":"go",disabled:t,onClick:()=>i(!0),children:"\u78BA\u8A8D\u4ED8\u6B3E"}),onFinish:b=>{b&&l.current?.focus({preventScroll:!0})},style:y,children:(0,e.jsx)(k,{})})]})}(0,h.createRoot)(document.getElementById("root")).render(u.default.createElement(d));
