import{a as l}from"./c-WPLBAH2Q.js";import{b as m}from"./c-57MNAJFG.js";import{a as p,b as c}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var g=n(p(),1),u=n(m(),1);var i=n(p(),1);var e=n(c(),1),h=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],x=h.reduce((t,o)=>t+o.price,0),f=t=>`NT$${t.toLocaleString("en-US")}`,w=()=>{let t=new Date;return`${[t.getFullYear(),t.getMonth()+1,t.getDate()].map(r=>String(r).padStart(2,"0")).join("")}-${Math.floor(1e3+Math.random()*9e3)}`},b=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 16px;
    background: #e6ebe8;
    color: #17231d;
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .card { box-shadow: 0 1px 2px rgb(23 35 29 / .06), 0 20px 48px -20px rgb(23 35 29 / .28); }

  .view {
    height: 100%;
    padding: 32px 28px 28px;
    background: #fff;
    display: flex;
    flex-direction: column;
  }
  .view--review { padding-bottom: 116px; }

  .view h1 { margin: 0; font-weight: 600; line-height: 1.3; }
  .view--review h1 { font-size: 20px; }
  .view--receipt h1 { margin-top: 24px; font-size: 32px; outline: none; }

  .rows { margin: 28px 0 0; }
  .row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    font-size: 16px;
    line-height: 1.5;
  }
  .row + .row { margin-top: 12px; }
  .row dt { color: #56635c; }
  .row dd { margin: 0; font-variant-numeric: tabular-nums; white-space: nowrap; }

  .row.row--total {
    margin-top: 24px;
    padding-top: 24px;
    border-top: 1px solid #dce3df;
  }
  .row--total dt { color: inherit; font-weight: 600; }
  .row--total dd { font-size: 32px; font-weight: 600; line-height: 1.2; }

  .check { display: block; width: 52px; height: 52px; }

  .order {
    margin: auto 0 0;
    padding-top: 24px;
    border-top: 1px solid #dce3df;
  }
  .order dt { color: #56635c; font-size: 14px; line-height: 1.5; }
  .order dd {
    margin: 4px 0 0;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.4;
    font-variant-numeric: tabular-nums;
  }

  .pay {
    position: absolute;
    left: 28px;
    right: 28px;
    bottom: 28px;
    height: 56px;
    border: 0;
    border-radius: 14px;
    background: #174d37;
    color: #fff;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color .15s, opacity .22s ease-out, visibility 0s;
  }
  .pay:hover { background: #103c2a; }
  .pay:active { background: #0b2e20; }
  .pay:focus-visible { outline: 3px solid #174d37; outline-offset: 3px; }
  .pay[data-paid="true"] {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition: opacity .22s ease-out, visibility 0s .22s;
  }
`;function v({hidden:t}){return(0,e.jsxs)("section",{className:"view view--review","aria-hidden":t,children:[(0,e.jsx)("h1",{children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsxs)("dl",{className:"rows",children:[h.map(o=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("dt",{children:o.name}),(0,e.jsx)("dd",{children:f(o.price)})]},o.name)),(0,e.jsxs)("div",{className:"row row--total",children:[(0,e.jsx)("dt",{children:"\u5408\u8A08"}),(0,e.jsx)("dd",{children:f(x)})]})]})]})}function y({hidden:t,orderId:o,titleRef:r}){return(0,e.jsxs)("section",{className:"view view--receipt","aria-hidden":t,children:[(0,e.jsxs)("svg",{className:"check",viewBox:"0 0 52 52","aria-hidden":"true",children:[(0,e.jsx)("circle",{cx:"26",cy:"26",r:"26",fill:"#174d37"}),(0,e.jsx)("path",{d:"M16 27l7 7 14-15",fill:"none",stroke:"#fff",strokeWidth:"4",strokeLinecap:"round",strokeLinejoin:"round"})]}),(0,e.jsx)("h1",{ref:r,tabIndex:-1,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsxs)("dl",{className:"order",children:[(0,e.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("dd",{children:o})]})]})}function a(){let[t,o]=(0,i.useState)(!1),[r]=(0,i.useState)(w),d=(0,i.useRef)(null),s=(0,i.useRef)(null);return(0,i.useEffect)(()=>{t&&s.current?.focus({preventScroll:!0})},[t]),(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:b}),(0,e.jsx)(l,{className:"card",type:"vertical",appearance:"light",revealed:t,source:d,style:{width:"100%",maxWidth:400,borderRadius:28,overflow:"hidden",background:"#fff"},revealedContent:(0,e.jsx)(y,{hidden:!t,orderId:r,titleRef:s}),overlay:(0,e.jsx)("button",{ref:d,type:"button",className:"pay","data-testid":"go","data-paid":t,onClick:()=>o(!0),children:"\u78BA\u8A8D\u4ED8\u6B3E"}),children:(0,e.jsx)(v,{hidden:t})})]})}(0,u.createRoot)(document.getElementById("root")).render(g.default.createElement(a));
