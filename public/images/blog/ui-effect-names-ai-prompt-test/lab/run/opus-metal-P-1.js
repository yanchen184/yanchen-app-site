import{b as l}from"./c-57MNAJFG.js";import{a as p,b as a}from"./c-K5K75P3W.js";import{b as t}from"./c-427Z5ASM.js";var r=t(p(),1),o=t(l(),1);var e=t(a(),1),g=["\u7121\u9650\u6578\u91CF\u7684\u5C08\u6848","\u5B8C\u6574\u7248\u672C\u7D00\u9304\uFF0C\u96A8\u6642\u9084\u539F","\u512A\u5148\u5BA2\u670D\u652F\u63F4"],d=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  min-height: 100vh;
  min-height: 100svh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #d5dedb;
  color: #edf3f0;
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.plan {
  width: 100%;
  max-width: 372px;
  padding: 32px;
  border-radius: 24px;
  background: linear-gradient(170deg, #1b433b, #102d27 65%);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / .1),
    0 2px 4px rgb(16 45 39 / .2),
    0 28px 56px -20px rgb(16 45 39 / .55);
}

.plan h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  line-height: 1.3;
}

.price {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  margin: 20px 0 0;
}
.price strong {
  font-size: 52px;
  font-weight: 650;
  line-height: 1;
  letter-spacing: -.035em;
  font-variant-numeric: tabular-nums;
}
.price strong small {
  margin-right: 6px;
  font-size: 22px;
  font-weight: 500;
  letter-spacing: 0;
}
.price span { color: #a9c1b9; font-size: 15px; }

.features {
  display: grid;
  gap: 14px;
  margin: 28px 0 32px;
  padding: 24px 0 0;
  border-top: 1px solid rgb(237 243 240 / .14);
  list-style: none;
}
.features li {
  display: flex;
  gap: 12px;
  font-size: 16px;
  line-height: 1.5;
}
.features svg {
  flex: none;
  width: 18px;
  height: 18px;
  margin-top: 3px;
  color: #b9cbc5;
}

/* \u91D1\u5C6C\u6309\u9215\uFF1A\u4E0A\u7DE3\u53D7\u5149\u3001\u4E2D\u6BB5\u8F49\u6697\u3001\u4E0B\u7DE3\u56DE\u5149 */
.metal {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: block;
  width: 100%;
  min-height: 56px;
  padding: 12px 20px;
  border: 0;
  border-radius: 14px;
  background: linear-gradient(180deg, #ccd4d2 0%, #a9b4b1 46%, #98a4a1 54%, #b4bfbc 100%);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / .75),
    inset 0 -1px 0 rgb(20 40 35 / .35),
    0 1px 2px rgb(0 0 0 / .4),
    0 10px 20px -8px rgb(0 0 0 / .5);
  color: #0d211c;
  font: inherit;
  font-size: 17px;
  font-weight: 650;
  letter-spacing: .02em;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform .16s ease-out, filter .2s ease-out;
}

/* \u53CD\u5149\u5728\u6587\u5B57\u4E0B\u65B9\u6D41\u904E\uFF0C\u5B57\u59CB\u7D42\u6E05\u695A */
.metal::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: 0;
  background: linear-gradient(
    110deg,
    transparent 24%,
    rgb(60 78 73 / .22) 32%,
    rgb(255 255 255 / .35) 40%,
    #fff 48%,
    #fff 52%,
    rgb(255 255 255 / .4) 57%,
    transparent 63%,
    rgb(255 255 255 / .6) 67%,
    transparent 71%
  );
  transform: translateX(-100%);
  animation: glint 4.2s .6s infinite;
  pointer-events: none;
}

@keyframes glint {
  0% { transform: translateX(-100%); animation-timing-function: cubic-bezier(.45, .05, .3, 1); }
  36%, 100% { transform: translateX(100%); }
}

@media (hover: hover) {
  .metal:hover { filter: brightness(1.07); }
}
.metal:active { transform: scale(.98); filter: brightness(.95); }
.metal:focus-visible { outline: 3px solid #edf3f0; outline-offset: 4px; }

@media (max-width: 360px) {
  .plan { padding: 24px; }
  .price strong { font-size: 44px; }
}

/* \u6E1B\u5C11\u52D5\u614B\uFF1A\u53CD\u5149\u505C\u5728\u6309\u9215\u53F3\u5074\uFF0C\u4FDD\u7559\u91D1\u5C6C\u8CEA\u611F */
@media (prefers-reduced-motion: reduce) {
  .metal { transition: none; }
  .metal:active { transform: none; }
  .metal::before { animation: none; transform: translateX(28%); opacity: .7; }
}
`;function n({onUpgrade:s}){return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:d}),(0,e.jsxs)("section",{className:"plan","aria-labelledby":"plan-name",children:[(0,e.jsx)("h1",{id:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("p",{className:"price",children:[(0,e.jsxs)("strong",{children:[(0,e.jsx)("small",{children:"NT$"}),"300"]}),(0,e.jsx)("span",{children:"\uFF0F\u6BCF\u6708"})]}),(0,e.jsx)("ul",{className:"features",children:g.map(i=>(0,e.jsxs)("li",{children:[(0,e.jsx)("svg",{viewBox:"0 0 18 18",fill:"none","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M3.5 9.5l3.6 3.6 7.4-8",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round"})}),i]},i))}),(0,e.jsx)("button",{type:"button",className:"metal","data-testid":"go",onClick:()=>s?.(),children:"\u5347\u7D1A Pro"})]})]})}(0,o.createRoot)(document.getElementById("root")).render(r.default.createElement(n));
