import{a as s}from"./c-UT543AQW.js";import{b as M}from"./c-57MNAJFG.js";import{a as h,b as x}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var v=i(h(),1),w=i(M(),1);var o=i(h(),1);var t=i(x(),1),y=200,p=56,d=48,b=128,g=b+(p-d)/2,N=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",x:0,y:-88,tip:"top",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M13.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"}),(0,t.jsx)("path",{d:"M13.5 3v5.5H19M12 12v5.5M9.25 14.75h5.5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",x:-62,y:-62,tip:"left",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("rect",{x:"3.5",y:"4.5",width:"17",height:"15",rx:"2.5"}),(0,t.jsx)("circle",{cx:"8.75",cy:"9.5",r:"1.5"}),(0,t.jsx)("path",{d:"m4 17 4.5-4 3 2.5 4-4.5 5 5"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",x:-88,y:0,tip:"left",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M3.5 7a2 2 0 0 1 2-2h3.6a2 2 0 0 1 1.5.7L12 7.3h6.5a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"}),(0,t.jsx)("path",{d:"M12 10.5v5M9.5 13h5"})]})}],I=`
body {
  margin: 0;
  background: #f3f4f2;
}

.fab {
  position: fixed;
  right: calc(8px + env(safe-area-inset-right, 0px));
  bottom: calc(8px + env(safe-area-inset-bottom, 0px));
  z-index: 50;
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
  cursor: pointer;
  pointer-events: auto;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.fab-main { width: ${p}px; height: ${p}px; }
.fab-action { width: ${d}px; height: ${d}px; }
.fab-action[data-open="false"] { pointer-events: none; }

/* \u534A\u900F\u660E\u7684\u4E92\u52D5\u56DE\u994B\uFF0C\u4E0D\u6703\u84CB\u4F4F\u5E95\u4E0B\u7684\u6DB2\u9AD4\u8868\u9762 */
.fab-btn::before {
  content: "";
  position: absolute;
  inset: 4px;
  border-radius: 50%;
  background: #fff;
  opacity: 0;
  transition: opacity 150ms ease;
}
.fab-btn:active::before { opacity: 0.22; }
.fab-btn:focus { outline: none; }
.fab-btn:focus-visible {
  outline: 2px solid #fff;
  outline-offset: -6px;
}

.fab-icon {
  position: relative;
  display: block;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.fab-main .fab-icon {
  stroke-width: 2.25;
  transition: transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.fab-main[aria-expanded="true"] .fab-icon { transform: rotate(45deg); }

/* \u6536\u5408\u6642\u5716\u793A\u758A\u5728\u4E3B\u6309\u9215\u4E0B\uFF0C\u5FC5\u9808\u5148\u6DE1\u51FA */
.fab-action .fab-icon {
  opacity: 0;
  transform: scale(0.5);
  transition: opacity 110ms ease, transform 200ms ease;
}
.fab-action[data-open="true"] .fab-icon {
  opacity: 1;
  transform: scale(1);
  transition: opacity 180ms ease, transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1);
  transition-delay: calc(110ms + var(--i) * 40ms);
}

.fab-tip {
  position: absolute;
  padding: 5px 9px;
  border-radius: 7px;
  background: #fff;
  color: #20302b;
  box-shadow: 0 1px 2px rgba(20, 35, 30, 0.12), 0 4px 12px rgba(20, 35, 30, 0.12);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 130ms ease;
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
.fab-action[data-open="true"]:focus-visible .fab-tip { opacity: 1; }

@media (hover: hover) {
  .fab-btn:hover:not(:active)::before { opacity: 0.12; }
  .fab-action[data-open="true"]:hover .fab-tip { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .fab-btn::before,
  .fab-main .fab-icon,
  .fab-action .fab-icon,
  .fab-action[data-open="true"] .fab-icon,
  .fab-tip { transition: none; }
}
`;function A({onAction:u}){let[a,r]=(0,o.useState)(!1),m=(0,o.useRef)(null),c=(0,o.useRef)(null);(0,o.useEffect)(()=>{if(!a)return;let e=f=>{f.key==="Escape"&&(c.current?.focus(),r(!1))},n=f=>{m.current?.contains(f.target)||r(!1)};return document.addEventListener("keydown",e),document.addEventListener("pointerdown",n),()=>{document.removeEventListener("keydown",e),document.removeEventListener("pointerdown",n)}},[a]);let k=e=>{c.current?.focus(),r(!1),u?.(e)};return(0,t.jsx)("div",{className:"fab",ref:m,children:(0,t.jsxs)(s,{blur:8,contrast:18,fill:"#17483b",shadow:"0 2px 5px rgba(15,45,36,.18), 0 8px 20px rgba(15,45,36,.2)",style:{position:"relative",width:y,height:y},children:[N.map((e,n)=>(0,t.jsx)(s.Item,{style:{position:"absolute",left:g,top:g},x:a?e.x:0,y:a?e.y:0,transition:"bouncy",delay:n*40,children:(0,t.jsxs)("button",{type:"button",className:"fab-btn fab-action","data-open":a,style:{"--i":n},"aria-label":e.label,"aria-hidden":!a,tabIndex:a?0:-1,onClick:()=>k(e.id),children:[(0,t.jsx)("svg",{className:"fab-icon",width:"22",height:"22",viewBox:"0 0 24 24","aria-hidden":"true",children:e.icon}),(0,t.jsx)("span",{className:"fab-tip","data-side":e.tip,"aria-hidden":"true",children:e.label})]})},e.id)),(0,t.jsx)(s.Item,{style:{position:"absolute",left:b,top:b},children:(0,t.jsx)("button",{ref:c,type:"button",className:"fab-btn fab-main","data-testid":"go","aria-label":"\u65B0\u589E\u9078\u55AE","aria-expanded":a,onClick:()=>r(e=>!e),children:(0,t.jsx)("svg",{className:"fab-icon",width:"26",height:"26",viewBox:"0 0 24 24","aria-hidden":"true",children:(0,t.jsx)("path",{d:"M12 5v14M5 12h14"})})})})]})})}function l(){return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("style",{children:I}),(0,t.jsx)(A,{onAction:a=>{console.log("action:",a)}})]})}(0,w.createRoot)(document.getElementById("root")).render(v.default.createElement(l));
