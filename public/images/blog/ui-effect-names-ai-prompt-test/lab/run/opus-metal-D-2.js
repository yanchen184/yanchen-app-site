import{a as c,d as u}from"./c-BORD4HDR.js";import{b as x}from"./c-57MNAJFG.js";import{a as l,b as d}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var m=r(l(),1),f=r(x(),1);var n=r(l(),1);var e=r(d(),1),w=["\u5C08\u6848\u6578\u91CF\u7121\u4E0A\u9650","\u4FDD\u7559 90 \u5929\u7248\u672C\u7D00\u9304","\u5BA2\u670D\u512A\u5148\u56DE\u8986"],v=`
  body { margin: 0; background: #10151a; }

  .plan-page {
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: #10151a;
    color: #edf1f3;
    color-scheme: dark;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .plan-card {
    box-sizing: border-box;
    width: 100%;
    max-width: 360px;
    padding: 32px;
    border-radius: 28px;
    background: #1a2127;
    box-shadow: 0 24px 56px -24px rgb(3 7 10 / .7);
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

  .plan-amount {
    font-size: 48px;
    font-weight: 600;
    line-height: 1.1;
    letter-spacing: -.03em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .plan-period { color: #a5b1b9; font-size: 16px; }

  .plan-features {
    display: grid;
    gap: 14px;
    margin: 28px 0 32px;
    padding: 0;
    list-style: none;
    font-size: 16px;
    line-height: 1.5;
    color: #d5dce0;
  }

  .plan-features li {
    display: grid;
    grid-template-columns: 18px 1fr;
    gap: 12px;
  }

  .plan-features svg { margin-top: 3px; color: #a5b1b9; }

  .plan-action { border-radius: 999px; }

  /* MetalFx \u6703\u79FB\u9664\u6309\u9215\u672C\u8EAB\u7684 outline\uFF0C\u6240\u4EE5\u7126\u9EDE\u6846\u756B\u5728\u5916\u5C64 */
  .plan-action:has(:focus-visible) {
    outline: 2px solid #edf1f3;
    outline-offset: 5px;
  }

  .plan-button {
    box-sizing: border-box;
    width: 100%;
    min-height: 54px;
    padding: 12px 24px;
    border: 0;
    border-radius: 999px;
    background: #0b0f12;
    color: #f5f8f9;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color .18s ease;
  }

  .plan-button span {
    display: inline-block;
    transition: transform .18s cubic-bezier(.2, .8, .2, 1);
  }

  @media (hover: hover) {
    .plan-button:hover { background: #141a1f; }
  }

  .plan-button:active { background: #07090b; }
  .plan-button:active span { transform: scale(.97); }

  @media (max-width: 360px) {
    .plan-page { padding: 16px; }
    .plan-card { padding: 24px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .plan-button, .plan-button span { transition: none; }
    .plan-button:active span { transform: none; }
  }
`;function k(){let[o,t]=(0,n.useState)(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);return(0,n.useEffect)(()=>{let a=window.matchMedia("(prefers-reduced-motion: reduce)"),i=()=>t(a.matches);return a.addEventListener("change",i),()=>a.removeEventListener("change",i)},[]),o}function y({children:o,reducedMotion:t,...a}){let i=(0,n.useRef)(null),g=(0,n.useRef)(null),[h,p]=(0,n.useState)(!1);return u(t?g:i),(0,n.useEffect)(()=>{if(!t){p(!1);return}let b=setTimeout(()=>p(!0),400);return()=>clearTimeout(b)},[t]),(0,e.jsx)("div",{className:"plan-action",children:(0,e.jsx)(c,{ref:i,variant:"button",preset:"chromatic",theme:"dark",strength:1,innerShadow:!0,paused:h,style:{width:"100%"},children:(0,e.jsx)("button",{type:"button",className:"plan-button",...a,children:(0,e.jsx)("span",{children:o})})})})}function s({onUpgrade:o}){let t=k();return(0,e.jsxs)("main",{className:"plan-page",children:[(0,e.jsx)("style",{children:v}),(0,e.jsxs)("section",{className:"plan-card","aria-labelledby":"plan-name",children:[(0,e.jsx)("h1",{className:"plan-name",id:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("p",{className:"plan-price",children:[(0,e.jsx)("span",{className:"plan-amount",children:"NT$300"}),(0,e.jsx)("span",{className:"plan-period",children:"\uFF0F\u6708"})]}),(0,e.jsx)("ul",{className:"plan-features",children:w.map(a=>(0,e.jsxs)("li",{children:[(0,e.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 18 18",fill:"none","aria-hidden":"true",children:(0,e.jsx)("path",{d:"m3.5 9.5 3.5 3.5 7.5-8",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})}),(0,e.jsx)("span",{children:a})]},a))}),(0,e.jsx)(y,{"data-testid":"go",reducedMotion:t,onClick:()=>o?.(),children:"\u5347\u7D1A Pro"})]})]})}(0,f.createRoot)(document.getElementById("root")).render(m.default.createElement(s));
