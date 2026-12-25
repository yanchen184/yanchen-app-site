import{a as u}from"./c-WPLBAH2Q.js";import{b as h}from"./c-57MNAJFG.js";import{a as l,b as c}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var y=o(l(),1),g=o(h(),1);var i=o(l(),1);var e=o(c(),1),m=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],f=m.reduce((t,a)=>t+a.price,0),r=t=>`NT$${t.toLocaleString("en-US")}`;function v(){let t=new Date;return`${[t.getFullYear(),String(t.getMonth()+1).padStart(2,"0"),String(t.getDate()).padStart(2,"0")].join("")}-${Math.floor(1e5+Math.random()*9e5)}`}var x=`
  body { margin: 0; }

  .pay-page {
    --ink: #14262d;
    --muted: #566a72;
    --line: #d5dee1;
    --accent: #0e4757;
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    grid-template-columns: minmax(0, 400px);
    place-content: center;
    padding: 24px 16px;
    background: #dfe7e9;
    color: var(--ink);
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
    line-height: 1.5;
  }
  .pay-page *, .pay-page *::before, .pay-page *::after { box-sizing: border-box; }

  .pay-view {
    width: 100%;
    height: 100%;
    min-height: 432px;
    padding: 32px 28px;
    display: flex;
    flex-direction: column;
    background: #fff;
    color: var(--ink);
  }
  .pay-review { padding-bottom: 112px; }

  .pay-view h1 {
    margin: 0;
    font-size: 26px;
    font-weight: 700;
    line-height: 1.3;
  }
  .pay-view h1:focus { outline: none; }

  .pay-view dl { margin: 0; }
  .pay-view dd { margin: 0; font-variant-numeric: tabular-nums; }

  .pay-lines { padding-top: 28px; }
  .pay-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 16px;
    padding: 8px 0;
    font-size: 16px;
  }
  .pay-row dt { color: var(--muted); }

  .pay-view .pay-total {
    margin-top: auto;
    padding-top: 20px;
    border-top: 1px solid var(--line);
  }
  .pay-total dt { color: var(--ink); font-weight: 600; }
  .pay-total dd { font-size: 32px; font-weight: 700; line-height: 1.2; }

  .pay-check {
    display: block;
    width: 52px;
    height: 52px;
    margin-bottom: 24px;
    color: var(--accent);
  }
  .pay-paid {
    margin: 8px 0 0;
    color: var(--muted);
    font-size: 16px;
    font-variant-numeric: tabular-nums;
  }
  .pay-view .pay-order {
    margin-top: auto;
    padding-top: 20px;
    border-top: 1px dashed #a9b9bf;
  }
  .pay-order dt { color: var(--muted); font-size: 14px; }
  .pay-order dd {
    margin-top: 2px;
    font-size: 21px;
    font-weight: 600;
    overflow-wrap: anywhere;
    user-select: all;
  }

  .pay-button {
    position: absolute;
    left: 28px;
    right: 28px;
    bottom: 28px;
    min-height: 56px;
    padding: 12px 20px;
    border: 0;
    border-radius: 14px;
    background: var(--accent);
    color: #fff;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    pointer-events: auto;
    transition: background-color 150ms ease, opacity 220ms ease, visibility 0s;
  }
  .pay-button:hover { background: #135a6e; }
  .pay-button:active { background: #093542; }
  .pay-button:focus-visible { outline: 3px solid #4fa3ba; outline-offset: 3px; }
  .pay-button.is-paid {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition: opacity 220ms ease, visibility 0s 220ms;
  }

  @media (prefers-reduced-motion: reduce) {
    .pay-button, .pay-button.is-paid { transition: none; }
  }
`;function w({inactive:t}){return(0,e.jsxs)("section",{className:"pay-view pay-review","aria-labelledby":"review-title",inert:t,children:[(0,e.jsx)("h1",{id:"review-title",children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsx)("dl",{className:"pay-lines",children:m.map(a=>(0,e.jsxs)("div",{className:"pay-row",children:[(0,e.jsx)("dt",{children:a.name}),(0,e.jsx)("dd",{children:r(a.price)})]},a.name))}),(0,e.jsxs)("dl",{className:"pay-row pay-total",children:[(0,e.jsx)("dt",{children:"\u5408\u8A08"}),(0,e.jsx)("dd",{children:r(f)})]})]})}function k({orderNumber:t,titleRef:a,inactive:n}){return(0,e.jsxs)("section",{className:"pay-view","aria-labelledby":"receipt-title",inert:n,children:[(0,e.jsxs)("svg",{className:"pay-check",viewBox:"0 0 52 52",fill:"none","aria-hidden":"true",children:[(0,e.jsx)("circle",{cx:"26",cy:"26",r:"26",fill:"currentColor"}),(0,e.jsx)("path",{d:"M16 27l7 7 14-15",stroke:"#fff",strokeWidth:"4",strokeLinecap:"round",strokeLinejoin:"round"})]}),(0,e.jsx)("h1",{id:"receipt-title",ref:a,tabIndex:-1,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsxs)("p",{className:"pay-paid",children:["\u5DF2\u4ED8 ",r(f)]}),(0,e.jsxs)("dl",{className:"pay-order",children:[(0,e.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("dd",{children:t})]})]})}function p(){let[t,a]=(0,i.useState)(!1),[n]=(0,i.useState)(v),d=(0,i.useRef)(null),s=(0,i.useRef)(null);return(0,e.jsxs)("main",{className:"pay-page",children:[(0,e.jsx)("style",{children:x}),(0,e.jsx)(u,{type:"vertical",palette:"ocean",revealed:t,source:d,onFinish:b=>{b&&s.current?.focus({preventScroll:!0})},revealedContent:(0,e.jsx)(k,{orderNumber:n,titleRef:s,inactive:!t}),overlay:(0,e.jsx)("button",{ref:d,type:"button","data-testid":"go",className:t?"pay-button is-paid":"pay-button",onClick:()=>a(!0),children:"\u78BA\u8A8D\u4ED8\u6B3E"}),style:{position:"relative",width:"100%",borderRadius:24,overflow:"hidden",background:"#fff",boxShadow:"0 20px 48px -20px rgba(14, 71, 87, 0.35)"},children:(0,e.jsx)(w,{inactive:t})})]})}(0,g.createRoot)(document.getElementById("root")).render(y.default.createElement(p));
