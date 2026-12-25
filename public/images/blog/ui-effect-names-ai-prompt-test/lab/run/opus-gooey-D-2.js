import{a as l}from"./c-UT543AQW.js";import{b as A}from"./c-57MNAJFG.js";import{a as h,b as g}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var v=r(h(),1),k=r(A(),1);var i=r(h(),1);var t=r(g(),1),n=56,b=48,f=88,o=168,I=40,y=Math.round(f*Math.SQRT1_2),x=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",x:0,y:-f,labelSide:"top",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M13.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"}),(0,t.jsx)("path",{d:"M13.5 3v5.5H19"}),(0,t.jsx)("path",{d:"M12 12v5M9.5 14.5h5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",x:-y,y:-y,labelSide:"left",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("rect",{x:"3.5",y:"4.5",width:"17",height:"15",rx:"2.5"}),(0,t.jsx)("circle",{cx:"8.75",cy:"9.5",r:"1.5"}),(0,t.jsx)("path",{d:"m4 17 4.5-4 3 2.5 4-4.5 5 5"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",x:-f,y:0,labelSide:"left",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M3.5 7a2 2 0 0 1 2-2h3.6a2 2 0 0 1 1.5.7L12 7.5h6.5a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"}),(0,t.jsx)("path",{d:"M12 10.75v5M9.5 13.25h5"})]})}],M=`
body {
  margin: 0;
  background: #e9edf0;
}

.fab {
  --ink: #23200f;
  position: fixed;
  right: calc(24px + env(safe-area-inset-right, 0px));
  bottom: calc(24px + env(safe-area-inset-bottom, 0px));
  z-index: 50;
  width: ${o}px;
  height: ${o}px;
  /* \u7FA4\u7D44\u7684\u7A7A\u767D\u8655\u4E0D\u64CB\u4F4F\u5E95\u4E0B\u9801\u9762\u7684\u9EDE\u64CA */
  pointer-events: none;
  font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
}

.fab__btn {
  position: relative;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  /* \u5E95\u8272\u7531\u6DB2\u9AD4\u5C64\u7E6A\u88FD\uFF0C\u6309\u9215\u672C\u8EAB\u4FDD\u6301\u900F\u660E */
  background: transparent;
  color: var(--ink);
  font: inherit;
  cursor: pointer;
  pointer-events: auto;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 150ms ease;
}
.fab__btn--main { width: ${n}px; height: ${n}px; }
.fab__btn--action { width: ${b}px; height: ${b}px; }
.fab__btn[inert] { pointer-events: none; }
.fab__btn:active { background-color: rgba(35, 32, 15, 0.14); }
.fab__btn:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 3px;
}

.fab__icon {
  display: block;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.fab__plus {
  stroke-width: 2.25;
  transition: transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.fab[data-open="true"] .fab__plus { transform: rotate(135deg); }

/* \u5716\u793A\u5728\u6C34\u6EF4\u96E2\u958B\u4E3B\u6309\u9215\u6642\u624D\u6D6E\u73FE\uFF0C\u6536\u5408\u6642\u5148\u884C\u6DE1\u51FA */
.fab__btn--action .fab__icon {
  opacity: 0;
  filter: blur(4px);
  transform: scale(0.6);
  transition: opacity 110ms ease, filter 110ms ease, transform 160ms ease;
}
.fab[data-open="true"] .fab__btn--action .fab__icon {
  opacity: 1;
  filter: blur(0);
  transform: scale(1);
  transition: opacity 200ms ease, filter 240ms ease, transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1);
  transition-delay: calc(var(--delay) + 70ms);
}

.fab__label {
  position: absolute;
  padding: 5px 9px;
  border-radius: 7px;
  background: var(--ink);
  color: #fff;
  font-size: 13px;
  line-height: 18px;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity 120ms ease;
}
.fab__label--left {
  right: calc(100% + 10px);
  top: 50%;
  transform: translateY(-50%);
}
.fab__label--top {
  right: 0;
  bottom: calc(100% + 10px);
}
.fab[data-open="true"] .fab__btn:focus-visible .fab__label { opacity: 1; }

@media (hover: hover) {
  .fab__btn:hover { background-color: rgba(35, 32, 15, 0.08); }
  .fab__btn:active { background-color: rgba(35, 32, 15, 0.14); }
  .fab[data-open="true"] .fab__btn:hover .fab__label { opacity: 1; }
}

/* \u89F8\u63A7\u88DD\u7F6E\u6C92\u6709\u6ED1\u904E\u72C0\u614B\uFF0C\u5C55\u958B\u5F8C\u76F4\u63A5\u986F\u793A\u540D\u7A31 */
@media (hover: none) {
  .fab[data-open="true"] .fab__label {
    opacity: 1;
    transition-delay: 260ms;
  }
}

@media (prefers-reduced-motion: reduce) {
  .fab *,
  .fab[data-open="true"] .fab__btn--action .fab__icon {
    transition-duration: 0.01ms !important;
    transition-delay: 0ms !important;
  }
}
`;function N({onAction:u}){let[a,c]=(0,i.useState)(!1),d=(0,i.useRef)(null);(0,i.useEffect)(()=>{if(!a)return;let e=s=>{s.key==="Escape"&&(c(!1),d.current?.focus())};return window.addEventListener("keydown",e),()=>window.removeEventListener("keydown",e)},[a]);let w=e=>{d.current?.focus(),c(!1),u?.(e)},_=(n-b)/2;return(0,t.jsx)("div",{className:"fab","data-open":a,children:(0,t.jsxs)(l,{blur:8,contrast:18,fill:"#ffc62e",shadow:"0 1px 2px rgba(35,32,15,.16), 0 6px 16px rgba(35,32,15,.16)",filterPadding:48,style:{width:o,height:o},children:[(0,t.jsx)(l.Item,{x:0,y:0,radius:n/2,style:{position:"absolute",left:o-n,top:o-n,zIndex:2},children:(0,t.jsx)("button",{ref:d,type:"button","data-testid":"go",className:"fab__btn fab__btn--main","aria-label":"\u65B0\u589E\u9805\u76EE","aria-expanded":a,onClick:()=>c(e=>!e),children:(0,t.jsx)("svg",{className:"fab__icon fab__plus",width:"26",height:"26",viewBox:"0 0 24 24","aria-hidden":"true",children:(0,t.jsx)("path",{d:"M12 5v14M5 12h14"})})})}),x.map((e,s)=>{let m=(a?s:x.length-1-s)*I;return(0,t.jsx)(l.Item,{x:a?e.x:0,y:a?e.y:0,transition:"bouncy",delay:m,radius:b/2,style:{position:"absolute",left:o-n+_,top:o-n+_,zIndex:1},children:(0,t.jsxs)("button",{type:"button",className:"fab__btn fab__btn--action",style:{"--delay":`${m}ms`},inert:!a,onClick:()=>w(e.id),children:[(0,t.jsx)("svg",{className:"fab__icon",width:"22",height:"22",viewBox:"0 0 24 24","aria-hidden":"true",children:e.icon}),(0,t.jsx)("span",{className:`fab__label fab__label--${e.labelSide}`,children:e.label})]})},e.id)})]})})}function p(){return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("style",{children:M}),(0,t.jsx)("main",{}),(0,t.jsx)(N,{onAction:a=>{console.log("action:",a)}})]})}(0,k.createRoot)(document.getElementById("root")).render(v.default.createElement(p));
