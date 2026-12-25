import{b as x}from"./c-57MNAJFG.js";import{a as p,b as m}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var u=o(p(),1),b=o(x(),1);var t=o(p(),1),e=o(m(),1),k=5e3,y=`
*, *::before, *::after { box-sizing: border-box; }

body { margin: 0; background: #14181a; }

.ask-page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
  background: #14181a;
  color: #e8eeec;
  color-scheme: dark;
  font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
}

.ask { width: 100%; max-width: 560px; }

.ask-label {
  display: block;
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.5;
}

.ask-box {
  --radius: 16px;
  position: relative;
  border: 1px solid #343c3e;
  border-radius: var(--radius);
  background: #1c2123;
  transition: border-color 200ms ease;
}
.ask-box:focus-within { border-color: #66757a; }
.ask-box[data-busy="true"] { border-color: #2e3638; }

.ask-input {
  display: block;
  width: 100%;
  min-height: 112px;
  max-height: 40vh;
  padding: 16px 18px 8px;
  border: 0;
  outline: 0;
  resize: none;
  field-sizing: content;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 16px;
  line-height: 1.65;
  transition: color 250ms ease;
}
.ask-input::placeholder { color: #8d9a9c; opacity: 1; }
.ask-box[data-busy="true"] .ask-input { color: #a3afb0; }

.ask-actions {
  display: flex;
  justify-content: flex-end;
  padding: 8px 10px 10px;
}

.ask-go {
  min-width: 88px;
  min-height: 44px;
  padding: 0 18px;
  border: 0;
  border-radius: 10px;
  background: #dcefe9;
  color: #14211e;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color 200ms ease, color 200ms ease, transform 120ms ease;
}
@media (hover: hover) {
  .ask-go:not([aria-disabled="true"]):hover { background: #f3fbf8; }
}
.ask-go:not([aria-disabled="true"]):active { transform: scale(0.97); }
.ask-go:focus-visible { outline: 2px solid #8fd9c8; outline-offset: 3px; }
.ask-go[aria-disabled="true"] {
  background: #2b3335;
  color: #a9b6b6;
  cursor: default;
}

/* Border beam\uFF1A\u906E\u7F69\u53EA\u7559\u4E0B 1px \u908A\u6846\uFF0C\u5149\u9EDE\u6CBF\u5713\u89D2\u77E9\u5F62\u7B49\u901F\u79FB\u52D5 */
.beam {
  position: absolute;
  inset: -1px;
  padding: 1px;
  overflow: hidden;
  border-radius: var(--radius);
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transition: opacity 700ms ease-out, visibility 0s linear 700ms;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
.beam[data-active="true"] {
  opacity: 1;
  visibility: visible;
  transition: opacity 400ms ease-out, visibility 0s;
}
.beam-light {
  position: absolute;
  top: 0;
  left: 0;
  width: 180px;
  height: 180px;
  background: radial-gradient(
    closest-side,
    #f0fffa 0%,
    #9ce8d6 25%,
    rgba(82, 184, 164, 0.6) 55%,
    rgba(82, 184, 164, 0) 100%
  );
  offset-path: rect(0 100% 100% 0 round var(--radius));
  offset-rotate: 0deg;
  offset-anchor: center;
  animation: beam-travel 3s linear infinite;
}
@keyframes beam-travel {
  from { offset-distance: 0%; }
  to { offset-distance: 100%; }
}

/* \u9810\u7559\u9AD8\u5EA6\uFF0C\u56DE\u7B54\u51FA\u73FE\u6642\u7248\u9762\u4E0D\u6703\u8DF3\u52D5 */
.ask-answer {
  min-height: 56px;
  padding: 18px 2px 0;
  font-size: 16px;
  line-height: 1.65;
}
.ask-answer p { margin: 0; animation: answer-in 400ms ease-out both; }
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

@media (prefers-reduced-motion: reduce) {
  .beam-light {
    inset: 0;
    width: auto;
    height: auto;
    offset-path: none;
    animation: none;
    background: #6fc4b1;
  }
  .ask-answer p { animation: none; }
  .ask-go { transition: none; }
}
`;function v(s){return s.trim()?"\u5148\u505A\u6700\u5C0F\u7684\u4E00\u6B65\uFF0C\u518D\u6C7A\u5B9A\u4E0B\u4E00\u6B65\u3002":"\u9084\u6C92\u770B\u5230\u554F\u984C\uFF0C\u60F3\u5230\u518D\u554F\u6211\u5C31\u597D\u3002"}function n(){let[s,f]=(0,t.useState)(""),[i,r]=(0,t.useState)(!1),[d,l]=(0,t.useState)(""),c=(0,t.useRef)(null);(0,t.useEffect)(()=>()=>clearTimeout(c.current),[]);function g(a){a.preventDefault(),!i&&(l(""),r(!0),c.current=setTimeout(()=>{l(v(s)),r(!1)},k))}function h(a){a.key==="Enter"&&(a.metaKey||a.ctrlKey)&&!a.nativeEvent.isComposing&&(a.preventDefault(),a.currentTarget.form.requestSubmit())}return(0,e.jsxs)("main",{className:"ask-page",children:[(0,e.jsx)("style",{children:y}),(0,e.jsxs)("form",{className:"ask",onSubmit:g,children:[(0,e.jsx)("label",{className:"ask-label",htmlFor:"question",children:"\u60F3\u554F\u4EC0\u9EBC\uFF1F"}),(0,e.jsxs)("div",{className:"ask-box","data-busy":i,children:[(0,e.jsx)("textarea",{id:"question",className:"ask-input",rows:3,placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C",value:s,readOnly:i,onChange:a=>f(a.target.value),onKeyDown:h}),(0,e.jsx)("div",{className:"ask-actions",children:(0,e.jsx)("button",{type:"submit",className:"ask-go","data-testid":"go","aria-disabled":i,children:i?"\u8655\u7406\u4E2D":"\u9001\u51FA"})}),(0,e.jsx)("div",{className:"beam","data-active":i,"aria-hidden":"true",children:(0,e.jsx)("div",{className:"beam-light"})})]}),(0,e.jsxs)("div",{className:"ask-answer",role:"status",children:[i&&(0,e.jsx)("span",{className:"sr-only",children:"\u8655\u7406\u4E2D"}),d&&(0,e.jsx)("p",{children:d})]})]})]})}(0,b.createRoot)(document.getElementById("root")).render(u.default.createElement(n));
