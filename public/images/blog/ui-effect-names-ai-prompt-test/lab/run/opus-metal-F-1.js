import{a as d}from"./c-BORD4HDR.js";import{b as g}from"./c-57MNAJFG.js";import{a as p,b as l}from"./c-K5K75P3W.js";import{b as t}from"./c-427Z5ASM.js";var m=t(p(),1),u=t(g(),1);var o=t(p(),1);var e=t(l(),1),f=["\u5C08\u6848\u6578\u91CF\u7121\u4E0A\u9650","\u5B8C\u6574\u6578\u64DA\u5206\u6790\u8207\u532F\u51FA","\u512A\u5148\u5BA2\u670D\u652F\u63F4"],h=`
  :root { color-scheme: dark; }

  body {
    margin: 0;
    background: #101011;
  }

  .page {
    --card-w: min(360px, calc(100vw - 40px));
    --card-pad: 28px;
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 32px 20px;
    color: #f1f1f2;
    font-family: system-ui, -apple-system, "Segoe UI", "PingFang TC",
      "Microsoft JhengHei", "Noto Sans TC", sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .plan {
    box-sizing: border-box;
    width: var(--card-w);
    padding: var(--card-pad);
    border-radius: 28px;
    background: #19191b;
    box-shadow:
      inset 0 0 0 1px rgb(255 255 255 / 0.06),
      0 24px 48px -24px rgb(0 0 0 / 0.7);
  }

  .plan__name {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    line-height: 1.4;
  }

  .plan__price {
    display: flex;
    align-items: baseline;
    gap: 10px;
    margin: 20px 0 0;
    white-space: nowrap;
  }

  .plan__period {
    font-size: 15px;
    color: #a5a5ab;
  }

  .plan__amount {
    font-size: 48px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
  }

  .plan__features {
    display: grid;
    gap: 14px;
    margin: 28px 0 32px;
    padding: 0;
    list-style: none;
  }

  .plan__features li {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    font-size: 15px;
    line-height: 1.5;
    color: #d6d6da;
  }

  .plan__features svg {
    flex: none;
    margin-top: 3px;
    color: #a5a5ab;
  }

  /* MetalFx \u6703\u79FB\u9664\u5B50\u5143\u7D20\u7684 outline\uFF0C\u56E0\u6B64\u7126\u9EDE\u6846\u756B\u5728\u5916\u5C64 */
  .plan__cta {
    display: flex;
    border-radius: 999px;
    transition: transform 160ms ease-out;
  }

  .plan__cta:has(button:active) {
    transform: scale(0.98);
  }

  .plan__cta:has(button:focus-visible) {
    outline: 2px solid #f1f1f2;
    outline-offset: 4px;
  }

  /* \u5916\u6846\u5C3A\u5BF8\u8DDF\u8457\u6309\u9215\u8D70\uFF0C\u6240\u4EE5\u6309\u9215\u9700\u8981\u660E\u78BA\u7684\u5BEC\u9AD8 */
  .plan__button {
    box-sizing: border-box;
    width: calc(var(--card-w) - var(--card-pad) * 2);
    height: 52px;
    padding: 0 24px;
    border: 0;
    border-radius: 999px;
    background: #29292c;
    color: #fff;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  @media (prefers-reduced-motion: reduce) {
    .plan__cta { transition: none; }
    .plan__cta:has(button:active) { transform: none; }
  }
`,c="(prefers-reduced-motion: reduce)";function x(){let[i,n]=(0,o.useState)(()=>window.matchMedia(c).matches);return(0,o.useEffect)(()=>{let a=window.matchMedia(c),s=()=>n(a.matches);return a.addEventListener("change",s),()=>a.removeEventListener("change",s)},[]),i}function b(){return(0,e.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M3 8.5 6.5 12 13 4.5",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})})}function r({onUpgrade:i}){let n=x();return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:h}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"plan","aria-labelledby":"plan-name",children:[(0,e.jsx)("h1",{className:"plan__name",id:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("p",{className:"plan__price",children:[(0,e.jsx)("span",{className:"plan__period",children:"\u6BCF\u6708"}),(0,e.jsx)("span",{className:"plan__amount",children:"NT$300"})]}),(0,e.jsx)("ul",{className:"plan__features",children:f.map(a=>(0,e.jsxs)("li",{children:[(0,e.jsx)(b,{}),(0,e.jsx)("span",{children:a})]},a))}),(0,e.jsx)("div",{className:"plan__cta",children:(0,e.jsx)(d,{variant:"button",preset:"chromatic",theme:"dark",strength:1,paused:n,disableGlow:n,style:{background:"#29292c"},children:(0,e.jsx)("button",{type:"button",className:"plan__button","data-testid":"go",onClick:()=>i?.(),children:"\u5347\u7D1A Pro"})})})]})})]})}(0,u.createRoot)(document.getElementById("root")).render(m.default.createElement(r));
