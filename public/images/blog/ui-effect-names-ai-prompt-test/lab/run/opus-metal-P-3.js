import{b as d}from"./c-57MNAJFG.js";import{a as p,b as i}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var r=a(p(),1),o=a(d(),1);var e=a(i(),1),l=["\u5C08\u6848\u6578\u91CF\u4E0D\u9650","\u7248\u672C\u7D00\u9304\u4FDD\u7559 90 \u5929","\u5BA2\u670D\u512A\u5148\u56DE\u8986"],g=`
*, *::before, *::after { box-sizing: border-box; }

body { margin: 0; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #dfe5e1;
  font-family: "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.plan {
  width: 100%;
  max-width: 360px;
  padding: 32px 28px 28px;
  border-radius: 20px;
  background: #15332b;
  color: #f0f5f1;
  box-shadow:
    0 1px 2px rgba(16, 40, 33, 0.3),
    0 24px 48px -20px rgba(16, 40, 33, 0.5);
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
  margin: 20px 0 0;
  line-height: 1;
}

.price .period {
  margin-right: 10px;
  font-size: 15px;
  color: #b3c9be;
}

.price .currency {
  margin-right: 4px;
  font-size: 22px;
  font-weight: 500;
}

.price .amount {
  font-size: 60px;
  font-weight: 600;
  letter-spacing: -0.035em;
  font-variant-numeric: lining-nums tabular-nums;
}

.features {
  margin: 28px 0 32px;
  padding: 0;
  list-style: none;
}

.features li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid rgba(214, 233, 223, 0.14);
  font-size: 16px;
  line-height: 1.5;
}

.features svg {
  flex: none;
  color: #a9cdbb;
}

/* \u91D1\u5C6C\u672C\u9AD4\uFF1A\u4E0A\u4E0B\u660E\u6697 + \u6975\u7D30\u7684\u6A6B\u5411\u62C9\u7D72 */
.upgrade {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: block;
  width: 100%;
  min-height: 54px;
  padding: 12px 20px;
  border: 0;
  border-radius: 12px;
  background:
    repeating-linear-gradient(
      0deg,
      rgba(255, 255, 255, 0.09) 0 1px,
      rgba(20, 35, 30, 0.035) 1px 2px,
      transparent 2px 3px
    ),
    linear-gradient(180deg, #ced5d1 0%, #b3bcb7 48%, #a3ada8 52%, #b9c2bd 100%);
  color: #10231d;
  font: inherit;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.02em;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  box-shadow:
    0 1px 1px rgba(0, 0, 0, 0.35),
    0 8px 18px -8px rgba(0, 0, 0, 0.6);
  transition: transform 140ms ease-out, filter 180ms ease-out, box-shadow 140ms ease-out;
}

/* \u5012\u89D2\u908A\u7DE3\uFF0C\u58D3\u5728\u53CD\u5149\u4E4B\u4E0A */
.upgrade::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.8),
    inset 0 -1px 0 rgba(24, 42, 35, 0.4),
    inset 0 0 0 1px rgba(255, 255, 255, 0.16);
}

/* \u53CD\u5149\uFF1A\u67D4\u548C\u6688\u5149\u3001\u92B3\u5229\u4E3B\u5149\uFF0C\u518D\u8DDF\u4E00\u9053\u7D30\u7684\u526F\u53CD\u5C04 */
.sheen {
  position: absolute;
  z-index: 0;
  top: 0;
  bottom: 0;
  left: 0;
  width: 46%;
  pointer-events: none;
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.5) 15%,
    rgba(255, 255, 255, 0.12) 22%,
    rgba(255, 255, 255, 0.24) 34%,
    rgba(255, 255, 255, 0.92) 50%,
    rgba(255, 255, 255, 1) 60%,
    rgba(255, 255, 255, 0.42) 68%,
    rgba(255, 255, 255, 0) 100%
  );
  transform: translateX(-140%) skewX(-22deg);
  animation: sheen 4.8s 0.7s infinite;
}

.label {
  position: relative;
  z-index: 1;
}

@keyframes sheen {
  0% {
    transform: translateX(-140%) skewX(-22deg);
    animation-timing-function: cubic-bezier(0.45, 0.05, 0.3, 1);
  }
  32%, 100% {
    transform: translateX(270%) skewX(-22deg);
  }
}

@media (hover: hover) {
  .upgrade:hover { filter: brightness(1.07); }
}

.upgrade:active {
  transform: translateY(1px) scale(0.99);
  filter: brightness(0.96);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
}

.upgrade:focus-visible {
  outline: 3px solid #f0f5f1;
  outline-offset: 3px;
}

/* \u6E1B\u5C11\u52D5\u614B\uFF1A\u53CD\u5149\u505C\u5728\u53F3\u5074\uFF0C\u4FDD\u7559\u91D1\u5C6C\u8CEA\u611F */
@media (prefers-reduced-motion: reduce) {
  .sheen {
    animation: none;
    transform: translateX(105%) skewX(-22deg);
    opacity: 0.6;
  }
  .upgrade { transition: none; }
  .upgrade:active { transform: none; }
}
`;function c(){return(0,e.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 18 18",fill:"none","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M3.5 9.5l3.6 3.6L14.5 5.4",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round"})})}function n({onUpgrade:s}){return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:g}),(0,e.jsxs)("article",{className:"plan","aria-labelledby":"plan-name",children:[(0,e.jsx)("h1",{id:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("p",{className:"price",children:[(0,e.jsx)("span",{className:"period",children:"\u6BCF\u6708"}),(0,e.jsx)("span",{className:"currency",children:"NT$"}),(0,e.jsx)("span",{className:"amount",children:"300"})]}),(0,e.jsx)("ul",{className:"features",children:l.map(t=>(0,e.jsxs)("li",{children:[(0,e.jsx)(c,{}),t]},t))}),(0,e.jsxs)("button",{type:"button",className:"upgrade","data-testid":"go",onClick:()=>s?.(),children:[(0,e.jsx)("span",{className:"sheen","aria-hidden":"true"}),(0,e.jsx)("span",{className:"label",children:"\u5347\u7D1A Pro"})]})]})]})}(0,o.createRoot)(document.getElementById("root")).render(r.default.createElement(n));
