import{b as A}from"./c-57MNAJFG.js";import{a as x,b}from"./c-K5K75P3W.js";import{b as m}from"./c-427Z5ASM.js";var w=m(x(),1),M=m(A(),1);var r=m(x(),1),e=m(b(),1),y=5e3;function z(s){return s.trim()?"\u9019\u662F\u793A\u7BC4\u56DE\u7B54\uFF0C\u5C1A\u672A\u9023\u63A5 AI \u6A21\u578B\u3002":"\u6C92\u6709\u6536\u5230\u6587\u5B57\uFF0C\u60F3\u554F\u4EC0\u9EBC\u90FD\u53EF\u4EE5\u3002"}var u=1e3,g=64,v=`M0 ${g/2}H${u}`,E=[0,1,2];function I(s,p){let a=Math.min(s/y,1),i=s/1e3,d=Math.min(s/260,1),c=Math.min((1-a)/.28,1),n=24*d*c*c*(1-p*.27),o=p*.42,l=(1-a)**1.4,t="";for(let f=0;f<=100;f++){let h=f/100,N=.5*Math.sin(Math.PI*h)*Math.sin(i*5.2-o)+.38*Math.sin(2*Math.PI*h)*Math.sin(i*7.1-o)+.42*l*Math.sin(5*Math.PI*h)*Math.sin(i*10.5-o)+.26*l*Math.sin(9*Math.PI*h)*Math.sin(i*14-o);t+=`${f?"L":"M"}${h*u} ${(g/2+N*n).toFixed(2)}`}return t}function T({active:s}){let p=(0,r.useRef)([]);return(0,r.useEffect)(()=>{if(!s||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;let a=[...p.current],i=performance.now(),d,c=n=>{let o=Math.max(0,n-i);a.forEach((l,t)=>l?.setAttribute("d",I(o,t))),d=requestAnimationFrame(c)};return d=requestAnimationFrame(c),()=>{cancelAnimationFrame(d),a.forEach(n=>n?.setAttribute("d",v))}},[s]),(0,e.jsx)("svg",{className:"ask-string",viewBox:`0 0 ${u} ${g}`,preserveAspectRatio:"none","aria-hidden":"true",children:E.map(a=>(0,e.jsx)("path",{ref:i=>{p.current[a]=i},d:v,className:`strand strand-${a}`,vectorEffect:"non-scaling-stroke"},a))})}function k(){let[s,p]=(0,r.useState)(""),[a,i]=(0,r.useState)("idle"),[d,c]=(0,r.useState)(""),n=a==="thinking";(0,r.useEffect)(()=>{if(!n)return;let t=setTimeout(()=>{c(z(s)),i("done")},y);return()=>clearTimeout(t)},[n,s]);function o(t){t?.preventDefault(),!n&&(c(""),i("thinking"))}function l(t){t.key==="Enter"&&(t.ctrlKey||t.metaKey)&&!t.nativeEvent.isComposing&&o(t)}return(0,e.jsxs)("main",{className:"ask-page",children:[(0,e.jsx)("style",{children:$}),(0,e.jsxs)("form",{className:"ask","data-phase":a,onSubmit:o,children:[(0,e.jsx)("label",{className:"ask-label",htmlFor:"question",children:"\u60F3\u554F\u4EC0\u9EBC\uFF1F"}),(0,e.jsx)("textarea",{id:"question",className:"ask-input",rows:4,value:s,readOnly:n,placeholder:"\u4F8B\u5982\uFF1A\u600E\u9EBC\u628A\u4E00\u5C01\u9577\u4FE1\u5BEB\u5F97\u66F4\u77ED","aria-describedby":"ask-hint",onChange:t=>p(t.target.value),onKeyDown:l}),(0,e.jsx)(T,{active:n}),(0,e.jsxs)("div",{className:"ask-foot",children:[(0,e.jsxs)("div",{className:"ask-result",children:[a==="idle"&&(0,e.jsx)("span",{id:"ask-hint",className:"ask-hint",children:"Ctrl \u6216 \u2318 + Enter \u9001\u51FA"}),(0,e.jsxs)("div",{role:"status",children:[n&&(0,e.jsx)("span",{className:"ask-hint",children:"\u6B63\u5728\u6574\u7406\u56DE\u7B54"}),a==="done"&&(0,e.jsx)("p",{className:"ask-answer",children:d})]})]}),(0,e.jsx)("button",{type:"submit",className:"ask-go","data-testid":"go","aria-disabled":n,children:n?"\u8655\u7406\u4E2D":"\u9001\u51FA"})]})]})]})}var $=`
:root {
  color-scheme: light;
  --mist: #d9e1df;
  --panel: #f8faf9;
  --ink: #10211d;
  --muted: #566661;
  --line: #b3c0bc;
  --pine: #12382f;
  --ember: #d94f22;
  --ease: cubic-bezier(.2, .7, .2, 1);
}

* { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--mist);
}

.ask-page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  grid-template-columns: minmax(0, 660px);
  place-content: center;
  padding: 32px 16px;
  color: var(--ink);
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei UI",
    "Microsoft JhengHei", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.ask {
  overflow: hidden;
  background: var(--panel);
  border-radius: 20px;
  box-shadow:
    0 0 0 1px rgb(16 56 47 / .07),
    0 2px 4px rgb(16 56 47 / .05),
    0 28px 56px -20px rgb(16 56 47 / .26);
}

.ask-label {
  display: block;
  padding: 30px 36px 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.5;
}

.ask-input {
  display: block;
  width: 100%;
  min-height: 168px;
  max-height: 44vh;
  padding: 12px 36px 8px;
  field-sizing: content;
  resize: none;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--ink);
  caret-color: var(--ember);
  font: inherit;
  font-size: 23px;
  line-height: 1.6;
  transition: color .5s var(--ease);
}

.ask-input::placeholder {
  color: #6f7f7a;
  opacity: 1;
}

.ask-input::selection {
  background: #f6cdbd;
}

.ask[data-phase="thinking"] .ask-input {
  color: var(--muted);
}

.ask-string {
  display: block;
  width: 100%;
  height: 64px;
  pointer-events: none;
}

.strand {
  fill: none;
  stroke: var(--line);
  stroke-width: 1;
  transition: stroke .4s var(--ease), opacity .4s var(--ease);
}

.strand-1, .strand-2 { opacity: 0; }

.ask:has(.ask-input:focus) .strand { stroke: var(--pine); }

.ask[data-phase="thinking"] .strand {
  stroke: var(--ember);
  stroke-width: 1.5;
}
.ask[data-phase="thinking"] .strand-1 { opacity: .45; }
.ask[data-phase="thinking"] .strand-2 { opacity: .2; }

.ask-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 0 28px 28px 36px;
}

.ask-result {
  flex: 1;
  min-width: 0;
  min-height: 28px;
  display: flex;
  align-items: center;
}

.ask-hint {
  color: var(--muted);
  font-size: 14px;
  line-height: 28px;
}

.ask-answer {
  margin: 0;
  font-size: 18px;
  font-weight: 500;
  line-height: 28px;
  animation: reveal .8s var(--ease) both;
}

@keyframes reveal {
  from { clip-path: inset(0 100% 0 0); }
  to { clip-path: inset(0 0 0 0); }
}

.ask-go {
  flex: none;
  min-width: 108px;
  height: 48px;
  padding: 0 24px;
  border: 0;
  border-radius: 12px;
  background: var(--pine);
  color: #f8faf9;
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background .2s, color .3s, transform .2s var(--ease);
}

.ask-go:hover { background: #1c5145; }
.ask-go:active { transform: scale(.97); }

.ask-go:focus-visible {
  outline: 2px solid var(--ember);
  outline-offset: 3px;
}

.ask-go[aria-disabled="true"] {
  background: #e1e8e5;
  color: var(--muted);
  cursor: default;
  transform: none;
}

@media (max-width: 560px) {
  .ask-label { padding: 24px 20px 0; }
  .ask-input { padding: 10px 20px 8px; font-size: 20px; }
  .ask-foot {
    flex-direction: column;
    align-items: stretch;
    gap: 20px;
    padding: 0 20px 20px;
  }
  .ask-result { flex: none; }
  .ask-answer { font-size: 16px; }
}

@media (pointer: coarse) {
  #ask-hint { visibility: hidden; }
}

@media (prefers-reduced-motion: reduce) {
  .ask *, .ask { animation: none !important; transition: none !important; }
}
`;(0,M.createRoot)(document.getElementById("root")).render(w.default.createElement(k));
