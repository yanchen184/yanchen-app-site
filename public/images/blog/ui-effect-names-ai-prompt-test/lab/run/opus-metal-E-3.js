import{a as l}from"./c-BORD4HDR.js";import{b as g}from"./c-57MNAJFG.js";import{a as d,b as c}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var u=a(d(),1),m=a(g(),1);var n=a(d(),1);var e=a(c(),1),f=["\u5C08\u6848\u6578\u91CF\u7121\u4E0A\u9650","\u5B8C\u6574\u7248\u672C\u7D00\u9304\uFF0C\u96A8\u6642\u9084\u539F","\u5BA2\u670D\u512A\u5148\u56DE\u8986"],h=`
  *, *::before, *::after { box-sizing: border-box; }

  html { color-scheme: dark; }

  body { margin: 0; background: #131416; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 32px 20px;
    background: #131416;
    color: #f0f1f2;
    font-family: system-ui, -apple-system, "PingFang TC", "Noto Sans TC",
      "Microsoft JhengHei", sans-serif;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  .card {
    width: 100%;
    max-width: 368px;
    padding: 32px;
    border-radius: 28px;
    background: #1c1e21;
    box-shadow:
      inset 0 0 0 1px rgb(255 255 255 / 0.06),
      0 24px 48px -24px rgb(0 0 0 / 0.6);
  }

  .plan {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.3;
  }

  .price {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 8px;
    margin: 12px 0 0;
    color: #a6abb2;
    font-size: 15px;
  }

  .amount {
    color: #f0f1f2;
    font-size: 48px;
    font-weight: 600;
    line-height: 1.1;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
  }

  .features {
    display: grid;
    gap: 14px;
    margin: 28px 0 32px;
    padding: 0;
    list-style: none;
    font-size: 16px;
    color: #d6d9dd;
  }

  .features li {
    display: grid;
    grid-template-columns: 18px 1fr;
    gap: 12px;
  }

  .features svg {
    width: 18px;
    height: 18px;
    margin-top: 3px;
    color: #a6abb2;
  }

  .upgrade {
    display: block;
    width: 100%;
    min-height: 52px;
    margin: 0;
    padding: 12px 24px;
    border: 0;
    border-radius: 999px;
    background: #0b0c0d;
    color: #fff;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 150ms ease-out;
  }

  @media (hover: hover) {
    .upgrade:hover { background: #17191b; }
  }

  .upgrade:active { background: #24272a; }

  .upgrade:focus-visible {
    outline: 2px solid #f0f1f2;
    outline-offset: 4px;
  }

  .status {
    min-height: 21px;
    margin: 16px 0 0;
    color: #a6abb2;
    font-size: 14px;
    text-align: center;
  }

  @media (max-width: 360px) {
    .card { padding: 24px; }
    .amount { font-size: 42px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .upgrade { transition: none; }
  }
`;function x(){let[r,i]=(0,n.useState)(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);return(0,n.useEffect)(()=>{let t=window.matchMedia("(prefers-reduced-motion: reduce)"),o=()=>i(t.matches);return t.addEventListener("change",o),()=>t.removeEventListener("change",o)},[]),r}function b(){return(0,e.jsx)("svg",{viewBox:"0 0 18 18",fill:"none","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M3.5 9.5 7 13l7.5-8",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})})}function s(){let r=x(),[i,t]=(0,n.useState)(!1),o=()=>t(!0);return(0,e.jsxs)("main",{className:"page",lang:"zh-Hant",children:[(0,e.jsx)("style",{children:h}),(0,e.jsxs)("section",{className:"card","aria-labelledby":"plan-name",children:[(0,e.jsx)("h1",{className:"plan",id:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("p",{className:"price",children:[(0,e.jsx)("span",{className:"amount",children:"NT$300"}),(0,e.jsx)("span",{children:"\uFF0F\u6708"})]}),(0,e.jsx)("ul",{className:"features",children:f.map(p=>(0,e.jsxs)("li",{children:[(0,e.jsx)(b,{}),(0,e.jsx)("span",{children:p})]},p))}),(0,e.jsx)(l,{preset:"chromatic",variant:"button",theme:"dark",strength:1,paused:r,style:{width:"100%"},children:(0,e.jsx)("button",{type:"button",className:"upgrade","data-testid":"go",onClick:o,children:"\u5347\u7D1A Pro"})}),(0,e.jsx)("p",{className:"status",role:"status",children:i?"\u5DF2\u9078\u64C7 Pro \u65B9\u6848":""})]})]})}(0,m.createRoot)(document.getElementById("root")).render(u.default.createElement(s));
