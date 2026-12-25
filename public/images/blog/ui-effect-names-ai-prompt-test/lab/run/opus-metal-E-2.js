import{a as d}from"./c-BORD4HDR.js";import{b as u}from"./c-57MNAJFG.js";import{a as s,b as l}from"./c-K5K75P3W.js";import{b as t}from"./c-427Z5ASM.js";var c=t(s(),1),m=t(u(),1);var r=t(s(),1);var e=t(l(),1),g=[{name:"\u5C08\u6848\u6578\u91CF",value:"\u4E0D\u9650"},{name:"\u7248\u672C\u7D00\u9304",value:"\u4FDD\u7559 90 \u5929"},{name:"\u5BA2\u670D\u652F\u63F4",value:"\u512A\u5148\u56DE\u8986"}],f=`
  *, *::before, *::after { box-sizing: border-box; }

  html { color-scheme: dark; }

  body {
    margin: 0;
    background: #17181a;
  }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 16px;
    background: #17181a;
    color: #f1f1ef;
    font-family: system-ui, -apple-system, "PingFang TC", "Noto Sans TC",
      "Microsoft JhengHei", sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .plan {
    width: 100%;
    max-width: 376px;
    padding: 32px;
    border-radius: 28px;
    background: #202124;
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.07),
      0 24px 56px -24px rgba(0, 0, 0, 0.6);
  }

  .plan-name {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.4;
  }

  .plan-price {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 8px;
    margin: 20px 0 28px;
    line-height: 1;
  }

  .plan-amount {
    font-size: 52px;
    font-weight: 600;
    letter-spacing: -0.035em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .plan-currency {
    margin-right: 6px;
    font-size: 24px;
    font-weight: 500;
    letter-spacing: 0;
  }

  .plan-period {
    color: #a9abae;
    font-size: 15px;
  }

  .plan-features {
    margin: 0 0 32px;
    padding: 0;
    list-style: none;
  }

  .plan-features li {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding: 14px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    font-size: 15px;
    line-height: 1.5;
  }

  .plan-features li:last-child {
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  .feature-name { color: #a9abae; }

  .feature-value {
    font-weight: 500;
    text-align: right;
  }

  .upgrade {
    display: block;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0 24px;
    border: 0;
    border-radius: 999px;
    background: #0d0e0f;
    color: #f7f7f5;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 160ms ease, color 160ms ease;
  }

  @media (hover: hover) {
    .upgrade:hover { background: #18191b; }
  }

  .upgrade:active {
    background: #050506;
    color: #cfcfcc;
  }

  .upgrade:focus-visible {
    outline: 2px solid #f7f7f5;
    outline-offset: 5px;
  }

  @media (max-width: 360px) {
    .plan { padding: 24px; }
    .plan-amount { font-size: 44px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .upgrade { transition: none; }
  }
`;function h(){let[o,i]=(0,r.useState)(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);return(0,r.useEffect)(()=>{let a=window.matchMedia("(prefers-reduced-motion: reduce)"),n=()=>i(a.matches);return a.addEventListener("change",n),()=>a.removeEventListener("change",n)},[]),o}function p({onUpgrade:o}){let i=h();return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:f}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"plan","aria-labelledby":"plan-name",children:[(0,e.jsx)("h1",{className:"plan-name",id:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("p",{className:"plan-price",children:[(0,e.jsxs)("span",{className:"plan-amount",children:[(0,e.jsx)("span",{className:"plan-currency",children:"NT$"}),"300"]}),(0,e.jsx)("span",{className:"plan-period",children:"\uFF0F\u6BCF\u6708"})]}),(0,e.jsx)("ul",{className:"plan-features",children:g.map(({name:a,value:n})=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"feature-name",children:a}),(0,e.jsx)("span",{className:"feature-value",children:n})]},a))}),(0,e.jsx)(d,{preset:"chromatic",variant:"button",theme:"dark",strength:1,paused:i,style:{width:"100%",height:52},children:(0,e.jsx)("button",{type:"button",className:"upgrade","data-testid":"go",onClick:()=>o?.(),children:"\u5347\u7D1A Pro"})})]})})]})}(0,m.createRoot)(document.getElementById("root")).render(c.default.createElement(p));
