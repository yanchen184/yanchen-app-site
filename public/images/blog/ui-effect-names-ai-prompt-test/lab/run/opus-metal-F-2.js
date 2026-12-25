import{a as c,d}from"./c-BORD4HDR.js";import{b as g}from"./c-57MNAJFG.js";import{a as p,b as l}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var u=r(p(),1),f=r(g(),1);var t=r(p(),1);var e=r(l(),1),h=["\u5C08\u6848\u6578\u91CF\u4E0D\u8A2D\u9650","\u9032\u968E\u6578\u64DA\u5206\u6790","\u512A\u5148\u5BA2\u670D\u652F\u63F4"],m="(prefers-reduced-motion: reduce)",x=`
  :root { color-scheme: dark; }
  body { margin: 0; background: #101112; }

  .page {
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100svh;
    display: grid;
    place-items: center;
    padding: 24px 16px;
    background: #101112;
    color: #f1f2f3;
    font-family: system-ui, -apple-system, "Segoe UI", "PingFang TC",
      "Noto Sans TC", "Microsoft JhengHei", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page *, .page *::before, .page *::after { box-sizing: border-box; }

  .plan {
    width: 100%;
    max-width: 368px;
    padding: 32px;
    border-radius: 28px;
    background: #191a1c;
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.07),
      0 24px 48px -24px rgba(0, 0, 0, 0.7);
  }

  .plan-name {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    line-height: 1.4;
  }

  .plan-price {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 8px;
    margin: 20px 0 0;
  }
  .plan-amount {
    font-size: 52px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.035em;
    font-variant-numeric: tabular-nums;
  }
  .plan-currency {
    margin-right: 4px;
    font-size: 24px;
    font-weight: 500;
    letter-spacing: 0;
  }
  .plan-period { font-size: 15px; color: #a3a7ac; }

  .plan-features {
    display: grid;
    gap: 14px;
    margin: 28px 0 32px;
    padding: 28px 0 0;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    list-style: none;
  }
  .plan-features li {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 16px;
    line-height: 1.5;
    color: #d9dbde;
  }
  .plan-features svg { flex: none; color: #a3a7ac; }

  .cta {
    border-radius: 999px;
    transition: transform 160ms ease-out;
  }
  .cta:active { transform: scale(0.98); }
  /* MetalFx \u6703\u79FB\u9664\u6309\u9215\u672C\u8EAB\u7684 outline\uFF0C\u6240\u4EE5\u7126\u9EDE\u6846\u756B\u5728\u5916\u5C64 */
  .cta:has(button:focus-visible) {
    outline: 2px solid #f1f2f3;
    outline-offset: 5px;
  }
  .cta .metal-fx-fallback { display: flex; width: 100%; }

  /* \u80CC\u666F\u53EA\u5728\u4E0D\u652F\u63F4 WebGL2 \u6642\u986F\u793A\uFF0C\u5176\u4ED6\u60C5\u6CC1\u7531 MetalFx \u63A5\u624B */
  .cta-button {
    width: 100%;
    height: 52px;
    padding: 0 24px;
    border: 0;
    border-radius: 999px;
    background: #303236;
    color: #fff;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  @media (max-width: 360px) {
    .plan { padding: 24px; }
    .plan-amount { font-size: 44px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .cta { transition: none; }
    .cta:active { transform: none; }
  }
`;function b(){let[o,a]=(0,t.useState)(()=>window.matchMedia(m).matches);return(0,t.useEffect)(()=>{let i=window.matchMedia(m),n=()=>a(i.matches);return i.addEventListener("change",n),()=>i.removeEventListener("change",n)},[]),o}function w({onClick:o}){let a=(0,t.useRef)(null),i=(0,t.useRef)(null),n=b();return d(n?i:a),(0,e.jsx)("div",{className:"cta",children:(0,e.jsx)(c,{ref:a,variant:"button",preset:"chromatic",theme:"dark",strength:1,paused:n,disableGlow:n,style:{display:"flex",width:"100%"},children:(0,e.jsx)("button",{type:"button",className:"cta-button","data-testid":"go",onClick:o,children:"\u5347\u7D1A Pro"})})})}function y(){return(0,e.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 18 18",fill:"none","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M3.5 9.5l3.6 3.5 7.4-8",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})})}function s({onUpgrade:o}){return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:x}),(0,e.jsxs)("section",{className:"plan","aria-labelledby":"plan-name",children:[(0,e.jsx)("h1",{className:"plan-name",id:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("p",{className:"plan-price",children:[(0,e.jsxs)("span",{className:"plan-amount",children:[(0,e.jsx)("span",{className:"plan-currency",children:"NT$"}),"300"]}),(0,e.jsx)("span",{className:"plan-period",children:"/ \u6BCF\u6708"})]}),(0,e.jsx)("ul",{className:"plan-features",role:"list",children:h.map(a=>(0,e.jsxs)("li",{children:[(0,e.jsx)(y,{}),a]},a))}),(0,e.jsx)(w,{onClick:()=>o?.()})]})]})}(0,f.createRoot)(document.getElementById("root")).render(u.default.createElement(s));
