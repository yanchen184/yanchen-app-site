import{b as x}from"./c-57MNAJFG.js";import{a as c,b as p}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var h=n(c(),1),v=n(x(),1);var i=n(c(),1),a=n(p(),1),s=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",y:78,icon:(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("path",{d:"M13.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"}),(0,a.jsx)("path",{d:"M13.5 3v5.5H19M12 12v5.5M9.25 14.75h5.5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",y:148,icon:(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("rect",{x:"3.5",y:"4.5",width:"17",height:"15",rx:"2"}),(0,a.jsx)("circle",{cx:"8.75",cy:"9.5",r:"1.5"}),(0,a.jsx)("path",{d:"m4 17 4.5-4 3.5 3 3.5-4 5 5"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",y:218,icon:(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("path",{d:"M3.5 7a2 2 0 0 1 2-2h3.8l2.2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"}),(0,a.jsx)("path",{d:"M12 10.5v5.5M9.25 13.25h5.5"})]})}],y=`
.fab {
  --color: #d6421f;
  --main: 64px;
  --item: 52px;
  --move: 380ms cubic-bezier(.5, 0, .3, 1);
  position: fixed;
  right: max(28px, env(safe-area-inset-right));
  bottom: max(28px, env(safe-area-inset-bottom));
  z-index: 1000;
  width: var(--main);
  height: var(--main);
  font-family: system-ui, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
}
.fab[data-open="true"] {
  --move: 560ms cubic-bezier(.3, 1.45, .5, 1);
}
.fab *, .fab *::before { box-sizing: border-box; }

.fab-defs { position: absolute; width: 0; height: 0; }

/* \u5E95\u5C64\uFF1A\u53EA\u6709\u8272\u584A\uFF0C\u5957\u7528 gooey \u6FFE\u93E1 */
.fab-goo {
  position: absolute;
  left: -24px;
  right: -24px;
  bottom: -24px;
  height: 340px;
  pointer-events: none;
  filter: url(#fab-goo-filter) drop-shadow(0 5px 9px rgb(90 25 10 / .28));
}
.fab-blob {
  position: absolute;
  left: 50%;
  border-radius: 50%;
  background: var(--color);
}
.fab-blob-main {
  bottom: 24px;
  width: var(--main);
  height: var(--main);
  margin-left: calc(var(--main) / -2);
  transition: transform 420ms cubic-bezier(.3, 1.9, .5, 1) 120ms;
}
.fab[data-open="true"] .fab-blob-main { transform: scale(.93); }
.fab:has(.fab-main:active) .fab-blob-main {
  transform: scale(.87);
  transition: transform 90ms ease-out;
}
.fab-blob-item {
  bottom: 30px;
  width: var(--item);
  height: var(--item);
  margin-left: calc(var(--item) / -2);
}

/* \u8272\u584A\u8207\u6309\u9215\u5171\u7528\u540C\u4E00\u7D44\u4F4D\u79FB\uFF0C\u5169\u5C64\u624D\u6703\u5B8C\u5168\u540C\u6B65 */
.fab-blob-item, .fab-item {
  transform: translateY(0) scale(.7);
  transition: transform var(--move) var(--delay);
}
.fab[data-open="true"] .fab-blob-item,
.fab[data-open="true"] .fab-item {
  transform: translateY(var(--y)) scale(1);
}

/* \u4E0A\u5C64\uFF1A\u6E05\u6670\u7684\u5716\u793A\u3001\u6587\u5B57\u8207\u9EDE\u64CA\u5340\u57DF */
.fab button {
  position: absolute;
  display: grid;
  place-items: center;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #fff;
  font: inherit;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.fab button::before {
  content: "";
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  background: #fff;
  opacity: 0;
  transition: opacity 150ms;
}
@media (hover: hover) {
  .fab button:hover::before { opacity: .13; }
}
.fab button:active::before { opacity: .22; }
.fab button:focus-visible {
  outline: 3px solid #26211f;
  outline-offset: 3px;
}
.fab svg.fab-icon {
  position: relative;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.fab button.fab-main { inset: 0; width: 100%; height: 100%; }
.fab-main .fab-icon {
  stroke-width: 2.2;
  transition: transform 460ms cubic-bezier(.3, 1.45, .5, 1);
}
.fab[data-open="true"] .fab-main .fab-icon { transform: rotate(135deg); }

.fab button.fab-item {
  left: 6px;
  bottom: 6px;
  width: var(--item);
  height: var(--item);
}
.fab-item .fab-icon, .fab-label {
  opacity: 0;
  transition: opacity 90ms, transform 90ms;
}
.fab-label {
  position: absolute;
  right: calc(100% + 14px);
  padding: 7px 12px;
  border-radius: 8px;
  background: #fff;
  color: #26211f;
  box-shadow: 0 1px 6px rgb(60 25 15 / .2);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  transform: translateX(10px);
}
.fab[data-open="true"] .fab-item .fab-icon,
.fab[data-open="true"] .fab-label {
  opacity: 1;
  transform: none;
  transition: opacity 200ms, transform 260ms ease-out;
  transition-delay: calc(var(--delay) + 170ms);
}

@media (prefers-reduced-motion: reduce) {
  .fab *, .fab *::before {
    transition-duration: 1ms !important;
    transition-delay: 0ms !important;
  }
}
`;function u({size:r=24,children:e}){return(0,a.jsx)("svg",{className:"fab-icon",width:r,height:r,viewBox:"0 0 24 24","aria-hidden":"true",children:e})}function b({onAction:r}){let[e,f]=(0,i.useState)(!1),l=(0,i.useRef)(null),m=()=>{f(!1),l.current?.focus()};(0,i.useEffect)(()=>{if(!e)return;let t=o=>{o.key==="Escape"&&m()};return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)},[e]);let g=t=>{r?.(t),m()},d=(t,o)=>({"--y":`${-t.y}px`,"--delay":`${(s.length-1-o)*45}ms`});return(0,a.jsxs)("div",{className:"fab","data-open":e,children:[(0,a.jsx)("style",{children:y}),(0,a.jsx)("svg",{className:"fab-defs","aria-hidden":"true",children:(0,a.jsx)("defs",{children:(0,a.jsxs)("filter",{id:"fab-goo-filter",colorInterpolationFilters:"sRGB",children:[(0,a.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"10",result:"blur"}),(0,a.jsx)("feColorMatrix",{in:"blur",type:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"})]})})}),(0,a.jsxs)("div",{className:"fab-goo","aria-hidden":"true",children:[s.map((t,o)=>(0,a.jsx)("span",{className:"fab-blob fab-blob-item",style:d(t,o)},t.id)),(0,a.jsx)("span",{className:"fab-blob fab-blob-main"})]}),(0,a.jsx)("button",{ref:l,type:"button",className:"fab-main","data-testid":"go","aria-label":e?"\u6536\u5408\u65B0\u589E\u9078\u55AE":"\u5C55\u958B\u65B0\u589E\u9078\u55AE","aria-expanded":e,"aria-controls":"fab-actions",onClick:()=>f(t=>!t),children:(0,a.jsx)(u,{size:28,children:(0,a.jsx)("path",{d:"M12 5v14M5 12h14"})})}),(0,a.jsx)("div",{id:"fab-actions",role:"group","aria-label":"\u65B0\u589E",inert:!e,children:s.map((t,o)=>(0,a.jsxs)("button",{type:"button",className:"fab-item",style:d(t,o),onClick:()=>g(t.id),children:[(0,a.jsx)(u,{children:t.icon}),(0,a.jsx)("span",{className:"fab-label",children:t.label})]},t.id))})]})}(0,v.createRoot)(document.getElementById("root")).render(h.default.createElement(b));
