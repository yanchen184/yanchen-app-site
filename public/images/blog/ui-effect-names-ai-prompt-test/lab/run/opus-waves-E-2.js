import{a as f}from"./c-WPLBAH2Q.js";import{b as x}from"./c-57MNAJFG.js";import{a as c,b as u}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var g=o(c(),1),m=o(x(),1);var i=o(c(),1);var e=o(u(),1),y=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],h=y.reduce((t,a)=>t+a.price,0),p=t=>`NT$${t.toLocaleString("en-US")}`,v=()=>`CB-${Math.floor(1e7+Math.random()*9e7)}`,w=`
  :root { color-scheme: light; }
  body { margin: 0; }

  .pay-page {
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    grid-template-columns: minmax(0, 400px);
    place-content: center;
    padding: 24px 16px;
    background: #e6ebea;
    color: #17211f;
    font-family: system-ui, -apple-system, "PingFang TC", "Noto Sans TC",
      "Microsoft JhengHei", sans-serif;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }
  .pay-page *, .pay-page *::before, .pay-page *::after { box-sizing: border-box; }

  .pay-card {
    box-shadow: 0 1px 2px rgba(23, 33, 31, .06), 0 20px 48px -16px rgba(23, 33, 31, .22);
  }

  .pay-view {
    width: 100%;
    height: 100%;
    min-height: 420px;
    padding: 32px 28px 28px;
    background: #fff;
    display: flex;
    flex-direction: column;
  }
  .pay-view--review { padding-bottom: 108px; }

  .pay-view h1 {
    margin: 0;
    font-size: 24px;
    line-height: 1.3;
    font-weight: 700;
    outline: none;
  }

  .pay-rows { margin: 28px 0 0; }
  .pay-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 16px;
    padding: 10px 0;
  }
  .pay-row dt { color: #56635f; }
  .pay-row dd {
    margin: 0;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  .pay-total {
    margin: auto 0 0;
    padding-top: 20px;
    border-top: 1px solid #dce3e1;
  }
  .pay-total .pay-row { padding: 0; }
  .pay-total dt { color: inherit; font-weight: 600; }
  .pay-total dd { font-size: 28px; line-height: 1.2; font-weight: 700; }

  .pay-check {
    display: block;
    width: 56px;
    height: 56px;
    margin-bottom: 24px;
  }

  .pay-button {
    position: absolute;
    left: 28px;
    right: 28px;
    bottom: 28px;
    height: 56px;
    border: 0;
    border-radius: 16px;
    background: #17211f;
    color: #fff;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    pointer-events: auto;
    touch-action: manipulation;
    transition: background-color .15s, opacity .25s ease-out, visibility 0s;
  }
  .pay-button:hover { background: #2c3b37; }
  .pay-button:active { background: #0a100e; }
  .pay-button:focus-visible { outline: 3px solid #16805f; outline-offset: 3px; }
  .pay-button[data-paid="true"] {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition: opacity .25s ease-out, visibility 0s .25s;
  }

  @media (prefers-reduced-motion: reduce) {
    .pay-button, .pay-button[data-paid="true"] { transition: none; }
  }
`;function n({label:t,value:a}){return(0,e.jsxs)("div",{className:"pay-row",children:[(0,e.jsx)("dt",{children:t}),(0,e.jsx)("dd",{children:a})]})}function k({hidden:t}){return(0,e.jsxs)("section",{className:"pay-view pay-view--review","aria-labelledby":"review-title","aria-hidden":t,children:[(0,e.jsx)("h1",{id:"review-title",children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsx)("dl",{className:"pay-rows",children:y.map(a=>(0,e.jsx)(n,{label:a.name,value:p(a.price)},a.name))}),(0,e.jsx)("dl",{className:"pay-total",children:(0,e.jsx)(n,{label:"\u5408\u8A08",value:p(h)})})]})}function N({hidden:t,orderNo:a,headingRef:r}){return(0,e.jsxs)("section",{className:"pay-view","aria-labelledby":"receipt-title","aria-hidden":t,children:[(0,e.jsxs)("svg",{className:"pay-check",width:"56",height:"56",viewBox:"0 0 56 56",fill:"none","aria-hidden":"true",children:[(0,e.jsx)("circle",{cx:"28",cy:"28",r:"28",fill:"#16805f"}),(0,e.jsx)("path",{d:"M17.5 28.5l7.2 7.2L38.8 21.5",stroke:"#fff",strokeWidth:"4",strokeLinecap:"round",strokeLinejoin:"round"})]}),(0,e.jsx)("h1",{id:"receipt-title",ref:r,tabIndex:-1,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("dl",{className:"pay-rows",children:(0,e.jsx)(n,{label:"\u8A02\u55AE\u7DE8\u865F",value:a})}),(0,e.jsx)("dl",{className:"pay-total",children:(0,e.jsx)(n,{label:"\u5DF2\u4ED8\u91D1\u984D",value:p(h)})})]})}function l(){let[t,a]=(0,i.useState)(!1),[r]=(0,i.useState)(v),d=(0,i.useRef)(null),s=(0,i.useRef)(null);return(0,e.jsxs)("main",{className:"pay-page",children:[(0,e.jsx)("style",{children:w}),(0,e.jsx)(f,{className:"pay-card",type:"vertical",palette:"colorful",revealed:t,source:d,revealedContent:(0,e.jsx)(N,{hidden:!t,orderNo:r,headingRef:s}),overlay:(0,e.jsx)("button",{ref:d,type:"button",className:"pay-button","data-testid":"go","data-paid":t,onClick:()=>a(!0),children:"\u78BA\u8A8D\u4ED8\u6B3E"}),onFinish:b=>{b&&s.current?.focus({preventScroll:!0})},style:{position:"relative",width:"100%",borderRadius:28,overflow:"hidden"},children:(0,e.jsx)(k,{hidden:t})})]})}(0,m.createRoot)(document.getElementById("root")).render(g.default.createElement(l));
