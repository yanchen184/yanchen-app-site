import{a as c,c as r,d as m}from"./c-BORD4HDR.js";import{b}from"./c-57MNAJFG.js";import{a as p,b as d}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var f=o(p(),1),g=o(b(),1);var a=o(p(),1);var e=o(d(),1),x=["\u5C08\u6848\u6578\u91CF\u7121\u4E0A\u9650","100 GB \u96F2\u7AEF\u7A7A\u9593","\u512A\u5148\u5BA2\u670D\u652F\u63F4"],w=`
*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  background: #111315;
}

.page {
  min-height: 100vh;
  min-height: 100svh;
  display: grid;
  place-items: center;
  padding: 24px;
  color: #f1f2f3;
  color-scheme: dark;
  font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei",
    "Noto Sans TC", sans-serif;
  -webkit-font-smoothing: antialiased;
}

.plan {
  width: 100%;
  max-width: 360px;
  padding: 32px;
  border-radius: 28px;
  background: #1b1e21;
}

.plan h1 {
  margin: 0;
  font-size: 20px;
  line-height: 1.4;
  font-weight: 600;
}

.price {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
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
  font-size: 15px;
  color: #a5abb1;
}

.features {
  list-style: none;
  margin: 28px 0 36px;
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
  color: #d9dcdf;
}

.features svg {
  flex: none;
  color: #a5abb1;
}

.go-metal {
  width: 100%;
  border-radius: 26px;
}

/* MetalFx \u6703\u79FB\u9664\u6309\u9215\u672C\u8EAB\u7684 outline\uFF0C\u6240\u4EE5\u7126\u9EDE\u6846\u756B\u5728\u5916\u5C64 */
.go-metal:has(.go:focus-visible) {
  outline: 2px solid #f1f2f3;
  outline-offset: 5px;
}

.go {
  width: 100%;
  height: 52px;
  padding: 0 24px;
  border: 0;
  border-radius: 26px;
  background: #0b0c0d;
  color: #fff;
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.go span {
  display: inline-block;
  transition: transform 160ms ease-out;
}

.go:active span { transform: scale(0.97); }

@media (prefers-reduced-motion: reduce) {
  .go span { transition: none; }
  .go:active span { transform: none; }
}
`,u="(prefers-reduced-motion: reduce)";function y(n){let t=window.matchMedia(u);return t.addEventListener("change",n),()=>t.removeEventListener("change",n)}function k(){return(0,a.useSyncExternalStore)(y,()=>window.matchMedia(u).matches,()=>!1)}function v({children:n,...t}){let l=(0,a.useRef)(null),i=k(),h=(0,a.useCallback)(()=>({...r,enabled:r.enabled&&!i}),[i]);return m(l,h),(0,e.jsx)(c,{ref:l,className:"go-metal",style:{width:"100%"},variant:"button",preset:"chromatic",theme:"dark",borderRadius:26,innerShadow:!0,paused:i,children:(0,e.jsx)("button",{type:"button",className:"go",...t,children:(0,e.jsx)("span",{children:n})})})}function M(){return(0,e.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 18 18",fill:"none","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M3.5 9.5l3.5 3.5 7.5-8",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})})}function s({onUpgrade:n}){return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:w}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"plan","aria-labelledby":"plan-name",children:[(0,e.jsx)("h1",{id:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("p",{className:"price",children:[(0,e.jsx)("span",{className:"amount",children:"NT$300"}),(0,e.jsx)("span",{className:"period",children:"\u6BCF\u6708"})]}),(0,e.jsx)("ul",{className:"features",children:x.map(t=>(0,e.jsxs)("li",{children:[(0,e.jsx)(M,{}),t]},t))}),(0,e.jsx)(v,{"data-testid":"go",onClick:()=>n?.(),children:"\u5347\u7D1A Pro"})]})})]})}(0,g.createRoot)(document.getElementById("root")).render(f.default.createElement(s));
