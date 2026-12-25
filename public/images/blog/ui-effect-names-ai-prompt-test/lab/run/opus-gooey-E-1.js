import{a as l}from"./c-UT543AQW.js";import{b as E}from"./c-57MNAJFG.js";import{a as h,b as g}from"./c-K5K75P3W.js";import{b as s}from"./c-427Z5ASM.js";var x=s(h(),1),k=s(E(),1);var i=s(h(),1);var t=s(g(),1),o=56,r=48,v=66,y=62,I=24,p=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M13.5 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9z"}),(0,t.jsx)("path",{d:"M13.5 3.5V9H19"}),(0,t.jsx)("path",{d:"M12 12v5M9.5 14.5h5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("rect",{x:"3.5",y:"4.5",width:"17",height:"15",rx:"2.5"}),(0,t.jsx)("circle",{cx:"8.75",cy:"9.5",r:"1.5"}),(0,t.jsx)("path",{d:"m4 17 4.6-4.1a1.5 1.5 0 0 1 2 0l2.4 2.1 2-1.9a1.5 1.5 0 0 1 2.1 0l3.2 3.1"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M3.5 17.5v-11a2 2 0 0 1 2-2h3.7a2 2 0 0 1 1.5.7l1.5 1.8h6.3a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"}),(0,t.jsx)("path",{d:"M12 10.5v5M9.5 13h5"})]})}],M=o/2+v+y*(p.length-1)+r/2+I,N=`
:root {
  color-scheme: light;
}

body {
  margin: 0;
  background: #edf2ef;
}

.fab {
  --fab-surface: #0f5c4a;
  --fab-icon: #f3fbf7;
  --fab-ink: #12352c;
  position: fixed;
  right: calc(24px + env(safe-area-inset-right, 0px));
  bottom: calc(24px + env(safe-area-inset-bottom, 0px));
  z-index: 1000;
  pointer-events: none;
  font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
}

.fab-btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--fab-icon);
  font: inherit;
  cursor: pointer;
  pointer-events: auto;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 140ms ease;
}

.fab-btn:focus-visible {
  outline: 3px solid var(--fab-ink);
  outline-offset: 3px;
}

.fab-btn:active {
  background: rgb(255 255 255 / 0.2);
}

@media (hover: hover) {
  .fab-btn:hover:not(:active) {
    background: rgb(255 255 255 / 0.12);
  }
}

.fab-btn svg {
  display: block;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.fab-plus {
  transition: transform 320ms cubic-bezier(0.3, 1.4, 0.5, 1);
}

.fab[data-open="true"] .fab-plus {
  transform: rotate(45deg);
}

.fab-icon {
  opacity: 0;
  transform: scale(0.6);
  transition: opacity 90ms ease, transform 160ms ease;
}

.fab-label {
  position: absolute;
  top: 50%;
  right: calc(100% + 12px);
  padding: 6px 11px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 1px 4px rgb(18 53 44 / 0.16);
  color: var(--fab-ink);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
  white-space: nowrap;
  opacity: 0;
  transform: translate(8px, -50%);
  transition: opacity 90ms ease, transform 120ms ease;
}

.fab[data-open="true"] .fab-icon {
  opacity: 1;
  transform: none;
  transition: opacity 180ms ease, transform 260ms ease;
  transition-delay: calc(80ms + var(--i) * 45ms);
}

.fab[data-open="true"] .fab-label {
  opacity: 1;
  transform: translate(0, -50%);
  transition: opacity 180ms ease, transform 240ms ease;
  transition-delay: calc(170ms + var(--i) * 45ms);
}

@media (prefers-reduced-motion: reduce) {
  .fab .fab-btn,
  .fab .fab-plus,
  .fab .fab-icon,
  .fab .fab-label {
    transition: none !important;
  }
}
`;function T({onAction:m}){let[a,c]=(0,i.useState)(!1),f=(0,i.useRef)(null),d=(0,i.useRef)(null);(0,i.useEffect)(()=>{if(!a)return;let e=b=>{b.key==="Escape"&&(f.current?.contains(document.activeElement)&&d.current?.focus(),c(!1))},n=b=>{f.current?.contains(b.target)||c(!1)};return document.addEventListener("keydown",e),document.addEventListener("pointerdown",n),()=>{document.removeEventListener("keydown",e),document.removeEventListener("pointerdown",n)}},[a]);let w=e=>{d.current?.focus(),c(!1),m?.(e)};return(0,t.jsx)("div",{className:"fab",ref:f,"data-open":a,children:(0,t.jsxs)(l,{blur:6,contrast:18,fill:"var(--fab-surface)",shadow:"0 4px 12px rgba(18,53,44,.24)",style:{width:o,height:M},children:[(0,t.jsx)(l.Item,{x:0,y:0,radius:o/2,style:{position:"absolute",left:0,bottom:0,width:o,height:o,zIndex:2},children:(0,t.jsx)("button",{ref:d,type:"button",className:"fab-btn","data-testid":"go","aria-label":"\u65B0\u589E\u9805\u76EE","aria-expanded":a,onClick:()=>c(e=>!e),children:(0,t.jsx)("svg",{className:"fab-plus",width:"26",height:"26",viewBox:"0 0 24 24","aria-hidden":"true",children:(0,t.jsx)("path",{d:"M12 5v14M5 12h14",style:{strokeWidth:2.25}})})})}),p.map((e,n)=>(0,t.jsx)(l.Item,{x:0,y:a?-(v+y*n):0,transition:a?"bouncy":"snappy",delay:a?n*45:(p.length-1-n)*30,radius:r/2,style:{position:"absolute",left:(o-r)/2,bottom:(o-r)/2,width:r,height:r,zIndex:1},children:(0,t.jsxs)("button",{type:"button",className:"fab-btn",style:{"--i":n},inert:!a,onClick:()=>w(e.id),children:[(0,t.jsx)("svg",{className:"fab-icon",width:"22",height:"22",viewBox:"0 0 24 24","aria-hidden":"true",children:e.icon}),(0,t.jsx)("span",{className:"fab-label",children:e.label})]})},e.id))]})})}function u(){return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("style",{children:N}),(0,t.jsx)(T,{onAction:a=>{console.log("action:",a)}})]})}(0,k.createRoot)(document.getElementById("root")).render(x.default.createElement(u));
