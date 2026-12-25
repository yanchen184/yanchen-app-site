import{a as c,d as p}from"./c-BORD4HDR.js";import{b as v}from"./c-57MNAJFG.js";import{a as l,b as d}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var u=r(l(),1),g=r(v(),1);var t=r(l(),1);var e=r(d(),1),y=["\u7121\u9650\u5C08\u6848\u6578\u91CF","100 GB \u96F2\u7AEF\u7A7A\u9593","\u512A\u5148\u5BA2\u670D\u652F\u63F4"],k=`
  *, *::before, *::after { box-sizing: border-box; }

  html { color-scheme: dark; }

  body {
    margin: 0;
    background: #0c0d0e;
  }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px;
    color: #f1f2f3;
    font-family: system-ui, -apple-system, "PingFang TC", "Noto Sans TC",
      "Microsoft JhengHei", sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .card {
    width: 100%;
    max-width: 360px;
    padding: 32px;
    border-radius: 28px;
    background: #151618;
    border: 1px solid #242629;
  }

  .plan {
    margin: 0;
    font-size: 20px;
    line-height: 1.4;
    font-weight: 600;
  }

  .price {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 8px;
    margin: 12px 0 0;
  }

  .amount {
    font-size: 48px;
    line-height: 1.1;
    font-weight: 600;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
  }

  .period {
    font-size: 15px;
    color: #a3a7ad;
  }

  .features {
    list-style: none;
    margin: 28px 0 32px;
    padding: 0;
    display: grid;
    gap: 14px;
  }

  .features li {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 16px;
    line-height: 1.5;
    color: #dcdee1;
  }

  .features svg {
    flex: none;
    color: #a3a7ad;
  }

  .metal {
    width: 100%;
    border-radius: 999px;
  }

  /* MetalFx \u6703\u6574\u7406\u6309\u9215\u672C\u8EAB\u7684\u5916\u6846\uFF0C\u6240\u4EE5\u7126\u9EDE\u6846\u756B\u5728\u5916\u5C64 */
  .metal:has(.go:focus-visible) {
    outline: 2px solid #f1f2f3;
    outline-offset: 5px;
  }

  .go {
    appearance: none;
    width: 100%;
    min-height: 54px;
    padding: 0 24px;
    border: 0;
    border-radius: 999px;
    background: #1b1d1f;
    color: #f7f7f8;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 160ms ease;
  }

  .go:focus-visible { outline: none; }

  .go-label {
    display: inline-block;
    transition: transform 160ms ease;
  }

  @media (hover: hover) {
    .go:hover { background: #232628; }
  }

  .go:active { background: #131415; }
  .go:active .go-label { transform: scale(0.97); }

  @media (prefers-reduced-motion: reduce) {
    .go, .go-label { transition: none; }
    .go:active .go-label { transform: none; }
  }
`,m="(prefers-reduced-motion: reduce)";function w(){let[o,a]=(0,t.useState)(()=>window.matchMedia(m).matches);return(0,t.useEffect)(()=>{let n=window.matchMedia(m),i=()=>a(n.matches);return n.addEventListener("change",i),()=>n.removeEventListener("change",i)},[]),o}function N({children:o,reducedMotion:a,...n}){let i=(0,t.useRef)(null),f=(0,t.useRef)(null),[h,b]=(0,t.useState)(!1);return p(a?f:i),(0,t.useEffect)(()=>{if(!a)return;let x=setTimeout(()=>b(!0),500);return()=>clearTimeout(x)},[a]),(0,e.jsx)(c,{ref:i,className:"metal",style:{width:"100%"},variant:"button",preset:"chromatic",theme:"dark",strength:1,paused:h,children:(0,e.jsx)("button",{type:"button",className:"go",...n,children:(0,e.jsx)("span",{className:"go-label",children:o})})})}function M(){return(0,e.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 18 18",fill:"none","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M3.5 9.5 7.25 13 14.5 5.25",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})})}function s({onUpgrade:o}){let a=w();return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:k}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"card","aria-labelledby":"plan-name",children:[(0,e.jsx)("h1",{className:"plan",id:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("p",{className:"price",children:[(0,e.jsx)("span",{className:"amount",children:"NT$300"}),(0,e.jsx)("span",{className:"period",children:"\uFF0F\u6BCF\u6708"})]}),(0,e.jsx)("ul",{className:"features",children:y.map(n=>(0,e.jsxs)("li",{children:[(0,e.jsx)(M,{}),n]},n))}),(0,e.jsx)(N,{reducedMotion:a,"data-testid":"go",onClick:()=>o?.(),children:"\u5347\u7D1A Pro"},a?"still":"moving")]})})]})}(0,g.createRoot)(document.getElementById("root")).render(u.default.createElement(s));
