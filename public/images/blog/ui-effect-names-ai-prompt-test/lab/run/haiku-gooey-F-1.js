import{a as n}from"./c-UT543AQW.js";import{b as h}from"./c-57MNAJFG.js";import{a as d,b as p}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var u=i(d(),1),c=i(h(),1);var a=i(d(),1);var t=i(p(),1),g=[{label:"\u65B0\u589E\u6A94\u6848",x:-54,y:-34,icon:(0,t.jsxs)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:[(0,t.jsx)("path",{d:"M6 3h8l4 4v14H6z"}),(0,t.jsx)("path",{d:"M14 3v4h4"})]})},{label:"\u52A0\u5165\u5716\u7247",x:0,y:-64,icon:(0,t.jsxs)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:[(0,t.jsx)("rect",{x:"3",y:"5",width:"18",height:"14",rx:"2"}),(0,t.jsx)("circle",{cx:"9",cy:"10",r:"2"}),(0,t.jsx)("path",{d:"M21 16l-5-5-8 9"})]})},{label:"\u65B0\u589E\u8CC7\u6599\u593E",x:54,y:-34,icon:(0,t.jsx)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:(0,t.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"})})}],x=`
.fab-page {
  min-height: 100vh;
  margin: 0;
  background: #f4f4f5;
  font-family: system-ui, "Microsoft JhengHei", sans-serif;
  color: #202020;
}
.fab-status {
  position: absolute;
  top: 40px;
  left: 0;
  right: 0;
  text-align: center;
  font-size: 15px;
  color: #525252;
  margin: 0;
}
.fab-wrap {
  position: fixed;
  right: 16px;
  bottom: 16px;
}
.round-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  padding: 0;
  background: transparent;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.round-btn:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}
.round-btn svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform 350ms ease;
}
.round-btn.main svg {
  width: 22px;
  height: 22px;
}
.round-btn svg.rot {
  transform: rotate(45deg);
}
@media (prefers-reduced-motion: reduce) {
  .round-btn svg { transition: none; }
}
`;function r(){let[o,s]=(0,a.useState)(!1),[l,f]=(0,a.useState)(""),b=e=>{f(e),s(!1)};return(0,t.jsxs)("main",{className:"fab-page",children:[(0,t.jsx)("style",{children:x}),(0,t.jsx)("p",{className:"fab-status",children:l?`\u5DF2\u9078\u64C7\uFF1A${l}`:"\u9EDE\u64CA\u53F3\u4E0B\u89D2\u7684 \uFF0B \u5C55\u958B\u9078\u55AE"}),(0,t.jsx)("div",{className:"fab-wrap",children:(0,t.jsxs)(n,{fill:"#202020",shadow:"0 2px 6px rgba(0,0,0,.08)",style:{width:200,height:140},children:[g.map((e,m)=>(0,t.jsx)(n.Item,{style:{position:"absolute",left:80,top:80},x:o?e.x:0,y:o?e.y:0,transition:"bouncy",delay:m*40,children:(0,t.jsx)("button",{type:"button",className:"round-btn","aria-label":e.label,tabIndex:o?0:-1,onClick:()=>b(e.label),children:e.icon})},e.label)),(0,t.jsx)(n.Item,{style:{position:"absolute",left:80,top:80},children:(0,t.jsx)("button",{type:"button","data-testid":"go",className:"round-btn main","aria-expanded":o,"aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE",onClick:()=>s(e=>!e),children:(0,t.jsx)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",className:o?"rot":void 0,children:(0,t.jsx)("path",{d:"M12 5v14M5 12h14"})})})})]})})]})}(0,c.createRoot)(document.getElementById("root")).render(u.default.createElement(r));
