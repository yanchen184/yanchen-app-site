import{a as c,b as h,g as a}from"./c-JLFSAAZT.js";import"./c-7G6OCBBG.js";import"./c-63YRY2IV.js";import"./c-GDJQRAOI.js";import{b as k}from"./c-57MNAJFG.js";import{a as p,b as g}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var b=o(p(),1),v=o(k(),1);var i=o(p(),1);var e=o(g(),1),f=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],x=f.reduce((t,s)=>t+s.price,0),u=t=>`NT$${t.toLocaleString("en-US")}`;function w(){let t=new Date;return`${[t.getFullYear(),String(t.getMonth()+1).padStart(2,"0"),String(t.getDate()).padStart(2,"0")].join("")}-${Math.floor(1e3+Math.random()*9e3)}`}var d=[.22,1,.36,1],N=`
@property --notch {
  syntax: "<length>";
  inherits: false;
  initial-value: 0px;
}

*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; background: #cbd3d1; }

.page {
  --ink: #14211f;
  --muted: #5a6865;
  --paper: #fbfcfb;
  --green: #123f37;
  --line: #d5dcda;
  --pad: 1.75rem;
  --stub: 11rem;
  --move: cubic-bezier(.22, 1, .36, 1);
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 1.5rem 1rem;
  background: linear-gradient(165deg, #dce2e0, #bdc8c5);
  color: var(--ink);
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased;
}

.lift {
  width: min(100%, 25rem);
  filter: drop-shadow(0 1px 1px rgb(20 45 40 / .12))
          drop-shadow(0 22px 28px rgb(20 45 40 / .17));
}

.card {
  --notch: 0px;
  --cut-y: calc(100% - var(--stub));
  overflow: hidden;
  border-radius: 1.25rem;
  background: var(--paper);
  -webkit-mask-image:
    radial-gradient(circle at 0 var(--cut-y), transparent var(--notch), #000 calc(var(--notch) + .5px)),
    radial-gradient(circle at 100% var(--cut-y), transparent var(--notch), #000 calc(var(--notch) + .5px));
  -webkit-mask-composite: source-in;
  mask-image:
    radial-gradient(circle at 0 var(--cut-y), transparent var(--notch), #000 calc(var(--notch) + .5px)),
    radial-gradient(circle at 100% var(--cut-y), transparent var(--notch), #000 calc(var(--notch) + .5px));
  mask-composite: intersect;
  transition: --notch .5s var(--move) .25s;
}
.card[data-paid="true"] { --notch: 11px; }

.summary { padding: 2rem var(--pad) 1.75rem; }

.heading {
  display: grid;
  align-items: center;
  min-height: 2.75rem;
  margin-bottom: 2rem;
}
.heading > * { grid-area: 1 / 1; }
.title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0;
  font-size: 1.75rem;
  font-weight: 600;
  line-height: 1.3;
  outline: none;
}
.check { width: 2.25rem; height: 2.25rem; color: var(--green); }

.items { margin: 0; display: grid; gap: 1rem; }
.item {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  font-size: 1rem;
  line-height: 1.5;
}
.item dt { color: var(--muted); }
.item dd { margin: 0; font-weight: 500; }

.stub {
  position: relative;
  height: var(--stub);
  padding: 1.5rem var(--pad) var(--pad);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.stub::before {
  content: "";
  position: absolute;
  top: 0;
  left: var(--pad);
  right: var(--pad);
  height: 1px;
  background: var(--line);
}

/* \u6309\u9215\u7684\u5E95\u8272\u5728\u4ED8\u6B3E\u5F8C\u5C55\u958B\uFF0C\u6210\u70BA\u6574\u584A\u6536\u64DA\u5B58\u6839 */
.flood {
  position: absolute;
  inset: 0;
  background: var(--green);
  clip-path: inset(calc(100% - 5.25rem) 1.75rem 1.75rem 1.75rem round .875rem);
  transition: clip-path .65s var(--move);
}
[data-paid="true"] .flood { clip-path: inset(0rem 0rem 0rem 0rem round 0rem); }

.total {
  position: relative;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  transition: color .25s ease .06s;
}
[data-paid="true"] .total { color: #fff; }
.total-label { font-size: 1rem; font-weight: 500; }
.total-price {
  font-size: 2.125rem;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -.025em;
}

.action { position: relative; display: grid; height: 3.5rem; }
.action > * { grid-area: 1 / 1; min-width: 0; }

.pay {
  width: 100%;
  height: 3.5rem;
  border: 0;
  border-radius: .875rem;
  background: var(--green);
  color: #fff;
  font: inherit;
  font-size: 1.0625rem;
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background-color .18s ease;
}
@media (hover: hover) { .pay:hover { background: #1b5449; } }
.pay:active { background: #0c3029; }
.pay:focus-visible { outline: 2px solid var(--green); outline-offset: 3px; }

.order {
  align-self: end;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: .125rem 1rem;
  margin: 0;
  padding-top: .875rem;
  border-top: 1px dashed rgb(255 255 255 / .32);
  color: #fff;
  line-height: 1.5;
}
.order dt { font-size: .9375rem; color: #c3d6d1; }
.order dd {
  margin: 0;
  font-size: 1.0625rem;
  font-weight: 600;
  user-select: all;
}

@media (prefers-reduced-motion: reduce) {
  .card, .flood, .total, .pay { transition: none; }
}
`;function l(){let[t,s]=(0,i.useState)(null),m=(0,i.useRef)(null),r=t!==null;(0,i.useEffect)(()=>{r&&m.current?.focus({preventScroll:!0})},[r]);let y=()=>s(n=>n??w());return(0,e.jsxs)(h,{reducedMotion:"user",children:[(0,e.jsx)("style",{children:N}),(0,e.jsx)("main",{className:"page",lang:"zh-Hant",children:(0,e.jsx)("div",{className:"lift",children:(0,e.jsxs)("article",{className:"card","data-paid":r,children:[(0,e.jsxs)("section",{className:"summary",children:[(0,e.jsx)("div",{className:"heading",children:(0,e.jsx)(c,{initial:!1,children:r?(0,e.jsxs)(a.h1,{ref:m,className:"title",tabIndex:-1,initial:{opacity:0,y:10},animate:{opacity:1,y:0},transition:{duration:.5,delay:.16,ease:d},children:["\u4ED8\u6B3E\u5B8C\u6210",(0,e.jsx)("svg",{className:"check",viewBox:"0 0 36 36",fill:"none",stroke:"currentColor",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:(0,e.jsx)(a.path,{d:"M7 19.5 14.5 27 30 10",initial:{pathLength:0},animate:{pathLength:1},transition:{duration:.45,delay:.38,ease:d}})})]},"receipt"):(0,e.jsx)(a.h1,{className:"title",exit:{opacity:0,y:-8},transition:{duration:.16},children:"\u8A02\u55AE\u6458\u8981"},"checkout")})}),(0,e.jsx)("dl",{className:"items",children:f.map(n=>(0,e.jsxs)("div",{className:"item",children:[(0,e.jsx)("dt",{children:n.name}),(0,e.jsx)("dd",{children:u(n.price)})]},n.name))})]}),(0,e.jsxs)("section",{className:"stub",children:[(0,e.jsx)("div",{className:"flood","aria-hidden":"true"}),(0,e.jsxs)("div",{className:"total",children:[(0,e.jsx)("span",{className:"total-label",children:"\u5408\u8A08"}),(0,e.jsx)("span",{className:"total-price",children:u(x)})]}),(0,e.jsx)("div",{className:"action",children:(0,e.jsx)(c,{initial:!1,children:r?(0,e.jsxs)(a.dl,{className:"order",initial:{opacity:0,y:8},animate:{opacity:1,y:0},transition:{duration:.45,delay:.26,ease:d},children:[(0,e.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("dd",{children:t})]},"order"):(0,e.jsx)(a.button,{type:"button",className:"pay","data-testid":"go",onClick:y,whileTap:{scale:.985},exit:{opacity:0},transition:{duration:.14},children:"\u78BA\u8A8D\u4ED8\u6B3E"},"pay")})})]})]})})})]})}(0,v.createRoot)(document.getElementById("root")).render(b.default.createElement(l));
