import{a as f}from"./c-WPLBAH2Q.js";import{b}from"./c-57MNAJFG.js";import{a as l,b as c}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var y=n(l(),1),h=n(b(),1);var o=n(l(),1);var e=n(c(),1),r={id:"CB-20261225-0480",items:[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}]},x=r.items.reduce((t,a)=>t+a.price,0),u=t=>`NT$${t.toLocaleString("en-US")}`,v=`
  *, *::before, *::after { box-sizing: border-box; }

  body { margin: 0; }

  .pay-page {
    --ink: #16231d;
    --muted: #5b6962;
    --line: #dde4e0;
    --surface: #ffffff;
    --accent: #14523a;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 16px;
    background: #e6ece9;
    color: var(--ink);
    font-family: system-ui, -apple-system, "PingFang TC", "Noto Sans TC",
      "Microsoft JhengHei", sans-serif;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  .pay-shell { width: 100%; max-width: 400px; }

  .pay-card {
    box-shadow: 0 1px 2px rgb(22 35 29 / 0.06),
      0 20px 48px -16px rgb(22 35 29 / 0.22);
  }

  .pay-view {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-height: 408px;
    padding: 32px 28px 28px;
    background: var(--surface);
  }

  /* \u70BA\u758A\u5728\u4E0A\u5C64\u7684\u6309\u9215\u9810\u7559\u4F4D\u7F6E */
  .pay-view--review { padding-bottom: 112px; }

  .pay-title {
    margin: 0;
    font-size: 26px;
    font-weight: 700;
    line-height: 1.3;
  }

  .pay-title:focus { outline: none; }

  .pay-rows { margin: 24px 0 0; }

  .pay-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    padding: 8px 0;
  }

  .pay-row dt { color: var(--muted); }

  .pay-row dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .pay-total {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    margin: auto 0 0;
    padding-top: 20px;
    border-top: 1px solid var(--line);
    font-weight: 600;
  }

  .pay-total strong {
    font-size: 28px;
    font-weight: 700;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .pay-check {
    display: block;
    width: 52px;
    height: 52px;
    margin-bottom: 20px;
  }

  .pay-order { margin: 24px 0; }
  .pay-order dt { color: var(--muted); font-size: 14px; }

  .pay-order dd {
    margin: 2px 0 0;
    font-size: 18px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }

  .pay-button {
    position: absolute;
    right: 28px;
    bottom: 28px;
    left: 28px;
    height: 56px;
    border: 0;
    border-radius: 14px;
    background: var(--accent);
    color: #ffffff;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    pointer-events: auto;
    touch-action: manipulation;
    transition: background-color 160ms ease, opacity 220ms ease,
      transform 160ms ease;
  }

  .pay-button:hover { background: #0e412d; }
  .pay-button:active { transform: scale(0.985); }

  .pay-button:focus-visible {
    outline: 3px solid #58a983;
    outline-offset: 3px;
  }

  .pay-button[data-state="sent"],
  .pay-button[data-state="done"] {
    opacity: 0;
    pointer-events: none;
  }

  .pay-button[data-state="done"] { visibility: hidden; }

  @media (prefers-reduced-motion: reduce) {
    .pay-button { transition: none; }
    .pay-button:active { transform: none; }
  }
`;function m({label:t}){return(0,e.jsxs)("p",{className:"pay-total",children:[(0,e.jsx)("span",{children:t}),(0,e.jsx)("strong",{children:u(x)})]})}function w({hidden:t}){return(0,e.jsxs)("section",{className:"pay-view pay-view--review","aria-labelledby":"review-title",inert:t,children:[(0,e.jsx)("h1",{className:"pay-title",id:"review-title",children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsx)("dl",{className:"pay-rows",children:r.items.map(a=>(0,e.jsxs)("div",{className:"pay-row",children:[(0,e.jsx)("dt",{children:a.name}),(0,e.jsx)("dd",{children:u(a.price)})]},a.name))}),(0,e.jsx)(m,{label:"\u5408\u8A08"})]})}function k({hidden:t,titleRef:a}){return(0,e.jsxs)("section",{className:"pay-view","aria-labelledby":"receipt-title",inert:t,children:[(0,e.jsxs)("svg",{className:"pay-check",width:"52",height:"52",viewBox:"0 0 52 52",fill:"none","aria-hidden":"true",children:[(0,e.jsx)("circle",{cx:"26",cy:"26",r:"26",fill:"#14523a"}),(0,e.jsx)("path",{d:"M16 26.8l6.8 6.8L36.4 20",stroke:"#ffffff",strokeWidth:"3.5",strokeLinecap:"round",strokeLinejoin:"round"})]}),(0,e.jsx)("h1",{className:"pay-title",id:"receipt-title",ref:a,tabIndex:-1,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsxs)("dl",{className:"pay-order",children:[(0,e.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("dd",{children:r.id})]}),(0,e.jsx)(m,{label:"\u5408\u8A08"})]})}function s(){let[t,a]=(0,o.useState)("review"),p=(0,o.useRef)(null),d=(0,o.useRef)(null),i=t!=="review";return(0,e.jsxs)("main",{className:"pay-page",children:[(0,e.jsx)("style",{children:v}),(0,e.jsx)("div",{className:"pay-shell",children:(0,e.jsx)(f,{className:"pay-card",type:"vertical",palette:"colorful",appearance:"light",revealed:i,source:p,onFinish:g=>{g&&(d.current?.focus({preventScroll:!0}),a("done"))},revealedContent:(0,e.jsx)(k,{hidden:!i,titleRef:d}),overlay:(0,e.jsx)("button",{ref:p,type:"button",className:"pay-button","data-testid":"go","data-state":t,"aria-disabled":i,onClick:()=>{i||a("sent")},children:"\u78BA\u8A8D\u4ED8\u6B3E"}),style:{width:"100%",borderRadius:28,overflow:"hidden",background:"#ffffff"},children:(0,e.jsx)(w,{hidden:i})})})]})}(0,h.createRoot)(document.getElementById("root")).render(y.default.createElement(s));
