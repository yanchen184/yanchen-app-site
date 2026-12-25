import{a as s}from"./c-UT543AQW.js";import{b as A}from"./c-57MNAJFG.js";import{a as u,b as m}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var x=r(u(),1),k=r(A(),1);var o=r(u(),1);var t=r(m(),1),l=56,p=48,d=176,h=d-40,v=40,y=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",x:0,y:-88,tip:"top",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M13.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5L13.5 3Z"}),(0,t.jsx)("path",{d:"M13.5 3v5.5H19M12 12v5M9.5 14.5h5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",x:-62,y:-62,tip:"left",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("rect",{x:"3.5",y:"4.5",width:"17",height:"15",rx:"2.5"}),(0,t.jsx)("circle",{cx:"8.75",cy:"9.5",r:"1.5"}),(0,t.jsx)("path",{d:"m4 17 4.5-4 3.5 3 3.5-4 5 5"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",x:-88,y:0,tip:"left",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M3.5 7a2 2 0 0 1 2-2h3.8l2.2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7Z"}),(0,t.jsx)("path",{d:"M12 10.75v5M9.5 13.25h5"})]})}],E=`
.fab-root {
  --fab-surface: #1c1d22;
  --fab-ink: #ffffff;
  position: fixed;
  right: calc(12px + env(safe-area-inset-right, 0px));
  bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  z-index: 1000;
  pointer-events: none;
  font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
}
.fab-btn {
  position: relative;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--fab-ink);
  cursor: pointer;
  pointer-events: auto;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 160ms ease;
}
.fab-main { width: ${l}px; height: ${l}px; }
.fab-action { width: ${p}px; height: ${p}px; }
.fab-btn:active { background: rgba(255, 255, 255, 0.2); }
.fab-btn:focus-visible {
  outline: 2px solid var(--fab-ink);
  outline-offset: -6px;
}
.fab-btn svg {
  display: block;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.fab-main svg { transition: transform 380ms cubic-bezier(0.34, 1.56, 0.64, 1); }
.fab-main[aria-expanded="true"] svg { transform: rotate(45deg); }

.fab-action svg {
  opacity: 0;
  filter: blur(5px);
  transform: scale(0.6);
  transition: opacity 120ms ease, filter 160ms ease, transform 200ms ease;
}
.fab-root[data-open="true"] .fab-action { transition-delay: 0ms; }
.fab-root[data-open="true"] .fab-action svg {
  opacity: 1;
  filter: blur(0);
  transform: none;
  transition: opacity 200ms ease, filter 260ms ease, transform 300ms ease;
  transition-delay: var(--icon-delay);
}
.fab-root[data-open="false"] .fab-action { pointer-events: none; }

.fab-tip {
  position: absolute;
  padding: 5px 9px;
  border-radius: 7px;
  background: var(--fab-surface);
  color: var(--fab-ink);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 140ms ease, visibility 140ms;
}
.fab-tip[data-side="top"] {
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
}
.fab-tip[data-side="left"] {
  right: calc(100% + 8px);
  top: 50%;
  transform: translateY(-50%);
}
.fab-root[data-open="true"] .fab-action:focus-visible .fab-tip {
  opacity: 1;
  visibility: visible;
}
@media (hover: hover) {
  .fab-btn:hover:not(:active) { background: rgba(255, 255, 255, 0.12); }
  .fab-root[data-open="true"] .fab-action:hover .fab-tip {
    opacity: 1;
    visibility: visible;
  }
}
@media (prefers-reduced-motion: reduce) {
  .fab-root .fab-btn,
  .fab-root .fab-btn svg,
  .fab-root .fab-tip {
    transition: none !important;
  }
}
`,g=(i,a)=>({position:"absolute",left:h-i/2,top:h-i/2,zIndex:a});function N({onAction:i}){let[a,f]=(0,o.useState)(!1),b=(0,o.useRef)(null);(0,o.useEffect)(()=>{if(!a)return;let e=n=>{n.key==="Escape"&&(f(!1),b.current?.focus())};return window.addEventListener("keydown",e),()=>window.removeEventListener("keydown",e)},[a]);let w=e=>{b.current?.focus(),f(!1),i?.(e)};return(0,t.jsx)("div",{className:"fab-root","data-open":a,children:(0,t.jsxs)(s,{blur:6,contrast:18,fill:"var(--fab-surface)",shadow:"0 2px 6px rgba(0,0,0,.16), 0 8px 20px rgba(0,0,0,.14)",style:{width:d,height:d},children:[(0,t.jsx)(s.Item,{style:g(l,2),children:(0,t.jsx)("button",{ref:b,type:"button",className:"fab-btn fab-main","data-testid":"go","aria-label":"\u65B0\u589E","aria-expanded":a,onClick:()=>f(e=>!e),children:(0,t.jsx)("svg",{width:"24",height:"24",viewBox:"0 0 24 24",strokeWidth:"2.25","aria-hidden":"true",children:(0,t.jsx)("path",{d:"M12 5v14M5 12h14"})})})}),y.map((e,n)=>{let M=(a?n:y.length-1-n)*v;return(0,t.jsx)(s.Item,{x:a?e.x:0,y:a?e.y:0,transition:"bouncy",delay:M,style:g(p,1),children:(0,t.jsxs)("button",{type:"button",className:"fab-btn fab-action","aria-label":e.label,inert:!a,style:{"--icon-delay":`${n*v+60}ms`},onClick:()=>w(e.id),children:[(0,t.jsx)("svg",{width:"22",height:"22",viewBox:"0 0 24 24",strokeWidth:"1.75","aria-hidden":"true",children:e.icon}),(0,t.jsx)("span",{className:"fab-tip","data-side":e.tip,"aria-hidden":"true",children:e.label})]})},e.id)})]})})}function c(){return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("style",{children:E}),(0,t.jsx)(N,{onAction:a=>{}})]})}(0,k.createRoot)(document.getElementById("root")).render(x.default.createElement(c));
