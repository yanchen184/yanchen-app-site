import{b as v}from"./c-57MNAJFG.js";import{a as y,b as g}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var u=o(y(),1),f=o(v(),1);var n=o(y(),1),a=o(g(),1),m=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],k=m.reduce((t,r)=>t+r.price,0),h=t=>`NT$${t.toLocaleString("en-US")}`;function w(){let t=new Date,r=[t.getFullYear(),String(t.getMonth()+1).padStart(2,"0"),String(t.getDate()).padStart(2,"0")].join(""),p=String(Math.floor(Math.random()*1e4)).padStart(4,"0");return`${r}-${p}`}function N(){return new Promise(t=>{setTimeout(()=>t(w()),600)})}var S=`
@property --notch {
  syntax: "<length>";
  inherits: true;
  initial-value: 0px;
}

html, body { margin: 0; }

.pay-page {
  --ink: #12312c;
  --ink-hover: #1b443d;
  --muted: #586b67;
  --paper: #fcfdfc;
  --ease: cubic-bezier(.2, .8, .2, 1);
  box-sizing: border-box;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #c8d3d0;
  color: var(--ink);
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.pay-page *, .pay-page *::before { box-sizing: border-box; }

.pay-card {
  --notch: 0px;
  width: 100%;
  max-width: 392px;
  filter:
    drop-shadow(0 1px 1px rgb(18 49 44 / .1))
    drop-shadow(0 22px 28px rgb(18 49 44 / .16));
  transition: --notch .5s var(--ease);
}
.pay-card[data-paid="true"] { --notch: 10px; }

/* \u4E0A\u4E0B\u5169\u7247\u5728\u4EA4\u754C\u8655\u5404\u5207\u6389\u56DB\u5206\u4E4B\u4E00\u5713\uFF0C\u5408\u6210\u7968\u6839\u7F3A\u53E3 */
.pay-body, .pay-stub {
  -webkit-mask-composite: source-in;
  mask-composite: intersect;
}
.pay-body {
  padding: 36px 32px 28px;
  background: var(--paper);
  border-radius: 20px 20px 0 0;
  -webkit-mask-image:
    radial-gradient(circle at 0 100%, transparent var(--notch), #000 calc(var(--notch) + .5px)),
    radial-gradient(circle at 100% 100%, transparent var(--notch), #000 calc(var(--notch) + .5px));
  mask-image:
    radial-gradient(circle at 0 100%, transparent var(--notch), #000 calc(var(--notch) + .5px)),
    radial-gradient(circle at 100% 100%, transparent var(--notch), #000 calc(var(--notch) + .5px));
}
.pay-stub {
  position: relative;
  height: 92px;
  overflow: hidden;
  background: var(--ink);
  color: #fff;
  border-radius: 0 0 20px 20px;
  -webkit-mask-image:
    radial-gradient(circle at 0 0, transparent var(--notch), #000 calc(var(--notch) + .5px)),
    radial-gradient(circle at 100% 0, transparent var(--notch), #000 calc(var(--notch) + .5px));
  mask-image:
    radial-gradient(circle at 0 0, transparent var(--notch), #000 calc(var(--notch) + .5px)),
    radial-gradient(circle at 100% 0, transparent var(--notch), #000 calc(var(--notch) + .5px));
}
.pay-stub::before {
  content: "";
  position: absolute;
  z-index: 1;
  top: 0;
  left: 20px;
  right: 20px;
  border-top: 2px dashed rgb(255 255 255 / .45);
  opacity: 0;
  transition: opacity .4s ease .15s;
  pointer-events: none;
}
.pay-card[data-paid="true"] .pay-stub::before { opacity: 1; }

.pay-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 36px;
  margin-bottom: 32px;
}
.pay-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  line-height: 36px;
  outline: none;
}
.pay-check { width: 32px; height: 32px; flex: none; }
.pay-check path {
  stroke-dasharray: 1;
  animation: pay-draw .45s var(--ease) .15s both;
}

.pay-lines { margin: 0; font-variant-numeric: tabular-nums; }
.pay-line {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  font-size: 16px;
  line-height: 24px;
}
.pay-line + .pay-line { margin-top: 12px; }
.pay-line dt { color: var(--muted); }
.pay-line dd { margin: 0; }
.pay-line.pay-total {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid rgb(18 49 44 / .14);
}
.pay-total dt { color: var(--ink); font-weight: 600; }
.pay-total dd {
  font-size: 36px;
  font-weight: 600;
  line-height: 44px;
  letter-spacing: -.02em;
}

.pay-button {
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0 32px;
  border: 0;
  border-radius: 0 0 20px 20px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color .2s ease;
  -webkit-tap-highlight-color: transparent;
}
.pay-button span { display: inline-block; transition: transform .15s ease; }
.pay-button:hover { background: var(--ink-hover); }
.pay-button:active span { transform: scale(.97); }
.pay-button:focus-visible { outline: 2px solid #fff; outline-offset: -8px; }
.pay-button[aria-disabled="true"] { background: var(--ink); cursor: progress; }
.pay-button[aria-disabled="true"] span { animation: pay-pulse 1s ease-in-out infinite alternate; }

.pay-order {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 100%;
  padding: 0 32px;
}
.pay-order span { font-size: 14px; color: #bccfca; white-space: nowrap; }
.pay-order strong {
  font-size: 18px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  user-select: all;
}

.pay-enter { animation: pay-enter .45s var(--ease) both; }

@keyframes pay-enter {
  from { opacity: 0; transform: translateY(8px); }
}
@keyframes pay-draw {
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
}
@keyframes pay-pulse {
  to { opacity: .6; }
}

@media (max-width: 380px) {
  .pay-page { padding: 16px; }
  .pay-body { padding-left: 24px; padding-right: 24px; }
  .pay-order { padding: 0 24px; }
  .pay-order strong { font-size: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .pay-page *, .pay-page *::before {
    animation: none !important;
    transition: none !important;
  }
}
`;function s(){let[t,r]=(0,n.useState)("idle"),[p,b]=(0,n.useState)(""),d=(0,n.useRef)(!1),c=(0,n.useRef)(null),e=t==="paid",l=t==="paying";(0,n.useEffect)(()=>{e&&c.current?.focus({preventScroll:!0})},[e]);async function x(){if(d.current)return;d.current=!0,r("paying");let i=await N();b(i),r("paid")}return(0,a.jsxs)("main",{className:"pay-page",children:[(0,a.jsx)("style",{children:S}),(0,a.jsxs)("section",{className:"pay-card","data-paid":e,"aria-labelledby":"pay-title",children:[(0,a.jsxs)("div",{className:"pay-body",children:[(0,a.jsxs)("header",{className:"pay-head",children:[(0,a.jsx)("h1",{id:"pay-title",ref:c,tabIndex:-1,className:e?"pay-title pay-enter":"pay-title",children:e?"\u4ED8\u6B3E\u5B8C\u6210":"\u8A02\u55AE\u6458\u8981"},e?"receipt":"summary"),e&&(0,a.jsxs)("svg",{className:"pay-check",viewBox:"0 0 32 32",fill:"none","aria-hidden":"true",children:[(0,a.jsx)("circle",{cx:"16",cy:"16",r:"16",fill:"#d5e5df"}),(0,a.jsx)("path",{d:"M10 16.5l4.2 4.2L22.2 12",pathLength:"1",stroke:"#12312c",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round"})]})]}),(0,a.jsxs)("dl",{className:"pay-lines",children:[m.map(i=>(0,a.jsxs)("div",{className:"pay-line",children:[(0,a.jsx)("dt",{children:i.name}),(0,a.jsx)("dd",{children:h(i.price)})]},i.name)),(0,a.jsxs)("div",{className:"pay-line pay-total",children:[(0,a.jsx)("dt",{children:"\u5408\u8A08"}),(0,a.jsx)("dd",{children:h(k)})]})]})]}),(0,a.jsx)("div",{className:"pay-stub",children:e?(0,a.jsxs)("div",{className:"pay-order pay-enter",children:[(0,a.jsx)("span",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,a.jsx)("strong",{children:p})]}):(0,a.jsx)("button",{type:"button",className:"pay-button","data-testid":"go","aria-disabled":l,onClick:x,children:(0,a.jsx)("span",{children:l?"\u4ED8\u6B3E\u8655\u7406\u4E2D\u2026":"\u78BA\u8A8D\u4ED8\u6B3E"})})})]})]})}(0,f.createRoot)(document.getElementById("root")).render(u.default.createElement(s));
