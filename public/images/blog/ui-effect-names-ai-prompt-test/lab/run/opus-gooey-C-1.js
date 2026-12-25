import{b as v}from"./c-57MNAJFG.js";import{a as d,b as l}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var m=r(d(),1),u=r(v(),1);var i=r(d(),1),t=r(l(),1),x=84,y=72,c=35,p=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M13.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"}),(0,t.jsx)("path",{d:"M13.5 3v5.5H19"}),(0,t.jsx)("path",{d:"M12 12v5M9.5 14.5h5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("rect",{x:"3.5",y:"4.5",width:"17",height:"15",rx:"2.5"}),(0,t.jsx)("circle",{cx:"8.75",cy:"9.5",r:"1.5"}),(0,t.jsx)("path",{d:"m4 17 4.6-4.1a1.5 1.5 0 0 1 2 0L13 15l2-1.8a1.5 1.5 0 0 1 2 0l3.3 3"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M3.5 7a2 2 0 0 1 2-2h3.7a2 2 0 0 1 1.5.7L12 7.2h6.5a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"}),(0,t.jsx)("path",{d:"M12 10.5v5M9.5 13h5"})]})}],w=`
body { margin: 0; background: #e9edeb; }

.fab {
  --goo: #0b5d57;
  --spring: cubic-bezier(.45, 1.4, .6, 1);
  position: fixed;
  right: calc(28px + env(safe-area-inset-right, 0px));
  bottom: calc(28px + env(safe-area-inset-bottom, 0px));
  width: 64px;
  height: 64px;
  z-index: 1000;
  font-family: "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", system-ui, sans-serif;
}
.fab *, .fab *::before { box-sizing: border-box; }
.fab-defs { position: absolute; width: 0; height: 0; }

/* \u5E95\u5C64\uFF1A\u53EA\u6709\u8272\u584A\uFF0C\u6FFE\u93E1\u53EA\u4F5C\u7528\u5728\u9019\u88E1 */
.fab-goo {
  position: absolute;
  right: -28px;
  bottom: -28px;
  width: 120px;
  height: 344px;
  pointer-events: none;
  filter: url(#fab-goo-filter) drop-shadow(0 5px 9px rgba(5, 45, 42, .28));
}
.fab-blob {
  position: absolute;
  right: 34px;
  bottom: 34px;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--goo);
}
.fab-blob-main { right: 28px; bottom: 28px; width: 64px; height: 64px; }

/* \u8272\u584A\u8207\u6309\u9215\u5171\u7528\u540C\u4E00\u7D44\u4F4D\u79FB\uFF0C\u5169\u5C64\u624D\u6703\u5B8C\u5168\u540C\u6B65 */
.fab-move {
  transform: translate3d(0, 0, 0) scale(.8);
  transition: transform 430ms var(--spring) var(--close-delay);
}
.fab[data-open="true"] .fab-move {
  transform: translate3d(0, var(--y), 0) scale(1);
  transition-delay: var(--open-delay);
}

/* \u4E0A\u5C64\uFF1A\u771F\u6B63\u7684\u6309\u9215\u8207\u5716\u793A\uFF0C\u4E0D\u5957\u6FFE\u93E1 */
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
  inset: 0;
  border-radius: 50%;
  background: #fff;
  opacity: 0;
  transition: opacity 140ms ease;
}
@media (hover: hover) {
  .fab button:hover::before { opacity: .12; }
}
.fab button:active::before { opacity: .22; }
.fab button:focus-visible { outline: 3px solid #0b5d57; outline-offset: 3px; }

.fab svg {
  position: relative;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.fab .fab-main { inset: 0; width: 64px; height: 64px; z-index: 2; }
.fab-main svg {
  width: 28px;
  height: 28px;
  stroke-width: 2.2;
  transition: transform 500ms var(--spring);
}
.fab[data-open="true"] .fab-main svg { transform: rotate(45deg); }

.fab .fab-action { right: 6px; bottom: 6px; width: 52px; height: 52px; }
.fab-action svg {
  width: 24px;
  height: 24px;
  opacity: 0;
  transition: opacity 110ms ease;
}
.fab[data-open="true"] .fab-action svg {
  opacity: 1;
  transition: opacity 180ms ease 140ms;
}

.fab-label {
  position: absolute;
  right: calc(100% + 12px);
  top: 50%;
  padding: 7px 12px;
  border-radius: 9px;
  background: #fff;
  color: #17302d;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  opacity: 0;
  transform: translate(8px, -50%);
  transition: opacity 100ms ease, transform 100ms ease;
}
.fab[data-open="true"] .fab-label {
  opacity: 1;
  transform: translate(0, -50%);
  transition: opacity 180ms ease 260ms, transform 240ms ease-out 260ms;
}

@media (prefers-reduced-motion: reduce) {
  .fab .fab-move,
  .fab .fab-main svg { transition: none !important; }
  .fab .fab-action svg,
  .fab .fab-label { transition: opacity 120ms ease !important; }
}
`,h=o=>({"--y":`${-(x+y*o)}px`,"--open-delay":`${(p.length-1-o)*c}ms`,"--close-delay":`${o*c}ms`});function k({onAction:o}){let[e,s]=(0,i.useState)(!1),b=(0,i.useRef)(null);(0,i.useEffect)(()=>{if(!e)return;let a=n=>{n.key==="Escape"&&(b.current?.focus(),s(!1))};return window.addEventListener("keydown",a),()=>window.removeEventListener("keydown",a)},[e]);let g=a=>{b.current?.focus(),s(!1),o?.(a)};return(0,t.jsxs)("div",{className:"fab","data-open":e,children:[(0,t.jsx)("svg",{className:"fab-defs","aria-hidden":"true",children:(0,t.jsx)("defs",{children:(0,t.jsxs)("filter",{id:"fab-goo-filter",x:"-20%",y:"-10%",width:"140%",height:"120%",colorInterpolationFilters:"sRGB",children:[(0,t.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"10",result:"blur"}),(0,t.jsx)("feColorMatrix",{in:"blur",type:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10",result:"goo"}),(0,t.jsx)("feComposite",{in:"SourceGraphic",in2:"goo",operator:"over"})]})})}),(0,t.jsxs)("div",{className:"fab-goo","aria-hidden":"true",children:[p.map((a,n)=>(0,t.jsx)("span",{className:"fab-blob fab-move",style:h(n)},a.id)),(0,t.jsx)("span",{className:"fab-blob fab-blob-main"})]}),(0,t.jsx)("button",{ref:b,type:"button",className:"fab-main","data-testid":"go","aria-label":e?"\u6536\u5408\u65B0\u589E\u9078\u55AE":"\u5C55\u958B\u65B0\u589E\u9078\u55AE","aria-expanded":e,"aria-controls":"fab-actions",onClick:()=>s(a=>!a),children:(0,t.jsx)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:(0,t.jsx)("path",{d:"M12 5v14M5 12h14"})})}),(0,t.jsx)("div",{id:"fab-actions",role:"group","aria-label":"\u65B0\u589E\u9805\u76EE",inert:!e,children:p.map((a,n)=>(0,t.jsxs)("button",{type:"button",className:"fab-action fab-move",style:h(n),onClick:()=>g(a.id),children:[(0,t.jsx)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:a.icon}),(0,t.jsx)("span",{className:"fab-label",children:a.label})]},a.id))})]})}function f(){return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("style",{children:w}),(0,t.jsx)(k,{onAction:e=>{}})]})}(0,u.createRoot)(document.getElementById("root")).render(m.default.createElement(f));
