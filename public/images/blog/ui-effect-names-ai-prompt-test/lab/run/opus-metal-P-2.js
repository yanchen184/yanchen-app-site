import{b as d}from"./c-57MNAJFG.js";import{a as p,b as i}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var o=a(p(),1),r=a(d(),1);var e=a(i(),1),g=["\u5C08\u6848\u6578\u91CF\u7121\u4E0A\u9650","100 GB \u96F2\u7AEF\u7A7A\u9593","\u512A\u5148\u5BA2\u670D\u56DE\u8986"],l=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #d5dcda;
  color: #eef3f1;
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.card {
  width: 100%;
  max-width: 360px;
  padding: 32px;
  border-radius: 24px;
  background: #14282a;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, .1),
    0 2px 4px rgba(16, 36, 38, .16),
    0 28px 56px -20px rgba(16, 36, 38, .5);
}

.name {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
}

.price {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 12px 0 0;
  white-space: nowrap;
}
.currency { font-size: 20px; font-weight: 500; color: #a9bbb8; }
.amount {
  font-size: 72px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -.045em;
  font-variant-numeric: tabular-nums;
}
.period { margin-left: 4px; font-size: 16px; color: #a9bbb8; }

.features {
  list-style: none;
  margin: 28px 0 32px;
  padding: 24px 0 0;
  border-top: 1px solid rgba(255, 255, 255, .12);
  display: grid;
  gap: 14px;
  font-size: 16px;
  line-height: 1.5;
}
.features li { display: flex; align-items: center; gap: 12px; }
.features svg { flex: none; color: #b9c8c8; }

.go {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: block;
  width: 100%;
  min-height: 56px;
  padding: 14px 24px;
  border: 0;
  border-radius: 14px;
  background: linear-gradient(180deg, #c9d1d3 0%, #aab5b8 48%, #9ba7ab 52%, #b3bdc0 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, .75),
    inset 0 -1px 0 rgba(20, 40, 42, .35),
    0 1px 2px rgba(0, 0, 0, .4),
    0 10px 20px -8px rgba(0, 0, 0, .5);
  color: #0e1d1f;
  font: inherit;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: .02em;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform .16s ease-out, filter .2s ease-out;
}

/* \u53CD\u5149\uFF1A\u524D\u7DE3\u6697\u5E36\u3001\u4E3B\u4EAE\u5E36\uFF0C\u518D\u8DDF\u4E00\u9053\u7D30\u526F\u5149\uFF0C\u50CF\u5149\u6383\u904E\u62CB\u5149\u91D1\u5C6C */
.go::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: 0 auto 0 0;
  width: 50%;
  background: linear-gradient(90deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, .65) 14%,
    rgba(255, 255, 255, .1) 22%,
    rgba(255, 255, 255, .3) 36%,
    #fff 54%,
    #fff 60%,
    rgba(255, 255, 255, .3) 74%,
    rgba(70, 90, 95, .22) 86%,
    rgba(70, 90, 95, 0) 100%);
  transform: translateX(-130%) skewX(-22deg);
  animation: sheen 4s .5s infinite;
}

@keyframes sheen {
  0% {
    transform: translateX(-130%) skewX(-22deg);
    animation-timing-function: cubic-bezier(.45, .05, .3, 1);
  }
  42%, 100% { transform: translateX(230%) skewX(-22deg); }
}

@media (hover: hover) {
  .go:hover { filter: brightness(1.07); }
}
.go:active { transform: scale(.98); }
.go:focus-visible { outline: 3px solid #eef3f1; outline-offset: 4px; }

@media (max-width: 340px) {
  .card { padding: 24px; }
  .amount { font-size: 60px; }
}

@media (prefers-reduced-motion: reduce) {
  .go { transition: none; }
  .go::before { animation: none; transform: translateX(85%) skewX(-22deg); }
}
`;function c(){return(0,e.jsx)("svg",{width:"20",height:"20",viewBox:"0 0 20 20",fill:"none","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M4 10.5l4 4 8-9",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round"})})}function n({onUpgrade:s}){return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:l}),(0,e.jsxs)("section",{className:"card","aria-labelledby":"plan-name",children:[(0,e.jsx)("h1",{className:"name",id:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("p",{className:"price",children:[(0,e.jsx)("span",{className:"currency",children:"NT$"}),(0,e.jsx)("span",{className:"amount",children:"300"}),(0,e.jsx)("span",{className:"period",children:"\uFF0F\u6BCF\u6708"})]}),(0,e.jsx)("ul",{className:"features",children:g.map(t=>(0,e.jsxs)("li",{children:[(0,e.jsx)(c,{}),t]},t))}),(0,e.jsx)("button",{className:"go",type:"button","data-testid":"go",onClick:()=>s?.(),children:"\u5347\u7D1A Pro"})]})]})}(0,r.createRoot)(document.getElementById("root")).render(o.default.createElement(n));
