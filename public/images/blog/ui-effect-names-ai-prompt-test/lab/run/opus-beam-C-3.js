import{b as f}from"./c-57MNAJFG.js";import{a as d,b as p}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var c=o(d(),1),l=o(f(),1);var i=o(d(),1),e=o(p(),1),g=5e3,h="\u5148\u5F9E\u6700\u5C0F\u7684\u4E00\u6B65\u958B\u59CB\uFF0C\u505A\u5B8C\u518D\u6C7A\u5B9A\u4E0B\u4E00\u6B65\u3002",x=`
*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  background: #15181a;
  color-scheme: dark;
}

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  color: #eceae4;
  font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
}

.ask {
  width: 100%;
  max-width: 600px;
}

.box {
  --radius: 18px;
  position: relative;
  border: 1px solid #353a3d;
  border-radius: var(--radius);
  background: #1d2123;
  transition: border-color 200ms ease;
}

.box:focus-within { border-color: #62696d; }
.box[data-busy="true"] { border-color: #2f3437; }

.input {
  display: block;
  width: 100%;
  height: 128px;
  padding: 18px 20px 8px;
  border: 0;
  outline: 0;
  resize: none;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 16px;
  line-height: 1.65;
  transition: color 250ms ease;
}

.input::placeholder { color: #8d9496; opacity: 1; }
.box[data-busy="true"] .input { color: #a3a9aa; }

.actions {
  display: flex;
  justify-content: flex-end;
  padding: 8px 12px 12px;
}

.go {
  min-width: 88px;
  height: 44px;
  padding: 0 20px;
  border: 0;
  border-radius: 10px;
  background: #eceae4;
  color: #191c1e;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 200ms ease, color 200ms ease, transform 120ms ease;
}

.go:hover { background: #ffffff; }
.go:active { transform: scale(0.97); }
.go:focus-visible { outline: 2px solid #f3c58b; outline-offset: 3px; }

.go[aria-disabled="true"] {
  background: #2d3235;
  color: #b4babb;
  cursor: default;
  transform: none;
}

/* Border beam\uFF1A\u906E\u7F69\u53EA\u7559\u4E0B 1px \u7684\u908A\u6846\u74B0\uFF0C\u5149\u9EDE\u6CBF\u5713\u89D2\u77E9\u5F62\u7B49\u901F\u524D\u9032 */
.beam {
  position: absolute;
  inset: -1px;
  padding: 1px;
  border-radius: var(--radius);
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  /* \u6DE1\u51FA\u671F\u9593\u5149\u4ECD\u6301\u7E8C\u79FB\u52D5\uFF0C\u5B8C\u5168\u900F\u660E\u5F8C\u624D\u96B1\u85CF */
  transition: opacity 700ms ease-out, visibility 0s linear 700ms;
}

.beam[data-on="true"] {
  opacity: 1;
  visibility: visible;
  transition: opacity 400ms ease-out, visibility 0s;
}

.beam::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 150px;
  aspect-ratio: 1;
  background: linear-gradient(to left, #fff6e8, #f3b56b 25%, rgba(214, 112, 82, 0.55) 55%, transparent);
  offset-path: rect(0 auto auto 0 round var(--radius));
  offset-anchor: 90% 50%;
  animation: beam-travel 3s linear infinite;
}

@keyframes beam-travel {
  from { offset-distance: 0%; }
  to { offset-distance: 100%; }
}

.answer {
  min-height: 28px;
  margin: 20px 0 0;
  padding: 0 4px;
  font-size: 16px;
  line-height: 28px;
}

.answer span {
  display: block;
  animation: answer-in 400ms ease-out both;
}

@keyframes answer-in {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: none; }
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* \u6E1B\u5C11\u52D5\u614B\uFF1A\u6539\u70BA\u975C\u6B62\u7684\u7D30\u908A\u6846\u4EAE\u5149 */
@media (prefers-reduced-motion: reduce) {
  .beam::before {
    inset: 0;
    width: auto;
    aspect-ratio: auto;
    offset-path: none;
    animation: none;
    background: #f3b56b;
  }
  .answer span { animation: none; }
  .go { transition: none; }
  .go:active { transform: none; }
}
`;function n(){let[b,m]=(0,i.useState)(""),[r,s]=(0,i.useState)("idle"),a=r==="busy";(0,i.useEffect)(()=>{if(!a)return;let t=setTimeout(()=>s("done"),g);return()=>clearTimeout(t)},[a]);function u(t){t.preventDefault(),a||s("busy")}return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:x}),(0,e.jsxs)("form",{className:"ask",onSubmit:u,children:[(0,e.jsxs)("div",{className:"box","data-busy":a,children:[(0,e.jsx)("textarea",{className:"input","aria-label":"\u4F60\u7684\u554F\u984C",placeholder:"\u60F3\u554F\u4EC0\u9EBC\uFF1F",value:b,readOnly:a,onChange:t=>m(t.target.value)}),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{className:"go",type:"submit","data-testid":"go","aria-disabled":a,children:a?"\u8655\u7406\u4E2D":"\u9001\u51FA"})}),(0,e.jsx)("div",{className:"beam","data-on":a,"aria-hidden":"true"})]}),(0,e.jsxs)("div",{className:"answer",role:"status",children:[a&&(0,e.jsx)("span",{className:"sr-only",children:"\u8655\u7406\u4E2D"}),r==="done"&&(0,e.jsx)("span",{children:h})]})]})]})}(0,l.createRoot)(document.getElementById("root")).render(c.default.createElement(n));
