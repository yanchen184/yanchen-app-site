import{a as f}from"./c-WPLBAH2Q.js";import{b}from"./c-57MNAJFG.js";import{a as c,b as l}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var u=n(c(),1),g=n(b(),1);var a=n(c(),1);var e=n(l(),1),m=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],h=m.reduce((t,o)=>t+o.price,0),r=t=>`NT$${t.toLocaleString("en-US")}`;function x(){let t=new Date;return`${[t.getFullYear(),t.getMonth()+1,t.getDate()].map(i=>String(i).padStart(2,"0")).join("")}-${Math.floor(1e3+Math.random()*9e3)}`}var w=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .pay-page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    grid-template-columns: minmax(0, 400px);
    place-content: center;
    padding: 24px 16px;
    background: #e6e9ed;
    color: #16191d;
    color-scheme: light;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  .pay-view {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 408px;
    padding: 28px;
    background: #fff;
  }
  .pay-view h1 {
    margin: 0;
    font-size: 22px;
    font-weight: 650;
    line-height: 1.35;
    outline: none;
  }

  .pay-rows { margin: 24px 0 0; }
  .pay-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 16px;
    padding: 7px 0;
    font-size: 16px;
  }
  .pay-row dt { color: #59616b; }
  .pay-row dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .pay-row.is-total {
    margin-top: 14px;
    padding-top: 18px;
    border-top: 1px solid #dfe3e8;
  }
  .pay-row.is-total dt { color: #16191d; font-weight: 600; }
  .pay-row.is-total dd {
    font-size: 32px;
    font-weight: 650;
    line-height: 1.2;
    letter-spacing: -0.02em;
  }

  .pay-check { display: block; margin-bottom: 20px; }
  .pay-receipt .pay-rows {
    margin-top: auto;
    padding-top: 16px;
    border-top: 1px dashed #b9c0c9;
  }
  .pay-receipt dd { font-weight: 600; }

  .pay-button {
    position: absolute;
    left: 28px;
    right: 28px;
    bottom: 28px;
    width: calc(100% - 56px);
    height: 54px;
    border: 0;
    border-radius: 14px;
    background: #16191d;
    color: #fff;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    pointer-events: auto;
    touch-action: manipulation;
    transition: background-color 150ms, transform 150ms, opacity 220ms, visibility 220ms;
  }
  .pay-button:hover { background: #30363e; }
  .pay-button:active { transform: scale(0.98); }
  .pay-button:focus-visible { outline: 3px solid #2f6fed; outline-offset: 3px; }
  .pay-button.is-gone {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
  }

  .pay-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    .pay-button { transition: none; }
    .pay-button:active { transform: none; }
  }
`;function v({hidden:t}){return(0,e.jsxs)("section",{className:"pay-view","aria-hidden":t,children:[(0,e.jsx)("h1",{children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsxs)("dl",{className:"pay-rows",children:[m.map(o=>(0,e.jsxs)("div",{className:"pay-row",children:[(0,e.jsx)("dt",{children:o.name}),(0,e.jsx)("dd",{children:r(o.price)})]},o.name)),(0,e.jsxs)("div",{className:"pay-row is-total",children:[(0,e.jsx)("dt",{children:"\u5408\u8A08"}),(0,e.jsx)("dd",{children:r(h)})]})]})]})}function k({hidden:t,orderId:o,headingRef:i}){return(0,e.jsxs)("section",{className:"pay-view pay-receipt","aria-hidden":t,children:[(0,e.jsxs)("svg",{className:"pay-check",width:"52",height:"52",viewBox:"0 0 52 52",fill:"none","aria-hidden":"true",children:[(0,e.jsx)("circle",{cx:"26",cy:"26",r:"26",fill:"#137a4b"}),(0,e.jsx)("path",{d:"M16.5 26.8l6.4 6.4 12.8-13.6",stroke:"#fff",strokeWidth:"3.5",strokeLinecap:"round",strokeLinejoin:"round"})]}),(0,e.jsx)("h1",{ref:i,tabIndex:-1,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsxs)("dl",{className:"pay-rows",children:[(0,e.jsxs)("div",{className:"pay-row",children:[(0,e.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("dd",{children:o})]}),(0,e.jsxs)("div",{className:"pay-row",children:[(0,e.jsx)("dt",{children:"\u4ED8\u6B3E\u91D1\u984D"}),(0,e.jsx)("dd",{children:r(h)})]})]})]})}function d(){let[t,o]=(0,a.useState)(!1),[i]=(0,a.useState)(x),p=(0,a.useRef)(null),s=(0,a.useRef)(null);return(0,e.jsxs)("main",{className:"pay-page",children:[(0,e.jsx)("style",{children:w}),(0,e.jsx)(f,{type:"vertical",revealed:t,source:p,onFinish:y=>{y&&s.current?.focus({preventScroll:!0})},revealedContent:(0,e.jsx)(k,{hidden:!t,orderId:i,headingRef:s}),overlay:(0,e.jsx)("button",{ref:p,type:"button","data-testid":"go",className:`pay-button${t?" is-gone":""}`,disabled:t,onClick:()=>o(!0),children:"\u78BA\u8A8D\u4ED8\u6B3E"}),style:{position:"relative",width:"100%",borderRadius:24,overflow:"hidden",background:"#fff",boxShadow:"0 1px 2px rgba(22, 25, 29, 0.06), 0 18px 40px -12px rgba(22, 25, 29, 0.18)"},children:(0,e.jsx)(v,{hidden:t})}),(0,e.jsx)("div",{className:"pay-sr",role:"status",children:t?`\u4ED8\u6B3E\u5B8C\u6210\uFF0C\u8A02\u55AE\u7DE8\u865F ${i}`:""})]})}(0,g.createRoot)(document.getElementById("root")).render(u.default.createElement(d));
