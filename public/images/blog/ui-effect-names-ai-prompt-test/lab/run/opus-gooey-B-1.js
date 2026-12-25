import{a as g,b as h,c as v,d as y}from"./c-57WD6IZV.js";import{b as I}from"./c-57MNAJFG.js";import{a as m,b as u}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var k=r(m(),1),w=r(I(),1);var e=r(m(),1);var a=r(u(),1),f=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",Icon:g,y:76},{id:"image",label:"\u52A0\u5165\u5716\u7247",Icon:v,y:144},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",Icon:h,y:212}],x=(s,t)=>({"--y":`${-s}px`,"--in":`${t*45}ms`,"--out":`${(f.length-1-t)*45}ms`}),A=`
body {
  margin: 0;
  background: #edf1ef;
}

.fab {
  --fill: #d2401f;
  --ink: #1d2523;
  position: fixed;
  right: calc(28px + env(safe-area-inset-right, 0px));
  bottom: calc(28px + env(safe-area-inset-bottom, 0px));
  z-index: 1000;
  width: 64px;
  height: 64px;
  font-family: system-ui, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
}

/* \u6FFE\u93E1\u53EA\u4F5C\u7528\u5728\u9019\u4E00\u5C64\uFF0C\u5716\u793A\u8207\u6587\u5B57\u4FDD\u6301\u6E05\u6670 */
.fab-goo {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 64px;
  height: 276px;
  pointer-events: none;
  filter: url(#fab-goo-filter) drop-shadow(0 5px 9px rgb(70 28 16 / 0.28));
}

.fab-blob {
  position: absolute;
  border-radius: 50%;
  background: var(--fill);
}

.fab-blob-main {
  inset: auto 0 0 0;
  height: 64px;
}

.fab[data-state="closed"] .fab-blob-main {
  animation: fab-absorb 620ms ease-out;
}

@keyframes fab-absorb {
  0%, 45% { transform: scale(1); }
  68% { transform: scale(1.1, 1.06); }
  86% { transform: scale(0.97); }
  100% { transform: scale(1); }
}

/* \u8272\u584A\u8207\u5BE6\u969B\u6309\u9215\u5171\u7528\u540C\u4E00\u7D44\u4F4D\u79FB\uFF0C\u78BA\u4FDD\u540C\u6B65 */
.fab-mover {
  position: absolute;
  left: 6px;
  bottom: 6px;
  width: 52px;
  height: 52px;
  transform: translateY(0) scale(0.6);
  transition: transform 440ms cubic-bezier(0.5, 0, 0.2, 1) var(--out);
}

.fab[data-state="open"] .fab-mover {
  transform: translateY(var(--y)) scale(1);
  transition: transform 620ms cubic-bezier(0.3, 1.35, 0.5, 1) var(--in);
}

.fab-button {
  box-sizing: border-box;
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
  -webkit-tap-highlight-color: transparent;
}

.fab-button::before {
  content: "";
  position: absolute;
  inset: 2px;
  border-radius: 50%;
  background: #fff;
  opacity: 0;
  transition: opacity 150ms;
}

.fab-button:active::before { opacity: 0.22; }

@media (hover: hover) {
  .fab-button:hover::before { opacity: 0.13; }
  .fab-button:active::before { opacity: 0.22; }
}

.fab-button:focus-visible {
  outline: 3px solid var(--ink);
  outline-offset: 3px;
}

.fab-main {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 64px;
  height: 64px;
}

.fab-main svg {
  position: relative;
  transition: transform 420ms cubic-bezier(0.3, 1.35, 0.5, 1);
}

.fab[data-state="open"] .fab-main svg { transform: rotate(135deg); }

.fab-icon {
  position: relative;
  display: grid;
  opacity: 0;
  transition: opacity 120ms;
}

.fab[data-state="open"] .fab-icon {
  opacity: 1;
  transition: opacity 200ms calc(var(--in) + 150ms);
}

.fab-label {
  position: absolute;
  right: calc(100% + 14px);
  top: 50%;
  padding: 7px 12px;
  border-radius: 8px;
  background: #fff;
  color: var(--ink);
  box-shadow: 0 2px 7px rgb(29 37 35 / 0.13);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  opacity: 0;
  transform: translate(10px, -50%);
  transition: opacity 100ms, transform 100ms;
}

.fab[data-state="open"] .fab-label {
  opacity: 1;
  transform: translate(0, -50%);
  transition:
    opacity 200ms calc(var(--in) + 240ms),
    transform 260ms ease-out calc(var(--in) + 240ms);
}

@media (prefers-reduced-motion: reduce) {
  .fab .fab-blob-main { animation: none !important; }
  .fab .fab-mover,
  .fab .fab-main svg,
  .fab .fab-icon,
  .fab .fab-label { transition: none !important; }
}
`;function C({onAction:s}){let[t,c]=(0,e.useState)("idle"),p=(0,e.useRef)(null),i=t==="open",d=()=>{p.current?.focus({preventScroll:!0}),c("closed")};return(0,e.useEffect)(()=>{if(!i)return;let o=n=>{n.key==="Escape"&&d()};return window.addEventListener("keydown",o),()=>window.removeEventListener("keydown",o)},[i]),(0,a.jsxs)("div",{className:"fab","data-state":t,children:[(0,a.jsx)("svg",{width:"0",height:"0",style:{position:"absolute"},"aria-hidden":"true",children:(0,a.jsx)("defs",{children:(0,a.jsxs)("filter",{id:"fab-goo-filter",x:"-100%",y:"-25%",width:"300%",height:"150%",colorInterpolationFilters:"sRGB",children:[(0,a.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"9",result:"blur"}),(0,a.jsx)("feColorMatrix",{in:"blur",type:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"})]})})}),(0,a.jsxs)("div",{className:"fab-goo","aria-hidden":"true",children:[f.map(({id:o,y:n},b)=>(0,a.jsx)("span",{className:"fab-blob fab-mover",style:x(n,b)},o)),(0,a.jsx)("span",{className:"fab-blob fab-blob-main"})]}),(0,a.jsx)("button",{ref:p,type:"button",className:"fab-button fab-main","data-testid":"go","aria-label":"\u65B0\u589E","aria-expanded":i,"aria-controls":"fab-actions",onClick:()=>c(i?"closed":"open"),children:(0,a.jsx)(y,{size:30,strokeWidth:2.25,"aria-hidden":"true"})}),(0,a.jsx)("div",{id:"fab-actions",role:"group","aria-label":"\u65B0\u589E\u9805\u76EE",inert:!i,children:f.map(({id:o,label:n,Icon:b,y:N},z)=>(0,a.jsxs)("button",{type:"button",className:"fab-button fab-mover",style:x(N,z),onClick:()=>{s?.(o),d()},children:[(0,a.jsx)("span",{className:"fab-icon",children:(0,a.jsx)(b,{size:22,strokeWidth:2,"aria-hidden":"true"})}),(0,a.jsx)("span",{className:"fab-label",children:n})]},o))})]})}function l(){return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("style",{children:A}),(0,a.jsx)(C,{onAction:t=>{console.log("action:",t)}})]})}(0,w.createRoot)(document.getElementById("root")).render(k.default.createElement(l));
