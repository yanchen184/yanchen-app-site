import{b as y}from"./c-57MNAJFG.js";import{a as s,b as c}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var g=i(s(),1),h=i(y(),1);var r=i(s(),1),a=i(c(),1),m=[{label:"\u5496\u5561\u8C46",amount:420},{label:"\u904B\u8CBB",amount:60}],f=m.reduce((t,n)=>t+n.amount,0),l=t=>`NT$${t.toLocaleString("en-US")}`;function u(){let t=new Date,n=[t.getFullYear(),String(t.getMonth()+1).padStart(2,"0"),String(t.getDate()).padStart(2,"0")].join(""),o=String(Math.floor(Math.random()*1e6)).padStart(6,"0");return`${n}-${o}`}var x=`
@property --notch {
  syntax: "<length>";
  inherits: true;
  initial-value: 0px;
}

*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; background: #1d352c; }

.pay-page {
  --paper: #f5f7f4;
  --ink: #15241e;
  --muted: #56665e;
  --line: #b9c4bd;
  --green: #1f4a3b;
  --ease: cubic-bezier(.2, .8, .2, 1);

  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 32px 20px;
  background: #1d352c;
  color: var(--ink);
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

.pay-card {
  --notch: 0px;
  width: 100%;
  max-width: 400px;
  filter: drop-shadow(0 18px 28px rgba(6, 18, 13, .32));
  transition: --notch .55s var(--ease);
}
.pay-card[data-paid="true"] { --notch: 11px; }

/* \u4E0A\u4E0B\u5169\u806F\u5728\u63A5\u7E2B\u8655\u5404\u5207\u6389\u56DB\u5206\u4E4B\u4E00\u5713\uFF0C\u5408\u8D77\u4F86\u5C31\u662F\u6536\u64DA\u7684\u6495\u53E3 */
.pay-part {
  background: var(--paper);
  padding-inline: 32px;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-size: 51% 100%;
  mask-size: 51% 100%;
  -webkit-mask-position: left, right;
  mask-position: left, right;
}
.pay-top {
  padding-top: 32px;
  padding-bottom: 28px;
  border-radius: 14px 14px 0 0;
  -webkit-mask-image:
    radial-gradient(circle at 0 100%, transparent var(--notch), #000 calc(var(--notch) + .5px)),
    radial-gradient(circle at 100% 100%, transparent var(--notch), #000 calc(var(--notch) + .5px));
  mask-image:
    radial-gradient(circle at 0 100%, transparent var(--notch), #000 calc(var(--notch) + .5px)),
    radial-gradient(circle at 100% 100%, transparent var(--notch), #000 calc(var(--notch) + .5px));
}
.pay-bottom {
  position: relative;
  margin-top: -1px;
  padding-top: 28px;
  padding-bottom: 32px;
  border-radius: 0 0 14px 14px;
  -webkit-mask-image:
    radial-gradient(circle at 0 0, transparent var(--notch), #000 calc(var(--notch) + .5px)),
    radial-gradient(circle at 100% 0, transparent var(--notch), #000 calc(var(--notch) + .5px));
  mask-image:
    radial-gradient(circle at 0 0, transparent var(--notch), #000 calc(var(--notch) + .5px)),
    radial-gradient(circle at 100% 0, transparent var(--notch), #000 calc(var(--notch) + .5px));
}

.pay-seam {
  position: absolute;
  top: 0;
  left: 32px;
  right: 32px;
  height: 1px;
  background: var(--line);
}
.pay-card[data-paid="true"] .pay-seam {
  background: repeating-linear-gradient(90deg, var(--line) 0 5px, transparent 5px 10px);
}

.pay-title {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 36px;
  margin: 0 0 28px;
  font-size: 24px;
  font-weight: 600;
  line-height: 36px;
  outline: none;
}
.pay-check { flex: none; width: 28px; height: 28px; color: var(--green); }
.pay-check path {
  stroke-dasharray: 1;
  animation: pay-draw .45s .15s var(--ease) both;
}

.pay-list, .pay-total { margin: 0; }
.pay-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}
.pay-row + .pay-row { margin-top: 14px; }
.pay-row dt { color: var(--muted); font-size: 16px; }
.pay-row dd {
  margin: 0;
  font-size: 16px;
  font-variant-numeric: tabular-nums;
}
.pay-total dt { color: var(--ink); font-weight: 600; }
.pay-total dd {
  font-size: 36px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -.02em;
}

/* \u5169\u500B\u72C0\u614B\u5171\u7528\u540C\u6A23\u9AD8\u5EA6\uFF0C\u5207\u63DB\u6642\u5361\u7247\u4E0D\u6703\u8DF3\u52D5 */
.pay-action {
  height: 56px;
  margin-top: 28px;
}
.pay-button {
  width: 100%;
  height: 100%;
  border: 0;
  border-radius: 8px;
  background: var(--green);
  color: #fff;
  font: inherit;
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background .18s, transform .18s var(--ease);
}
.pay-button:hover { background: #163a2d; }
.pay-button:active { transform: scale(.985); }
.pay-button:focus-visible { outline: 2px solid var(--green); outline-offset: 3px; }

.pay-order {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: 100%;
  margin: 0;
}
.pay-order dt { color: var(--muted); font-size: 16px; white-space: nowrap; }
.pay-order dd {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  user-select: all;
}

.pay-reveal { animation: pay-reveal .5s var(--ease) both; }

@keyframes pay-reveal {
  from { opacity: 0; transform: translateY(8px); }
}
@keyframes pay-draw {
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
}

@media (max-width: 380px) {
  .pay-part { padding-inline: 22px; }
  .pay-seam { left: 22px; right: 22px; }
  .pay-total dd { font-size: 32px; }
  .pay-order dt { font-size: 15px; }
  .pay-order dd { font-size: 16px; }
}

@media (prefers-reduced-motion: reduce) {
  .pay-card, .pay-button { transition: none; }
  .pay-reveal, .pay-check path { animation: none; }
}
`;function d(){let[t,n]=(0,r.useState)(null),o=(0,r.useRef)(null),e=t!==null;return(0,r.useEffect)(()=>{e&&o.current?.focus({preventScroll:!0})},[e]),(0,a.jsxs)("main",{className:"pay-page",children:[(0,a.jsx)("style",{children:x}),(0,a.jsxs)("section",{className:"pay-card","data-paid":e,"aria-labelledby":"pay-title",children:[(0,a.jsxs)("div",{className:"pay-part pay-top",children:[(0,a.jsxs)("h1",{id:"pay-title",ref:o,tabIndex:-1,className:e?"pay-title pay-reveal":"pay-title",children:[e&&(0,a.jsxs)("svg",{className:"pay-check",viewBox:"0 0 28 28",fill:"none","aria-hidden":"true",children:[(0,a.jsx)("circle",{cx:"14",cy:"14",r:"14",fill:"currentColor"}),(0,a.jsx)("path",{d:"M8.5 14.5l3.8 3.8 7.4-8",pathLength:"1",stroke:"#fff",strokeWidth:"2.2",strokeLinecap:"round",strokeLinejoin:"round"})]}),e?"\u4ED8\u6B3E\u5B8C\u6210":"\u8A02\u55AE\u6458\u8981"]},e?"receipt":"summary"),(0,a.jsx)("dl",{className:"pay-list",children:m.map(p=>(0,a.jsxs)("div",{className:"pay-row",children:[(0,a.jsx)("dt",{children:p.label}),(0,a.jsx)("dd",{children:l(p.amount)})]},p.label))})]}),(0,a.jsxs)("div",{className:"pay-part pay-bottom",children:[(0,a.jsx)("span",{className:"pay-seam","aria-hidden":"true"}),(0,a.jsx)("dl",{className:"pay-total",children:(0,a.jsxs)("div",{className:"pay-row",children:[(0,a.jsx)("dt",{children:"\u5408\u8A08"}),(0,a.jsx)("dd",{children:l(f)})]})}),(0,a.jsx)("div",{className:"pay-action",children:e?(0,a.jsxs)("dl",{className:"pay-order pay-reveal",children:[(0,a.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,a.jsx)("dd",{children:t})]}):(0,a.jsx)("button",{type:"button",className:"pay-button","data-testid":"go",onClick:()=>n(u()),children:"\u78BA\u8A8D\u4ED8\u6B3E"})})]})]})]})}(0,h.createRoot)(document.getElementById("root")).render(g.default.createElement(d));
