import{b as y}from"./c-57MNAJFG.js";import{a as h,b as u}from"./c-K5K75P3W.js";import{b as s}from"./c-427Z5ASM.js";var x=s(h(),1),g=s(y(),1);var i=s(h(),1),e=s(u(),1),k=5e3,w=Array.from({length:16},(o,n)=>2+n*2.2),v=`
*, *::before, *::after { box-sizing: border-box; }

body { margin: 0; background: #10201f; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 32px 20px;
  background: #10201f;
  color: #e6efe9;
  color-scheme: dark;
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
}

.ask { width: 100%; max-width: 620px; }

.ask-label {
  display: block;
  margin: 0 0 18px 2px;
  font-size: 26px;
  font-weight: 600;
  line-height: 1.35;
}

.box {
  position: relative;
  padding: 20px 14px 14px 20px;
  border-radius: 20px;
  background: #182c2a;
  box-shadow: inset 0 0 0 1.5px #35504c;
  transition: box-shadow .25s ease;
}
.box:focus-within { box-shadow: inset 0 0 0 1.5px #7f9f97; }
.box[data-busy="true"] { box-shadow: inset 0 0 0 1.5px #2b4541; }

.input {
  display: block;
  width: 100%;
  min-height: 104px;
  max-height: 40vh;
  padding: 0 6px 0 0;
  border: 0;
  outline: 0;
  resize: none;
  field-sizing: content;
  background: transparent;
  color: inherit;
  caret-color: #edffa6;
  font: inherit;
  font-size: 17px;
  line-height: 1.7;
  transition: color .25s ease;
}
.input::placeholder { color: #8fa8a1; opacity: 1; }
.box[data-busy="true"] .input { color: #a3b8b1; }

.actions { display: flex; justify-content: flex-end; margin-top: 12px; }

.go {
  min-width: 104px;
  min-height: 44px;
  padding: 0 22px;
  border: 0;
  border-radius: 12px;
  background: #e4f59a;
  color: #17251a;
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color .2s ease, color .2s ease, transform .1s ease;
}
.go:hover { background: #f0ffb0; }
.go:active { transform: scale(.97); }
.go:focus-visible { outline: 2px solid #edffa6; outline-offset: 3px; }
.go[aria-disabled="true"] {
  background: #25403c;
  color: #b4c8c1;
  cursor: default;
  transform: none;
}

.light {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transition: opacity .5s ease, visibility 0s .5s;
}
.box[data-busy="true"] .light {
  opacity: 1;
  visibility: visible;
  transition: opacity .3s ease, visibility 0s;
}
.light rect {
  x: .75px;
  y: .75px;
  width: calc(100% - 1.5px);
  height: calc(100% - 1.5px);
  rx: 19.25px;
  fill: none;
  stroke: #e9ff8f;
  stroke-opacity: .17;
  stroke-width: 2;
  animation: flow 2.5s linear infinite;
}
.light .halo { filter: blur(7px); }
.light .halo rect { stroke-width: 7; stroke-opacity: .12; }

@keyframes flow {
  from { stroke-dashoffset: var(--len); }
  to { stroke-dashoffset: calc(var(--len) - 100px); }
}

.answer {
  min-height: 32px;
  margin: 22px 2px 0;
  font-size: 17px;
  line-height: 32px;
}
.answer span { display: block; animation: appear .45s ease-out both; }

@keyframes appear {
  from { opacity: 0; transform: translateY(6px); }
}

@media (max-width: 420px) {
  .ask-label { font-size: 23px; }
  .answer { font-size: 16px; }
}

@media (prefers-reduced-motion: reduce) {
  .light rect { animation: none; stroke-dasharray: none !important; stroke-opacity: .07; }
  .light .halo rect { stroke-opacity: .03; }
  .answer span { animation: none; }
  .go, .input, .box { transition: none; }
}
`;function m(){return w.map(o=>(0,e.jsx)("rect",{pathLength:"100",style:{"--len":`${o}px`,strokeDasharray:`${o}px ${100-o}px`}},o))}function r(){let[o,n]=(0,i.useState)(""),[a,l]=(0,i.useState)(!1),[p,c]=(0,i.useState)(""),d=(0,i.useRef)("");(0,i.useEffect)(()=>{if(!a)return;let t=setTimeout(()=>{c(d.current?"\u6536\u5230\u4F60\u7684\u554F\u984C\u4E86\uFF0C\u9019\u662F\u4E00\u5247\u793A\u7BC4\u56DE\u7B54\u3002":"\u4F60\u9084\u6C92\u5BEB\u554F\u984C\uFF0C\u60F3\u5230\u4EC0\u9EBC\u90FD\u53EF\u4EE5\u554F\u6211\u3002"),l(!1)},k);return()=>clearTimeout(t)},[a]);function f(t){t?.preventDefault(),!a&&(d.current=o.trim(),c(""),l(!0))}function b(t){t.key==="Enter"&&(t.ctrlKey||t.metaKey)&&!t.nativeEvent.isComposing&&f(t)}return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:v}),(0,e.jsxs)("form",{className:"ask",onSubmit:f,children:[(0,e.jsx)("label",{className:"ask-label",htmlFor:"question",children:"\u60F3\u554F\u4EC0\u9EBC\uFF1F"}),(0,e.jsxs)("div",{className:"box","data-busy":a,children:[(0,e.jsx)("textarea",{id:"question",className:"input",rows:4,placeholder:"\u5728\u9019\u88E1\u8F38\u5165\u4F60\u7684\u554F\u984C",value:o,readOnly:a,onChange:t=>n(t.target.value),onKeyDown:b}),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{type:"submit",className:"go","data-testid":"go","aria-disabled":a,children:a?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})}),(0,e.jsxs)("svg",{className:"light","aria-hidden":"true",children:[(0,e.jsx)("g",{className:"halo",children:(0,e.jsx)(m,{})}),(0,e.jsx)("g",{children:(0,e.jsx)(m,{})})]})]}),(0,e.jsx)("div",{className:"answer",role:"status","aria-busy":a,children:p&&(0,e.jsx)("span",{children:p})})]})]})}(0,g.createRoot)(document.getElementById("root")).render(x.default.createElement(r));
