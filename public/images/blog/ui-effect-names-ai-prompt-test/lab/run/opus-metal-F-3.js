import{a as c}from"./c-BORD4HDR.js";import{b as u}from"./c-57MNAJFG.js";import{a as p,b as d}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var m=n(p(),1),f=n(u(),1);var o=n(p(),1),e=n(d(),1),g=["\u7121\u9650\u5C08\u6848\u6578\u91CF","\u5B8C\u6574\u7684\u6578\u64DA\u5206\u6790\u5831\u8868","\u512A\u5148\u5BA2\u670D\u652F\u63F4"],l="(prefers-reduced-motion: reduce)",x=`
  html { color-scheme: dark; }

  body {
    margin: 0;
    background: #111214;
  }

  .page {
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 16px;
    background: #111214;
    color: #f1f1ef;
    font-family: system-ui, -apple-system, "PingFang TC", "Noto Sans TC",
      "Microsoft JhengHei", sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .plan {
    --content: min(296px, calc(100vw - 82px));
    box-sizing: content-box;
    width: var(--content);
    padding: 32px;
    border: 1px solid #2c2e32;
    border-radius: 24px;
    background: #1a1b1e;
  }

  .plan h1 {
    margin: 0;
    font-size: 18px;
    line-height: 1.4;
    font-weight: 600;
  }

  .price {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 10px;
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
    color: #a9abb0;
    font-size: 16px;
  }

  .features {
    display: grid;
    gap: 14px;
    margin: 28px 0 32px;
    padding: 28px 0 0;
    border-top: 1px solid #2c2e32;
    list-style: none;
  }

  .features li {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    color: #dcdddf;
    font-size: 16px;
    line-height: 1.5;
  }

  .features svg {
    flex: none;
    width: 18px;
    height: 18px;
    margin-top: 3px;
    color: #a9abb0;
  }

  .cta {
    display: flex;
    width: var(--content);
    border-radius: 999px;
    transition: transform 140ms ease-out;
  }

  .cta:active { transform: scale(0.98); }

  /* MetalFx \u6703\u79FB\u9664\u5B50\u5143\u7D20\u7684 outline\uFF0C\u56E0\u6B64\u7126\u9EDE\u6846\u756B\u5728\u5916\u5C64 */
  .cta:has(:focus-visible) {
    outline: 2px solid #f1f1ef;
    outline-offset: 5px;
  }

  .cta button {
    box-sizing: border-box;
    width: var(--content);
    height: 52px;
    margin: 0;
    padding: 0 24px;
    border: 0;
    border-radius: 999px;
    background: #272727;
    color: #ffffff;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  @media (max-width: 359px) {
    .plan {
      --content: calc(100vw - 74px);
      padding: 28px 20px;
    }
    .amount { font-size: 42px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .cta { transition: none; }
    .cta:active { transform: none; }
  }
`;function h(){let[i,a]=(0,o.useState)(()=>window.matchMedia(l).matches);return(0,o.useEffect)(()=>{let t=window.matchMedia(l),s=()=>a(t.matches);return t.addEventListener("change",s),()=>t.removeEventListener("change",s)},[]),i}function b(){return(0,e.jsx)("svg",{viewBox:"0 0 18 18",fill:"none","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M3.5 9.5 7.25 13.25 14.5 5.5",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})})}function r({onUpgrade:i}){let a=h();return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:x}),(0,e.jsxs)("section",{className:"plan","aria-labelledby":"plan-name",children:[(0,e.jsx)("h1",{id:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("p",{className:"price",children:[(0,e.jsx)("span",{className:"amount",children:"NT$300"}),(0,e.jsx)("span",{className:"period",children:"/ \u6BCF\u6708"})]}),(0,e.jsx)("ul",{className:"features",children:g.map(t=>(0,e.jsxs)("li",{children:[(0,e.jsx)(b,{}),(0,e.jsx)("span",{children:t})]},t))}),(0,e.jsx)("div",{className:"cta",children:(0,e.jsx)(c,{variant:"button",preset:"chromatic",theme:"dark",strength:.9,paused:a,disableGlow:a,children:(0,e.jsx)("button",{type:"button","data-testid":"go",onClick:()=>i?.(),children:"\u5347\u7D1A Pro"})})})]})]})}(0,f.createRoot)(document.getElementById("root")).render(m.default.createElement(r));
