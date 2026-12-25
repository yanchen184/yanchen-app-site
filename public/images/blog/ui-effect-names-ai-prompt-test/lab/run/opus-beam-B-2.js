import{b as h}from"./c-57MNAJFG.js";import{a as p,b as c}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var u=n(p(),1),f=n(h(),1);var t=n(p(),1),e=n(c(),1),k=5e3,x=`
*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  background: #101312;
}

.ask {
  --ink: #edf1ee;
  --muted: #98a39d;
  --surface: #191d1b;
  --line: #303733;
  --beam-head: #fff1cf;
  --beam-mid: #ffb45c;
  --beam-tail: #ef6a4c;

  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 32px 20px;
  color: var(--ink);
  background: #101312;
  color-scheme: dark;
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.ask__inner {
  width: 100%;
  max-width: 600px;
}

.ask__label {
  display: block;
  margin: 0 0 20px;
  font-size: 28px;
  font-weight: 600;
  line-height: 1.3;
}

.ask__box {
  position: relative;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--surface);
  transition: border-color 200ms ease;
}

.ask__box:focus-within { border-color: #59655e; }
.ask__box[data-busy="true"] { border-color: var(--line); }

.ask__input {
  display: block;
  width: 100%;
  min-height: 116px;
  max-height: 320px;
  padding: 20px 20px 8px;
  border: 0;
  outline: 0;
  resize: none;
  field-sizing: content;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 16px;
  line-height: 1.7;
  transition: color 250ms ease;
}

.ask__input::placeholder { color: var(--muted); opacity: 1; }
.ask__box[data-busy="true"] .ask__input { color: var(--muted); }

.ask__bar {
  display: flex;
  justify-content: flex-end;
  padding: 8px 12px 12px;
}

.ask__go {
  min-width: 88px;
  height: 44px;
  padding: 0 20px;
  border: 0;
  border-radius: 12px;
  background: var(--ink);
  color: #141816;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 200ms ease, color 200ms ease, transform 120ms ease;
}

.ask__go:hover { background: #fff; }
.ask__go:active { transform: scale(0.97); }
.ask__go:focus-visible { outline: 2px solid var(--beam-mid); outline-offset: 3px; }

.ask__go[aria-disabled="true"] {
  background: #2a302d;
  color: #b3bdb7;
  cursor: default;
  transform: none;
}

/* Border beam\uFF1A\u5149\u675F\u6CBF\u8457\u5713\u89D2\u5916\u6846\u7B49\u901F\u524D\u9032 */
.beam {
  position: absolute;
  inset: -1px;
  border-radius: 20px;
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transition: opacity 450ms ease, visibility 0s linear 450ms;
}

.beam[data-active="true"] {
  opacity: 1;
  visibility: visible;
  transition: opacity 300ms ease, visibility 0s;
}

.beam__glow {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  filter: blur(9px);
  opacity: 0.7;
}

.beam__ring {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border: 1.5px solid transparent;
  border-radius: inherit;
  /* \u53EA\u9732\u51FA\u908A\u6846\u5340\u57DF\uFF0C\u5167\u90E8\u5168\u90E8\u906E\u6389 */
  -webkit-mask: linear-gradient(transparent, transparent) padding-box,
    linear-gradient(#000, #000) border-box;
  -webkit-mask-composite: source-in;
  mask: linear-gradient(transparent, transparent) padding-box,
    linear-gradient(#000, #000) border-box;
  mask-composite: intersect;
}

.beam__glow .beam__ring { border-width: 5px; }

.beam__ring::before {
  content: "";
  position: absolute;
  width: 150px;
  aspect-ratio: 1;
  background: linear-gradient(
    to left,
    var(--beam-head),
    var(--beam-mid) 22%,
    var(--beam-tail) 55%,
    transparent
  );
  offset-path: rect(0 auto auto 0 round 150px);
  animation: beam-travel 2.5s linear infinite;
}

@keyframes beam-travel {
  from { offset-distance: 0%; }
  to { offset-distance: 100%; }
}

.ask__answer {
  min-height: 28px;
  margin: 20px 0 0;
  font-size: 16px;
  line-height: 28px;
}

.ask__answer span {
  display: block;
  animation: answer-in 400ms cubic-bezier(0.2, 0.7, 0.2, 1);
}

@keyframes answer-in {
  from { opacity: 0; transform: translateY(6px); }
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (max-width: 480px) {
  .ask__label { font-size: 24px; }
}

@media (prefers-reduced-motion: reduce) {
  .beam__ring::before {
    inset: 0;
    width: auto;
    aspect-ratio: auto;
    offset-path: none;
    animation: none;
    background: linear-gradient(120deg, var(--beam-tail), var(--beam-mid), var(--beam-head));
  }
  .ask__answer span { animation: none; }
  .ask__go { transition: none; }
}
`;function v({active:r}){return(0,e.jsxs)("div",{className:"beam","data-active":r,"aria-hidden":"true",children:[(0,e.jsx)("div",{className:"beam__glow",children:(0,e.jsx)("div",{className:"beam__ring"})}),(0,e.jsx)("div",{className:"beam__ring"})]})}function y(r){return r.trim()?"\u5DF2\u6536\u5230\u4F60\u7684\u554F\u984C\uFF0C\u9019\u662F\u4E00\u5247\u793A\u7BC4\u56DE\u7B54\u3002":"\u4F60\u9084\u6C92\u8F38\u5165\u5167\u5BB9\uFF0C\u60F3\u554F\u4EC0\u9EBC\u90FD\u53EF\u4EE5\u3002"}function o(){let[r,_]=(0,t.useState)(""),[i,s]=(0,t.useState)(!1),[d,l]=(0,t.useState)(""),m=(0,t.useRef)(null);(0,t.useEffect)(()=>()=>clearTimeout(m.current),[]);function b(a){a?.preventDefault(),!i&&(l(""),s(!0),m.current=setTimeout(()=>{l(y(r)),s(!1)},k))}function g(a){a.nativeEvent.isComposing||a.keyCode===229||a.key==="Enter"&&!a.shiftKey&&(a.preventDefault(),a.repeat||b())}return(0,e.jsxs)("main",{className:"ask",children:[(0,e.jsx)("style",{children:x}),(0,e.jsxs)("div",{className:"ask__inner",children:[(0,e.jsxs)("form",{onSubmit:b,"aria-busy":i,children:[(0,e.jsx)("label",{className:"ask__label",htmlFor:"question",children:"\u60F3\u554F\u4EC0\u9EBC\uFF1F"}),(0,e.jsxs)("div",{className:"ask__box","data-busy":i,children:[(0,e.jsx)("textarea",{id:"question",className:"ask__input",rows:3,placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C",value:r,readOnly:i,onChange:a=>_(a.target.value),onKeyDown:g}),(0,e.jsx)("div",{className:"ask__bar",children:(0,e.jsx)("button",{type:"submit",className:"ask__go","data-testid":"go","aria-disabled":i,children:i?"\u8655\u7406\u4E2D":"\u9001\u51FA"})}),(0,e.jsx)(v,{active:i})]})]}),(0,e.jsxs)("div",{className:"ask__answer",role:"status",children:[i&&(0,e.jsx)("p",{className:"sr-only",children:"\u8655\u7406\u4E2D"}),d&&(0,e.jsx)("span",{children:d})]})]})]})}(0,f.createRoot)(document.getElementById("root")).render(u.default.createElement(o));
