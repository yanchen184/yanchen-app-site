import{a as m}from"./c-WPLBAH2Q.js";import{b as w}from"./c-57MNAJFG.js";import{a as c,b as f}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var h=a(c(),1),x=a(w(),1);var o=a(c(),1);var e=a(f(),1),u=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],g=u.reduce((t,n)=>t+n.price,0),d=t=>`NT$${t.toLocaleString("en-US")}`;function b(){let t=new Date;return`${[t.getFullYear(),t.getMonth()+1,t.getDate()].map(r=>String(r).padStart(2,"0")).join("")}-${Math.floor(1e5+Math.random()*9e5)}`}var v=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    grid-template-columns: minmax(0, 400px);
    place-content: center;
    padding: 24px 16px;
    background: #e4e9e6;
    color: #17231d;
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  .view {
    width: 100%;
    height: 100%;
    min-height: 440px;
    padding: 32px;
    display: flex;
    flex-direction: column;
    background: #ffffff;
  }

  .view h1 {
    margin: 0;
    font-size: 22px;
    font-weight: 600;
    line-height: 1.35;
  }
  .view h1:focus { outline: none; }
  .view.receipt h1 {
    font-size: 36px;
    line-height: 1.25;
  }

  .rows { margin: 28px 0 0; }
  .row {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 4px 16px;
    padding: 7px 0;
    font-size: 16px;
  }
  .row dt { color: #53635a; }
  .row dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
  }

  .total {
    margin-top: 14px;
    padding-top: 20px;
    border-top: 1px solid #d9e0dc;
  }
  .row.total dt {
    color: inherit;
    font-weight: 600;
  }
  .total dd {
    font-size: 32px;
    font-weight: 600;
    line-height: 1.2;
  }

  .receipt .rows { margin-top: auto; }
  .order dt {
    font-size: 15px;
    color: #53635a;
  }
  .order dd {
    margin: 4px 0 0;
    font-size: 22px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
    user-select: all;
  }
  .receipt .total { margin-top: 24px; }

  .pay {
    width: 100%;
    min-height: 54px;
    margin-top: auto;
    padding: 12px 20px;
    border: 0;
    border-radius: 14px;
    background: #17382a;
    color: #ffffff;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color 140ms ease-out;
  }
  @media (hover: hover) {
    .pay:hover { background: #21503c; }
  }
  .pay:active { background: #0e271c; }
  .pay:focus-visible {
    outline: 3px solid #3c9a70;
    outline-offset: 3px;
  }

  @media (max-width: 360px) {
    .view { padding: 24px; }
  }
`;function s(){let[t,n]=(0,o.useState)(!1),[r]=(0,o.useState)(b),l=(0,o.useRef)(null),p=(0,o.useRef)(null);return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:v}),(0,e.jsx)(m,{revealed:t,source:l,type:"vertical",palette:"colorful",onFinish:i=>{i&&p.current?.focus({preventScroll:!0})},style:{width:"100%",borderRadius:28,overflow:"hidden",background:"#ffffff",boxShadow:"0 20px 48px -20px rgba(23, 56, 42, 0.28)"},revealedContent:(0,e.jsxs)("section",{className:"view receipt","aria-labelledby":"receipt-title",inert:!t,children:[(0,e.jsx)("h1",{id:"receipt-title",ref:p,tabIndex:-1,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsxs)("dl",{className:"rows",children:[(0,e.jsxs)("div",{className:"order",children:[(0,e.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("dd",{children:r})]}),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("dt",{children:"\u5408\u8A08"}),(0,e.jsx)("dd",{children:d(g)})]})]})]}),children:(0,e.jsxs)("section",{className:"view","aria-labelledby":"summary-title",inert:t,children:[(0,e.jsx)("h1",{id:"summary-title",children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsxs)("dl",{className:"rows",children:[u.map(i=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("dt",{children:i.name}),(0,e.jsx)("dd",{children:d(i.price)})]},i.name)),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("dt",{children:"\u5408\u8A08"}),(0,e.jsx)("dd",{children:d(g)})]})]}),(0,e.jsx)("button",{ref:l,className:"pay",type:"button","data-testid":"go",onClick:()=>n(!0),children:"\u78BA\u8A8D\u4ED8\u6B3E"})]})})]})}(0,x.createRoot)(document.getElementById("root")).render(h.default.createElement(s));
