import{b as N}from"./c-57MNAJFG.js";import{a as f,b}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var x=n(f(),1),k=n(N(),1);var t=n(f(),1),e=n(b(),1),E=5e3,h=24,z=26,A=Array.from({length:h},(i,o)=>(o+1)/h*z),S=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; background: #121a1b; }

.ask-page {
  --surface: #1a2425;
  --line: #334143;
  --text: #edf1ee;
  --muted: #9aaaa9;
  --accent: #f2c078;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
  background: #121a1b;
  color: var(--text);
  color-scheme: dark;
  font-family: "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", system-ui, sans-serif;
}

.ask { width: 100%; max-width: 600px; }

.ask-label {
  display: block;
  margin: 0 0 14px 2px;
  font-size: 22px;
  font-weight: 600;
  line-height: 1.4;
}

.ask-box {
  position: relative;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--surface);
  transition: border-color 200ms ease;
}
.ask-box:focus-within { border-color: #5d706f; }
.ask-box[data-busy="true"] { border-color: var(--line); }

.ask-input {
  display: block;
  width: 100%;
  min-height: 116px;
  max-height: 40vh;
  padding: 18px 18px 8px;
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
.ask-input::placeholder { color: var(--muted); opacity: 1; }
.ask-input:read-only { color: var(--muted); }

.ask-bar {
  display: flex;
  justify-content: flex-end;
  padding: 8px 10px 10px;
}

.ask-send {
  min-width: 96px;
  min-height: 44px;
  padding: 0 20px;
  border: 0;
  border-radius: 10px;
  background: var(--accent);
  color: #241a0b;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color 200ms ease, color 200ms ease, transform 120ms ease;
}
@media (hover: hover) {
  .ask-send:not([aria-disabled="true"]):hover { background: #f8d096; }
}
.ask-send:not([aria-disabled="true"]):active { transform: scale(0.97); }
.ask-send:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
.ask-send[aria-disabled="true"] {
  background: #2a3738;
  color: #b4c1bf;
  cursor: default;
}

.beam {
  position: absolute;
  inset: -1px;
  width: calc(100% + 2px);
  height: calc(100% + 2px);
  overflow: visible;
  pointer-events: none;
  opacity: 1;
  animation: beam-in 400ms ease-out;
  transition: opacity 700ms ease-out, visibility 0s;
}
.beam[data-on="false"] {
  opacity: 0;
  visibility: hidden;
  transition: opacity 700ms ease-out, visibility 0s 700ms;
}
.beam rect {
  x: 0.5px;
  y: 0.5px;
  width: calc(100% - 1px);
  height: calc(100% - 1px);
  rx: 15.5px;
  ry: 15.5px;
  fill: none;
  stroke: #ffd596;
  stroke-width: 1.25px;
  stroke-opacity: 0.1;
  animation: beam-run 3s linear infinite;
}
@keyframes beam-in { from { opacity: 0; } }
@keyframes beam-run {
  from { stroke-dashoffset: var(--len); }
  to { stroke-dashoffset: calc(var(--len) - 100px); }
}

.ask-answer {
  min-height: 28px;
  margin: 18px 2px 0;
  font-size: 16px;
  line-height: 28px;
}
.ask-answer p { margin: 0; animation: answer-in 350ms ease-out; }
@keyframes answer-in {
  from { opacity: 0; transform: translateY(4px); }
}

@media (prefers-reduced-motion: reduce) {
  .beam rect {
    animation: none;
    stroke-dasharray: none !important;
    stroke-opacity: 0.04;
  }
  .ask-answer p { animation: none; }
  .ask-send { transition: none; }
}
`;function B({on:i}){return(0,e.jsx)("svg",{className:"beam","data-on":i,"aria-hidden":"true",children:A.map(o=>(0,e.jsx)("rect",{pathLength:"100",style:{"--len":`${o}px`,strokeDasharray:`${o}px ${100-o}px`}},o))})}function c(){let[i,o]=(0,t.useState)(""),[s,d]=(0,t.useState)(!1),[l,m]=(0,t.useState)(""),[p,g]=(0,t.useState)(0),r=(0,t.useRef)(null);(0,t.useEffect)(()=>()=>clearTimeout(r.current),[]);function u(a){if(a?.preventDefault(),s)return;let v=i.trim()==="";m(""),d(!0),g(w=>w+1),clearTimeout(r.current),r.current=setTimeout(()=>{m(v?"\u4F60\u6C92\u6709\u8F38\u5165\u554F\u984C\uFF0C\u60F3\u804A\u9EDE\u4EC0\u9EBC\u5462\uFF1F":"\u9019\u662F\u4E00\u5247\u793A\u7BC4\u56DE\u7B54\uFF0C\u5C1A\u672A\u63A5\u4E0A\u6A21\u578B\u3002"),d(!1)},E)}function y(a){a.key==="Enter"&&(a.ctrlKey||a.metaKey)&&!a.nativeEvent.isComposing&&u(a)}return(0,e.jsxs)("main",{className:"ask-page",children:[(0,e.jsx)("style",{children:S}),(0,e.jsxs)("form",{className:"ask",onSubmit:u,children:[(0,e.jsx)("label",{className:"ask-label",htmlFor:"question",children:"\u60F3\u554F\u4EC0\u9EBC\uFF1F"}),(0,e.jsxs)("div",{className:"ask-box","data-busy":s,children:[(0,e.jsx)("textarea",{id:"question",className:"ask-input",rows:3,value:i,placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C",readOnly:s,onChange:a=>o(a.target.value),onKeyDown:y}),(0,e.jsx)("div",{className:"ask-bar",children:(0,e.jsx)("button",{type:"submit",className:"ask-send","data-testid":"go","aria-disabled":s,children:s?"\u8655\u7406\u4E2D":"\u9001\u51FA"})}),p>0&&(0,e.jsx)(B,{on:s},p)]}),(0,e.jsx)("div",{className:"ask-answer",role:"status",children:l&&(0,e.jsx)("p",{children:l})})]})]})}(0,k.createRoot)(document.getElementById("root")).render(x.default.createElement(c));
