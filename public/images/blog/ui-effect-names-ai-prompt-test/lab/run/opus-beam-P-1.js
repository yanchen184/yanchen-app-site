import{b as x}from"./c-57MNAJFG.js";import{a as u,b as f}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var g=r(u(),1),h=r(x(),1);var t=r(u(),1),e=r(f(),1),y=5e3,v=[30,25,20,15.5,11.5,8,5,2.5],w=`
:root { color-scheme: dark; }
body { margin: 0; background: #0f1e1d; }

.ask {
  --ink: #e9f0ea;
  --muted: #93aaa3;
  --line: #34504c;
  --panel: #162a28;
  --light: #ffd58a;
  box-sizing: border-box;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-content: center;
  grid-template-columns: minmax(0, 640px);
  padding: 32px 20px;
  color: var(--ink);
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
}
.ask *, .ask *::before, .ask *::after { box-sizing: border-box; }

.ask-label {
  display: block;
  margin: 0 0 18px 2px;
  font-size: 28px;
  font-weight: 600;
  line-height: 1.3;
}

.ask-box {
  position: relative;
  border: 1.5px solid var(--line);
  border-radius: 20px;
  background: var(--panel);
  transition: border-color .25s ease;
}
.ask-box:focus-within { border-color: #6d918a; }
.ask-box[data-busy="true"] { border-color: #2b4440; }

.ask-input {
  display: block;
  width: 100%;
  min-height: 132px;
  max-height: 40vh;
  field-sizing: content;
  resize: none;
  padding: 20px 22px 8px;
  border: 0;
  outline: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 17px;
  line-height: 1.7;
  transition: color .25s ease;
}
.ask-input::placeholder { color: var(--muted); opacity: 1; }
.ask-box[data-busy="true"] .ask-input { color: var(--muted); }

.ask-bar {
  display: flex;
  justify-content: flex-end;
  padding: 8px 12px 12px;
}
.ask-go {
  min-width: 96px;
  height: 44px;
  padding: 0 20px;
  border: 0;
  border-radius: 11px;
  background: var(--ink);
  color: #12211f;
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color .2s ease, color .2s ease, transform .12s ease;
}
.ask-go:hover { background: #fff; }
.ask-go:active { transform: scale(.97); }
.ask-go:focus-visible { outline: 2px solid var(--light); outline-offset: 3px; }
.ask-go[aria-disabled="true"] {
  background: #243d39;
  color: #b4c7c0;
  cursor: default;
  transform: none;
}

.ask-light {
  position: absolute;
  top: -.75px;
  left: -.75px;
  width: calc(100% + 1.5px);
  height: calc(100% + 1.5px);
  overflow: visible;
  pointer-events: none;
  opacity: 0;
  transition: opacity .4s ease;
}
.ask-box[data-busy="true"] .ask-light { opacity: 1; }
.ask-light rect {
  fill: none;
  stroke: var(--light);
  stroke-dasharray: var(--len) calc(100 - var(--len));
  animation: ask-run 2.5s linear infinite;
  animation-play-state: paused;
}
.ask-box[data-busy="true"] .ask-light rect { animation-play-state: running; }
.ask-core rect { stroke-width: 2; stroke-opacity: .24; }
.ask-core rect:last-child { stroke: #fff8e8; stroke-opacity: .95; }
.ask-glow { filter: blur(7px); }
.ask-glow rect { stroke-width: 7; stroke-opacity: .13; }

@keyframes ask-run {
  from { stroke-dashoffset: var(--len); }
  to { stroke-dashoffset: calc(var(--len) - 100); }
}

.ask-answer {
  min-height: 60px;
  padding: 20px 2px 0;
  font-size: 17px;
  line-height: 1.7;
}
.ask-answer p { margin: 0; animation: ask-in .45s cubic-bezier(.2, .7, .2, 1); }
.ask-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@keyframes ask-in {
  from { opacity: 0; transform: translateY(6px); }
}

/* \u6E1B\u5C11\u52D5\u614B\u6642\uFF0C\u6539\u70BA\u6574\u5708\u908A\u6846\u975C\u975C\u4EAE\u8D77 */
@media (prefers-reduced-motion: reduce) {
  .ask-light rect { animation: none; stroke-dasharray: none; }
  .ask-core rect, .ask-core rect:last-child { stroke: var(--light); stroke-opacity: .16; }
  .ask-glow rect { stroke-opacity: .05; }
  .ask-answer p { animation: none; }
  .ask-go { transition: none; }
}
`;function m({className:o}){return(0,e.jsx)("g",{className:o,children:v.map(i=>(0,e.jsx)("rect",{width:"100%",height:"100%",rx:"19.25",pathLength:"100",style:{"--len":i}},i))})}function N(o){return o.trim()?"\u6536\u5230\u4F60\u7684\u554F\u984C\u4E86\uFF0C\u9019\u662F\u4E00\u884C\u793A\u7BC4\u56DE\u7B54\u3002":"\u9019\u6B21\u6C92\u6709\u5BEB\u554F\u984C\u4E5F\u6C92\u95DC\u4FC2\uFF0C\u60F3\u5230\u4E86\u518D\u554F\u6211\u3002"}function n(){let[o,i]=(0,t.useState)(""),[s,l]=(0,t.useState)(!1),[c,p]=(0,t.useState)(""),d=(0,t.useRef)(null);(0,t.useEffect)(()=>()=>clearTimeout(d.current),[]);function k(a){a?.preventDefault(),!s&&(p(""),l(!0),d.current=setTimeout(()=>{p(N(o)),l(!1)},y))}function b(a){a.key==="Enter"&&(a.ctrlKey||a.metaKey)&&!a.nativeEvent.isComposing&&k(a)}return(0,e.jsxs)("main",{className:"ask",children:[(0,e.jsx)("style",{children:w}),(0,e.jsxs)("form",{onSubmit:k,children:[(0,e.jsx)("label",{className:"ask-label",htmlFor:"ask-question",children:"\u60F3\u554F\u4EC0\u9EBC\uFF1F"}),(0,e.jsxs)("div",{className:"ask-box","data-busy":s,"aria-busy":s,children:[(0,e.jsx)("textarea",{id:"ask-question",className:"ask-input",rows:4,placeholder:"\u5BEB\u4E0B\u4F60\u7684\u554F\u984C",value:o,readOnly:s,onChange:a=>i(a.target.value),onKeyDown:b}),(0,e.jsx)("div",{className:"ask-bar",children:(0,e.jsx)("button",{type:"submit",className:"ask-go","data-testid":"go","aria-disabled":s,children:s?"\u8655\u7406\u4E2D":"\u9001\u51FA"})}),(0,e.jsxs)("svg",{className:"ask-light","aria-hidden":"true",children:[(0,e.jsx)(m,{className:"ask-glow"}),(0,e.jsx)(m,{className:"ask-core"})]})]})]}),(0,e.jsxs)("div",{className:"ask-answer",role:"status",children:[s&&(0,e.jsx)("span",{className:"ask-sr",children:"\u8655\u7406\u4E2D"}),c&&(0,e.jsx)("p",{children:c})]})]})}(0,h.createRoot)(document.getElementById("root")).render(g.default.createElement(n));
