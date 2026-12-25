import{b as u}from"./c-57MNAJFG.js";import{a as p,b as f}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var h=n(p(),1),x=n(u(),1);var c=n(p(),1);var e=n(f(),1),A=["\u4E0D\u9650\u6578\u91CF\u7684\u5C08\u6848","\u5B8C\u6574\u7248\u672C\u7D00\u9304","\u512A\u5148\u5BA2\u670D\u652F\u63F4"];function D(a,t,F,o){let i="";for(let r=0;r<360;r++){let s=r/360*Math.PI*2,d=a+t*Math.cos(F*s+o),B=(d*Math.cos(s)).toFixed(2),C=(d*Math.sin(s)).toFixed(2);i+=`${r===0?"M":"L"}${B} ${C}`}return`${i}Z`}function g(a,t,F,o){return Array.from({length:o},(U,i)=>D(a,t,F,i/o*Math.PI*2))}var E=g(118,26,12,12),b=g(62,24,8,10),w=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  --ink: #10251f;
  --paper: #edf3ef;
  --soft: #a9bdb4;
  --line: #86b5a1;
  min-height: 100vh;
  min-height: 100svh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #cfd8d3;
  color: var(--paper);
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.card {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  width: 100%;
  max-width: 400px;
  padding: 36px;
  border-radius: 20px;
  background: linear-gradient(165deg, #183a30 0%, var(--ink) 58%);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.12),
    0 2px 4px rgb(16 37 31 / 0.2),
    0 32px 56px -20px rgb(16 37 31 / 0.5);
}

.rosette {
  position: absolute;
  z-index: -1;
  top: -112px;
  right: -122px;
  width: 340px;
  height: 340px;
  fill: none;
  stroke: var(--line);
  stroke-width: 0.6;
  opacity: 0.6;
  pointer-events: none;
}

.rosette g {
  transition: transform 1.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.card[data-selected="true"] .outer { transform: rotate(60deg); }
.card[data-selected="true"] .inner { transform: rotate(-90deg); }

.name {
  margin: 0;
  font-family: "Bodoni Moda Variable", "Bodoni 72", Didot, serif;
  font-size: 44px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.01em;
}
.name span {
  margin-left: 10px;
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  font-size: 16px;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--soft);
}

.price {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0 10px;
  margin: 76px 0 0;
  font-size: 16px;
  color: var(--soft);
}
.amount {
  font-family: "Bodoni Moda Variable", "Bodoni 72", Didot, serif;
  font-weight: 500;
  line-height: 1;
  color: var(--paper);
  white-space: nowrap;
}
.amount small { margin-right: 6px; font-size: 26px; }
.amount b { font-size: 84px; font-weight: 500; letter-spacing: -0.03em; }

.features {
  display: grid;
  gap: 14px;
  margin: 32px 0 36px;
  padding: 0;
  list-style: none;
  font-size: 16px;
  line-height: 1.5;
}
.features li { display: flex; align-items: center; gap: 12px; }

.check {
  flex: none;
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.features .check { color: var(--line); }

.go {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 54px;
  padding: 12px 20px;
  border: 0;
  border-radius: 10px;
  background: var(--paper);
  color: var(--ink);
  font: inherit;
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s, transform 0.15s;
}
.go:hover { background: #fff; }
.go:active { transform: scale(0.985); }
.go:focus-visible { outline: 2px solid var(--paper); outline-offset: 4px; }

@media (max-width: 360px) {
  .page { padding: 16px; }
  .card { padding: 28px 24px; }
  .amount b { font-size: 68px; }
}

@media (prefers-reduced-motion: reduce) {
  .rosette g, .go { transition: none; }
}
`;function m(){return(0,e.jsx)("svg",{className:"check",viewBox:"0 0 16 16","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M2.5 8.5 6.2 12 13.5 4"})})}function l(){let[a,t]=(0,c.useState)(!1),F=()=>t(o=>!o);return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:w}),(0,e.jsxs)("article",{className:"card","data-selected":a,"aria-labelledby":"plan-name",children:[(0,e.jsxs)("svg",{className:"rosette",viewBox:"-150 -150 300 300","aria-hidden":"true",children:[(0,e.jsx)("g",{className:"outer",children:E.map((o,U)=>(0,e.jsx)("path",{d:o},U))}),(0,e.jsx)("g",{className:"inner",children:b.map((o,U)=>(0,e.jsx)("path",{d:o},U))})]}),(0,e.jsxs)("h1",{className:"name",id:"plan-name",children:["Pro",(0,e.jsx)("span",{children:"\u65B9\u6848"})]}),(0,e.jsxs)("p",{className:"price",children:[(0,e.jsx)("span",{children:"\u6BCF\u6708"}),(0,e.jsxs)("span",{className:"amount",children:[(0,e.jsx)("small",{children:"NT$"}),(0,e.jsx)("b",{children:"300"})]})]}),(0,e.jsx)("ul",{className:"features",children:A.map(o=>(0,e.jsxs)("li",{children:[(0,e.jsx)(m,{}),o]},o))}),(0,e.jsxs)("button",{className:"go",type:"button","data-testid":"go",onClick:F,children:[a&&(0,e.jsx)(m,{}),a?"\u5DF2\u9078\u64C7 Pro":"\u5347\u7D1A Pro"]})]})]})}(0,x.createRoot)(document.getElementById("root")).render(h.default.createElement(l));
