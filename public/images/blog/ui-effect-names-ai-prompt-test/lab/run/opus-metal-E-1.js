import{a as s}from"./c-BORD4HDR.js";import{b as g}from"./c-57MNAJFG.js";import{a as r,b as p}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var c=n(r(),1),m=n(g(),1);var d=n(r(),1);var e=n(p(),1),f=["\u5C08\u6848\u6578\u91CF\u7121\u4E0A\u9650","\u4FDD\u7559 90 \u5929\u7248\u672C\u7D00\u9304","\u5BA2\u670D\u512A\u5148\u56DE\u8986"],l="(prefers-reduced-motion: reduce)";function u(t){let a=window.matchMedia(l);return a.addEventListener("change",t),()=>a.removeEventListener("change",t)}function h(){return(0,d.useSyncExternalStore)(u,()=>window.matchMedia(l).matches,()=>!1)}var x=`
  :root {
    color-scheme: dark;
  }

  body {
    margin: 0;
    background: #0c0d0e;
  }

  .page,
  .page * {
    box-sizing: border-box;
  }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px;
    color: #f1f2f3;
    font-family: system-ui, -apple-system, "Segoe UI", "PingFang TC",
      "Microsoft JhengHei", "Noto Sans TC", sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .plan {
    width: 100%;
    max-width: 360px;
    padding: 32px;
    background: #151618;
    border: 1px solid #26282b;
    border-radius: 24px;
  }

  .plan-name {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.4;
  }

  .plan-price {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 10px;
    margin: 20px 0 0;
  }

  .plan-period {
    color: #a3a7ad;
    font-size: 16px;
  }

  .plan-amount {
    font-size: 48px;
    font-weight: 600;
    line-height: 1.1;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
  }

  .plan-features {
    display: grid;
    gap: 14px;
    margin: 28px 0 32px;
    padding: 28px 0 0;
    border-top: 1px solid #26282b;
    list-style: none;
  }

  .plan-features li {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    color: #d5d7da;
    font-size: 16px;
    line-height: 1.5;
  }

  .plan-features svg {
    flex: none;
    width: 18px;
    height: 18px;
    margin-top: 3px;
    color: #a3a7ad;
  }

  .plan-button {
    width: 100%;
    min-height: 52px;
    margin: 0;
    padding: 12px 24px;
    border: 0;
    border-radius: 999px;
    background: #0c0d0e;
    color: #ffffff;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.5;
    cursor: pointer;
    transition: background-color 160ms ease;
    -webkit-tap-highlight-color: transparent;
  }

  @media (hover: hover) {
    .plan-button:hover {
      background: #1d1f22;
    }
  }

  .plan-button:active {
    background: #292c30;
  }

  .plan-button:focus-visible {
    outline: 2px solid #ffffff;
    outline-offset: 5px;
  }

  @media (max-width: 359px) {
    .page {
      padding: 16px;
    }

    .plan {
      padding: 24px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .plan-button {
      transition: none;
    }
  }
`;function b(){return(0,e.jsx)("svg",{viewBox:"0 0 18 18",fill:"none","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M3.5 9.5 7.25 13.25 14.5 5.25",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})})}function o({onUpgrade:t}){let a=h();return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:x}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"plan","aria-labelledby":"plan-name",children:[(0,e.jsx)("h1",{className:"plan-name",id:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("p",{className:"plan-price",children:[(0,e.jsx)("span",{className:"plan-period",children:"\u6BCF\u6708"}),(0,e.jsx)("span",{className:"plan-amount",children:"NT$300"})]}),(0,e.jsx)("ul",{className:"plan-features",children:f.map(i=>(0,e.jsxs)("li",{children:[(0,e.jsx)(b,{}),(0,e.jsx)("span",{children:i})]},i))}),(0,e.jsx)(s,{preset:"chromatic",variant:"button",theme:"dark",strength:1,paused:a,style:{width:"100%"},children:(0,e.jsx)("button",{type:"button",className:"plan-button","data-testid":"go",onClick:()=>t?.(),children:"\u5347\u7D1A Pro"})})]})})]})}(0,m.createRoot)(document.getElementById("root")).render(c.default.createElement(o));
