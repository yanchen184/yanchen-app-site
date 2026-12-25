import{a as f}from"./c-WPLBAH2Q.js";import{b as h}from"./c-57MNAJFG.js";import{a as l,b as c}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var u=n(l(),1),b=n(h(),1);var i=n(l(),1);var t=n(c(),1),m=[{label:"\u5496\u5561\u8C46",amount:420},{label:"\u904B\u8CBB",amount:60}],y=m.reduce((e,a)=>e+a.amount,0),r=e=>`NT$${e.toLocaleString("en-US")}`;function x(){let e=new Date,a=[e.getFullYear(),String(e.getMonth()+1).padStart(2,"0"),String(e.getDate()).padStart(2,"0")].join(""),o=String(Math.floor(Math.random()*1e4)).padStart(4,"0");return`${a}-${o}`}var v=`
  *, *::before, *::after { box-sizing: border-box; }

  body { margin: 0; }

  .pay-page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 16px;
    background: #dce5df;
    color: #14231b;
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  .pay-shell {
    width: 100%;
    max-width: 400px;
    border-radius: 24px;
    box-shadow: 0 1px 2px rgba(20, 50, 34, 0.08), 0 20px 44px -16px rgba(20, 50, 34, 0.28);
  }

  .pay-view {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-height: 392px;
    padding: 32px 28px;
    background: #ffffff;
    color: #14231b;
  }

  /* \u5E95\u90E8\u7559\u7D66 overlay \u88E1\u7684\u6309\u9215 */
  .pay-view--summary { padding-bottom: 112px; }

  .pay-title {
    margin: 0;
    font-size: 24px;
    font-weight: 700;
    line-height: 1.3;
  }
  .pay-title:focus { outline: none; }

  .pay-list { margin: 28px 0 0; }

  .pay-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    font-size: 16px;
  }
  .pay-row + .pay-row { margin-top: 12px; }
  .pay-row dt { color: #51645a; }
  .pay-row dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  .pay-list .pay-row--total {
    margin-top: 24px;
    padding-top: 20px;
    border-top: 1px solid #d5dfd8;
  }
  .pay-row--total dt {
    color: #14231b;
    font-weight: 600;
  }
  .pay-row--total dd {
    font-size: 28px;
    font-weight: 700;
    line-height: 1.2;
  }

  .pay-check {
    display: block;
    width: 56px;
    height: 56px;
    margin-bottom: 24px;
  }

  .pay-view--receipt .pay-list {
    margin-top: auto;
    padding-top: 24px;
  }
  .pay-order { font-weight: 600; }

  .pay-button {
    position: absolute;
    right: 28px;
    bottom: 28px;
    left: 28px;
    min-height: 56px;
    padding: 12px 20px;
    border: 0;
    border-radius: 14px;
    background: #17593b;
    color: #ffffff;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    pointer-events: auto;
    transition: background-color 150ms ease, transform 150ms ease,
      opacity 220ms ease, visibility 0s;
  }
  .pay-button:hover { background: #104730; }
  .pay-button:active { transform: scale(0.98); }
  .pay-button:focus-visible {
    outline: 3px solid #17593b;
    outline-offset: 3px;
  }
  .pay-button[data-paid="true"] {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition: opacity 220ms ease, visibility 0s linear 220ms;
  }

  @media (prefers-reduced-motion: reduce) {
    .pay-button { transition: none; }
    .pay-button:active { transform: none; }
  }
`;function w({hidden:e}){return(0,t.jsxs)("section",{className:"pay-view pay-view--summary","aria-labelledby":"summary-title",inert:e,children:[(0,t.jsx)("h1",{className:"pay-title",id:"summary-title",children:"\u8A02\u55AE\u6458\u8981"}),(0,t.jsxs)("dl",{className:"pay-list",children:[m.map(a=>(0,t.jsxs)("div",{className:"pay-row",children:[(0,t.jsx)("dt",{children:a.label}),(0,t.jsx)("dd",{children:r(a.amount)})]},a.label)),(0,t.jsxs)("div",{className:"pay-row pay-row--total",children:[(0,t.jsx)("dt",{children:"\u5408\u8A08"}),(0,t.jsx)("dd",{children:r(y)})]})]})]})}function N({hidden:e,orderNumber:a,titleRef:o}){return(0,t.jsxs)("section",{className:"pay-view pay-view--receipt","aria-labelledby":"receipt-title",inert:e,children:[(0,t.jsxs)("svg",{className:"pay-check",viewBox:"0 0 56 56","aria-hidden":"true",children:[(0,t.jsx)("circle",{cx:"28",cy:"28",r:"28",fill:"#17593b"}),(0,t.jsx)("path",{d:"M17.5 28.5l7.2 7.2L39 21.4",fill:"none",stroke:"#ffffff",strokeWidth:"4",strokeLinecap:"round",strokeLinejoin:"round"})]}),(0,t.jsx)("h1",{className:"pay-title",id:"receipt-title",ref:o,tabIndex:-1,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,t.jsxs)("dl",{className:"pay-list",children:[(0,t.jsxs)("div",{className:"pay-row",children:[(0,t.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,t.jsx)("dd",{className:"pay-order",children:a})]}),(0,t.jsxs)("div",{className:"pay-row pay-row--total",children:[(0,t.jsx)("dt",{children:"\u5408\u8A08"}),(0,t.jsx)("dd",{children:r(y)})]})]})]})}function d(){let[e,a]=(0,i.useState)(!1),[o]=(0,i.useState)(x),s=(0,i.useRef)(null),p=(0,i.useRef)(null);return(0,t.jsxs)("main",{className:"pay-page",children:[(0,t.jsx)("style",{children:v}),(0,t.jsx)("div",{className:"pay-shell",children:(0,t.jsx)(f,{type:"vertical",palette:"green",revealed:e,source:s,onFinish:g=>{g&&p.current?.focus({preventScroll:!0})},revealedContent:(0,t.jsx)(N,{hidden:!e,orderNumber:o,titleRef:p}),overlay:(0,t.jsx)("button",{ref:s,type:"button",className:"pay-button","data-testid":"go","data-paid":e,disabled:e,onClick:()=>a(!0),children:"\u78BA\u8A8D\u4ED8\u6B3E"}),style:{position:"relative",width:"100%",borderRadius:24,overflow:"hidden",background:"#ffffff"},children:(0,t.jsx)(w,{hidden:e})})})]})}(0,b.createRoot)(document.getElementById("root")).render(u.default.createElement(d));
