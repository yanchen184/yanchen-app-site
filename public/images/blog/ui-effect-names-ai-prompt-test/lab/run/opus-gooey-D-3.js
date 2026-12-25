import{a as r}from"./c-UT543AQW.js";import{b as y}from"./c-57MNAJFG.js";import{a as b,b as p}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var m=n(b(),1),h=n(y(),1);var a=n(b(),1);var e=n(p(),1),f=48,u={position:"absolute",left:96,top:104},v=[{id:"new-file",label:"\u65B0\u589E\u6A94\u6848",x:-65,y:-41,icon:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("path",{d:"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"}),(0,e.jsx)("path",{d:"M14 3v5h5M12 11.5v6M9 14.5h6"})]})},{id:"add-image",label:"\u52A0\u5165\u5716\u7247",x:0,y:-77,icon:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("rect",{x:"3",y:"4",width:"18",height:"16",rx:"2.5"}),(0,e.jsx)("circle",{cx:"8.5",cy:"9.5",r:"1.5"}),(0,e.jsx)("path",{d:"m4 18 5-4.5 3 2.5 4-4 5 4.5"})]})},{id:"new-folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",x:65,y:-41,icon:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2.5 3H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}),(0,e.jsx)("path",{d:"M12 11v6M9 14h6"})]})}],w=`
.fab {
  position: fixed;
  left: 50%;
  bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  width: 240px;
  height: 160px;
  margin-left: -120px;
  z-index: 1000;
  pointer-events: none;
}

.fab-btn {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: ${f}px;
  height: ${f}px;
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
  transition: background-color 150ms ease;
}

.fab-btn[inert] {
  pointer-events: none;
}

.fab-btn:focus-visible {
  outline: 2px solid #fff;
  outline-offset: -5px;
}

.fab-btn:active {
  background-color: rgba(255, 255, 255, 0.2);
}

@media (hover: hover) {
  .fab-btn:hover:not(:active) {
    background-color: rgba(255, 255, 255, 0.12);
  }
}

.fab-icon {
  display: block;
  width: 21px;
  height: 21px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.fab-action .fab-icon {
  opacity: 0;
  transition: opacity 90ms ease-out;
}

.fab-action[data-open='true'] .fab-icon {
  opacity: 1;
  transition: opacity 180ms ease-out var(--icon-delay);
}

.fab-plus {
  width: 24px;
  height: 24px;
  stroke-width: 2;
  transition: transform 380ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.fab-toggle[aria-expanded='true'] .fab-plus {
  transform: rotate(45deg);
}

@media (prefers-reduced-motion: reduce) {
  .fab-btn,
  .fab-plus,
  .fab-action .fab-icon,
  .fab-action[data-open='true'] .fab-icon {
    transition: none;
  }
}
`;function s({onAction:g}){let[o,l]=(0,a.useState)(!1),d=(0,a.useRef)(null),c=()=>{d.current?.focus({preventScroll:!0}),l(!1)};(0,a.useEffect)(()=>{if(!o)return;let t=i=>{i.key==="Escape"&&c()};return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)},[o]);let x=t=>{g?.(t),c()};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:w}),(0,e.jsxs)(r,{className:"fab",style:{position:"fixed"},blur:7,contrast:18,fill:"#202020",shadow:"0 2px 6px rgba(0,0,0,.16)",children:[(0,e.jsx)(r.Item,{style:{...u,zIndex:1},children:(0,e.jsx)("button",{ref:d,type:"button",className:"fab-btn fab-toggle","data-testid":"go","aria-expanded":o,"aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE",onClick:()=>l(t=>!t),children:(0,e.jsx)("svg",{className:"fab-icon fab-plus",viewBox:"0 0 24 24","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"})})})}),v.map((t,i)=>(0,e.jsx)(r.Item,{style:u,x:o?t.x:0,y:o?t.y:0,transition:"bouncy",delay:i*40,children:(0,e.jsx)("button",{type:"button",className:"fab-btn fab-action","data-open":o,style:{"--icon-delay":`${60+i*40}ms`},"aria-label":t.label,title:t.label,inert:!o,onClick:()=>x(t.id),children:(0,e.jsx)("svg",{className:"fab-icon",viewBox:"0 0 24 24","aria-hidden":"true",children:t.icon})})},t.id))]})]})}(0,h.createRoot)(document.getElementById("root")).render(m.default.createElement(s));
