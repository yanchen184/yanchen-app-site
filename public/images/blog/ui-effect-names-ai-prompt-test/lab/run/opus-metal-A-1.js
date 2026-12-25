import{b as y}from"./c-57MNAJFG.js";import{a as g,b as m}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var h=n(g(),1),u=n(y(),1);var x=n(g(),1),e=n(m(),1),k=[{title:"\u5C08\u6848\u6578\u91CF\u7121\u4E0A\u9650",detail:"\u60F3\u958B\u5E7E\u500B\u5C31\u958B\u5E7E\u500B"},{title:"\u5B8C\u6574\u7248\u672C\u7D00\u9304",detail:"\u96A8\u6642\u56DE\u5230\u4EFB\u4F55\u4E00\u6B21\u4FEE\u6539"},{title:"\u512A\u5148\u5BA2\u670D\u652F\u63F4",detail:"\u4F60\u7684\u554F\u984C\u6703\u6392\u5728\u524D\u9762"}];function f(o,t,s,p){let a="";for(let r=0;r<360;r++){let d=r/360*Math.PI*2,c=o+t*Math.cos(s*d+p),b=(c*Math.cos(d)).toFixed(2),v=(c*Math.sin(d)).toFixed(2);a+=`${r===0?"M":"L"}${b} ${v}`}return`${a}Z`}var w=[...Array.from({length:10},(o,t)=>f(136,30,12,t/10*Math.PI*2)),...Array.from({length:8},(o,t)=>f(74,24,8,t/8*Math.PI*2))],N=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  --pine: #11382f;
  --pine-deep: #0b2a23;
  --mint: #b9dccb;
  --ink: #15211d;
  --muted: #5a6963;
  --line: #e1e7e3;
  min-height: 100vh;
  min-height: 100svh;
  display: grid;
  place-items: center;
  padding: 32px 20px;
  background: #d5deda;
  color: var(--ink);
  font-family: "Avenir Next", "Segoe UI", "PingFang TC", "Noto Sans TC",
    "Microsoft JhengHei", sans-serif;
  -webkit-font-smoothing: antialiased;
}

.card {
  width: 100%;
  max-width: 392px;
  overflow: hidden;
  border-radius: 20px;
  background: #fff;
  box-shadow:
    0 1px 2px rgba(11, 42, 35, 0.12),
    0 28px 56px -20px rgba(11, 42, 35, 0.38);
}

.top {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 236px;
  padding: 28px 32px 26px;
  background: linear-gradient(155deg, #17463b, var(--pine) 45%, var(--pine-deep));
  color: #fff;
}

.rosette {
  position: absolute;
  z-index: -1;
  top: -118px;
  right: -118px;
  width: 340px;
  height: 340px;
  fill: none;
  stroke: var(--mint);
  stroke-width: 0.7;
  opacity: 0.5;
  transition: transform 1.4s cubic-bezier(0.2, 0.7, 0.2, 1), opacity 0.6s;
}
.card[data-selected="true"] .rosette {
  transform: rotate(60deg);
  opacity: 0.8;
}

.name {
  margin: 0;
  font-size: 22px;
  line-height: 1.3;
  font-weight: 600;
}

.price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  margin: 0;
  line-height: 1;
}
.currency {
  margin-right: 8px;
  font-size: 22px;
  font-weight: 500;
  color: var(--mint);
}
.amount {
  font-size: 76px;
  font-weight: 300;
  letter-spacing: -0.035em;
  font-variant-numeric: lining-nums;
}
.period {
  margin-left: 12px;
  font-size: 15px;
  color: var(--mint);
}

.body { padding: 10px 32px 32px; }

.features {
  margin: 0 0 22px;
  padding: 0;
  list-style: none;
}
.features li {
  display: flex;
  gap: 14px;
  padding: 16px 0;
}
.features li + li { border-top: 1px solid var(--line); }
.features svg {
  flex: none;
  width: 18px;
  height: 18px;
  margin-top: 3px;
  fill: none;
  stroke: #27705d;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.title {
  display: block;
  font-size: 16px;
  line-height: 1.5;
  font-weight: 600;
}
.detail {
  display: block;
  margin-top: 2px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--muted);
}

.go {
  width: 100%;
  min-height: 54px;
  padding: 12px 20px;
  border: 1px solid var(--pine);
  border-radius: 12px;
  background: var(--pine);
  color: #fff;
  font: inherit;
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s, transform 0.12s;
}
.go:hover { background: #1b5144; }
.go:active { transform: translateY(1px); }
.go:focus-visible { outline: 3px solid #4c9c84; outline-offset: 3px; }
.go[aria-pressed="true"] { background: #e6f1ec; color: var(--pine); }
.go[aria-pressed="true"]:hover { background: #d9eae2; }

@media (max-width: 360px) {
  .top { padding-inline: 24px; }
  .body { padding-inline: 24px; }
  .amount { font-size: 64px; }
}

@media (prefers-reduced-motion: reduce) {
  .rosette, .go { transition: none; }
}
`;function l({onUpgrade:o}){let[t,s]=(0,x.useState)(!1);function p(){let i=!t;s(i),i&&o?.()}return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:N}),(0,e.jsxs)("article",{className:"card","data-selected":t,"aria-labelledby":"plan-name",children:[(0,e.jsxs)("header",{className:"top",children:[(0,e.jsx)("svg",{className:"rosette",viewBox:"-170 -170 340 340","aria-hidden":"true",children:w.map((i,a)=>(0,e.jsx)("path",{d:i},a))}),(0,e.jsx)("h1",{className:"name",id:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("p",{className:"price",children:[(0,e.jsx)("span",{className:"currency",children:"NT$"}),(0,e.jsx)("span",{className:"amount",children:"300"}),(0,e.jsx)("span",{className:"period",children:"\u6BCF\u6708"})]})]}),(0,e.jsxs)("div",{className:"body",children:[(0,e.jsx)("ul",{className:"features",children:k.map(({title:i,detail:a})=>(0,e.jsxs)("li",{children:[(0,e.jsx)("svg",{viewBox:"0 0 18 18","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M3 9.6 7.1 13.5 15 4.8"})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("span",{className:"title",children:i}),(0,e.jsx)("span",{className:"detail",children:a})]})]},i))}),(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-pressed":t,onClick:p,children:t?"\u5DF2\u9078\u64C7 Pro":"\u5347\u7D1A Pro"})]})]})]})}(0,u.createRoot)(document.getElementById("root")).render(h.default.createElement(l));
