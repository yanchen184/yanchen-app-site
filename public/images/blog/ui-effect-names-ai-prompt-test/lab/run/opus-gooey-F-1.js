import{a as s}from"./c-UT543AQW.js";import{b as M}from"./c-57MNAJFG.js";import{a as m,b as u}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var y=i(m(),1),w=i(M(),1);var o=i(m(),1);var t=i(u(),1),h=176,g=132,p=56,d=48,v=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",x:0,y:-84,tip:"top",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M13.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5L13.5 3Z"}),(0,t.jsx)("path",{d:"M13.5 3v5.5H19M12 12v5M9.5 14.5h5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",x:-59,y:-59,tip:"left",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("rect",{x:"3.5",y:"4.5",width:"17",height:"15",rx:"2"}),(0,t.jsx)("circle",{cx:"8.75",cy:"9.5",r:"1.5"}),(0,t.jsx)("path",{d:"m4 17 4.5-4 3 2.5 4-4.5 5 5"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",x:-84,y:0,tip:"left",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M3.5 17.5v-11a2 2 0 0 1 2-2h3.6a2 2 0 0 1 1.5.7l1.2 1.3h6.7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z"}),(0,t.jsx)("path",{d:"M12 10.5v5M9.5 13h5"})]})}],I=`
.fab {
  position: fixed;
  right: calc(8px + env(safe-area-inset-right, 0px));
  bottom: calc(8px + env(safe-area-inset-bottom, 0px));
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
  cursor: pointer;
  pointer-events: auto;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 160ms ease;
}
.fab-main { width: ${p}px; height: ${p}px; }
.fab-action { width: ${d}px; height: ${d}px; }
.fab-action[data-open="false"] { pointer-events: none; }

.fab-btn:active { background-color: rgba(255, 255, 255, 0.2); }
.fab-btn:focus-visible { outline: 2px solid #fff; outline-offset: -6px; }

.fab-btn svg {
  display: block;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.fab-main svg {
  stroke-width: 2.25;
  transition: transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.fab-main[aria-expanded="true"] svg { transform: rotate(135deg); }

/* \u6536\u5408\u6642\u5716\u793A\u5FC5\u9808\u96B1\u85CF\uFF0C\u5426\u5247\u6703\u900F\u904E\u900F\u660E\u7684\u4E3B\u6309\u9215\u9732\u51FA\u4F86 */
.fab-action svg {
  stroke-width: 1.75;
  opacity: 0;
  transform: scale(0.5);
  transition: opacity 110ms ease, transform 160ms ease;
}
.fab-action[data-open="true"] svg {
  opacity: 1;
  transform: none;
  transition: opacity 200ms ease var(--icon-delay), transform 320ms ease-out var(--icon-delay);
}

.fab-tip {
  position: absolute;
  padding: 5px 9px;
  border-radius: 6px;
  background: #15211d;
  color: #fff;
  font-size: 13px;
  line-height: 18px;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity 120ms ease;
}
.fab-tip[data-side="top"] { bottom: calc(100% + 8px); left: 50%; transform: translateX(-50%); }
.fab-tip[data-side="left"] { right: calc(100% + 8px); top: 50%; transform: translateY(-50%); }
.fab-action[data-open="true"]:focus-visible .fab-tip { opacity: 1; }

@media (hover: hover) {
  .fab-btn:hover:not(:active) { background-color: rgba(255, 255, 255, 0.12); }
  .fab-action[data-open="true"]:hover .fab-tip { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .fab-btn, .fab-btn svg, .fab-action[data-open] svg, .fab-tip { transition: none; }
}
`,x=r=>({position:"absolute",left:g-r/2,top:g-r/2});function c({onAction:r}){let[a,l]=(0,o.useState)(!1),f=(0,o.useRef)(null),b=()=>{f.current?.focus({preventScroll:!0}),l(!1)};(0,o.useEffect)(()=>{if(!a)return;let e=n=>{n.key==="Escape"&&b()};return window.addEventListener("keydown",e),()=>window.removeEventListener("keydown",e)},[a]);let k=e=>{b(),r?.(e)};return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("style",{children:I}),(0,t.jsx)("div",{className:"fab",children:(0,t.jsxs)(s,{blur:8,contrast:20,fill:"#0f5c4a",shadow:"0 2px 5px rgba(10,40,32,.18), 0 8px 18px rgba(10,40,32,.2)",style:{position:"relative",width:h,height:h},children:[(0,t.jsx)(s.Item,{style:{...x(p),zIndex:1},children:(0,t.jsx)("button",{ref:f,type:"button",className:"fab-btn fab-main","data-testid":"go","aria-expanded":a,"aria-label":a?"\u6536\u5408\u65B0\u589E\u9078\u55AE":"\u5C55\u958B\u65B0\u589E\u9078\u55AE",onClick:()=>l(e=>!e),children:(0,t.jsx)("svg",{width:"26",height:"26",viewBox:"0 0 24 24","aria-hidden":"true",children:(0,t.jsx)("path",{d:"M12 5v14M5 12h14"})})})}),v.map((e,n)=>(0,t.jsx)(s.Item,{style:x(d),x:a?e.x:0,y:a?e.y:0,transition:a?"bouncy":"smooth",delay:(a?n:v.length-1-n)*40,children:(0,t.jsxs)("button",{type:"button",className:"fab-btn fab-action","data-open":a,"aria-label":e.label,"aria-hidden":!a,tabIndex:a?0:-1,style:{"--icon-delay":`${90+n*40}ms`},onClick:()=>k(e.id),children:[(0,t.jsx)("svg",{width:"22",height:"22",viewBox:"0 0 24 24","aria-hidden":"true",children:e.icon}),(0,t.jsx)("span",{className:"fab-tip","data-side":e.tip,"aria-hidden":"true",children:e.label})]})},e.id))]})})]})}(0,w.createRoot)(document.getElementById("root")).render(y.default.createElement(c));
