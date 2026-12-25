import{a as s}from"./c-UT543AQW.js";import{b as M}from"./c-57MNAJFG.js";import{a as m,b as y}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var w=r(m(),1),k=r(M(),1);var a=r(m(),1);var t=r(y(),1),p=56,l=48,f=176,I=12,v=f-I-p/2,g=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",x:0,y:-92,tip:"top",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M13.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5L13.5 3Z"}),(0,t.jsx)("path",{d:"M13.5 3v5.5H19"}),(0,t.jsx)("path",{d:"M12 12v5M9.5 14.5h5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",x:-65,y:-65,tip:"left",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("rect",{x:"3.5",y:"4.5",width:"17",height:"15",rx:"2.5"}),(0,t.jsx)("circle",{cx:"8.75",cy:"9.5",r:"1.5"}),(0,t.jsx)("path",{d:"m4 17 4.5-4 3 2.5 4-4.5 5 5"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",x:-92,y:0,tip:"left",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M3.5 7a2 2 0 0 1 2-2h3.7l2.3 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7Z"}),(0,t.jsx)("path",{d:"M12 10.75v5M9.5 13.25h5"})]})}],N=`
.fab {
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
  color: #fff;
  font: inherit;
  cursor: pointer;
  pointer-events: auto;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.fab-btn[inert] { pointer-events: none; }
.fab-btn:focus { outline: none; }
.fab-btn:focus-visible {
  outline: 2px solid #4c7dff;
  outline-offset: 3px;
}
.fab-btn::before {
  content: "";
  position: absolute;
  inset: 4px;
  border-radius: 50%;
  background: #fff;
  opacity: 0;
  transition: opacity 150ms ease;
}
.fab-btn:active::before { opacity: .2; }
.fab-btn svg {
  position: relative;
  display: block;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.fab-main svg {
  stroke-width: 2;
  transition: transform 400ms cubic-bezier(.34, 1.56, .64, 1);
}
.fab-main[aria-expanded="true"] svg { transform: rotate(45deg); }

.fab-action svg {
  opacity: 0;
  transform: scale(.6);
  transition: opacity 110ms ease, transform 160ms ease;
}
.fab-action.is-open svg {
  opacity: 1;
  transform: none;
  transition: opacity 200ms ease, transform 320ms ease;
  transition-delay: var(--icon-delay);
}

.fab-tip {
  position: absolute;
  padding: 5px 9px;
  border-radius: 7px;
  background: #202020;
  color: #fff;
  font-size: 13px;
  line-height: 18px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 120ms ease;
}
.fab-tip-left { right: calc(100% + 8px); top: 50%; transform: translateY(-50%); }
.fab-tip-top { bottom: calc(100% + 8px); left: 50%; transform: translateX(-50%); }
.fab-action.is-open:focus-visible .fab-tip { opacity: 1; }

@media (hover: hover) {
  .fab-btn:hover:not(:active)::before { opacity: .12; }
  .fab-action.is-open:hover .fab-tip { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .fab-btn::before,
  .fab-btn svg,
  .fab-action.is-open svg,
  .fab-tip { transition: none; }
}
`;function x(n){return{position:"absolute",left:v-n/2,top:v-n/2,width:n,height:n}}function C({onSelect:n}){let[e,b]=(0,a.useState)(!1),u=(0,a.useRef)(null),h=(0,a.useRef)(null),c=()=>{h.current?.contains(document.activeElement)&&u.current?.focus({preventScroll:!0}),b(!1)};return(0,a.useEffect)(()=>{if(!e)return;let o=i=>{i.key==="Escape"&&c()};return document.addEventListener("keydown",o),()=>document.removeEventListener("keydown",o)},[e]),(0,t.jsx)("div",{className:"fab",ref:h,children:(0,t.jsxs)(s,{blur:8,contrast:18,fill:"#202020",shadow:"0 2px 6px rgba(0,0,0,.14), 0 8px 20px rgba(0,0,0,.12)",style:{position:"relative",width:f,height:f},children:[g.map((o,i)=>{let E=e?i*40:(g.length-1-i)*30;return(0,t.jsx)(s.Item,{style:x(l),x:e?o.x:0,y:e?o.y:0,transition:"bouncy",delay:E,children:(0,t.jsxs)("button",{type:"button",className:`fab-btn fab-action${e?" is-open":""}`,style:{width:l,height:l,"--icon-delay":`${i*40+90}ms`},"aria-label":o.label,tabIndex:e?0:-1,inert:!e,onClick:()=>{n?.(o.id),c()},children:[(0,t.jsx)("svg",{width:"22",height:"22",viewBox:"0 0 24 24","aria-hidden":"true",children:o.icon}),(0,t.jsx)("span",{className:`fab-tip fab-tip-${o.tip}`,"aria-hidden":"true",children:o.label})]})},o.id)}),(0,t.jsx)(s.Item,{style:x(p),children:(0,t.jsx)("button",{ref:u,type:"button","data-testid":"go",className:"fab-btn fab-main",style:{width:p,height:p},"aria-expanded":e,"aria-label":e?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE",onClick:()=>e?c():b(!0),children:(0,t.jsx)("svg",{width:"26",height:"26",viewBox:"0 0 24 24","aria-hidden":"true",children:(0,t.jsx)("path",{d:"M12 5v14M5 12h14"})})})})]})})}function d(){return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("style",{children:N}),(0,t.jsx)(C,{onSelect:e=>{}})]})}(0,k.createRoot)(document.getElementById("root")).render(w.default.createElement(d));
