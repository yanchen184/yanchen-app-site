import{b as x}from"./c-57MNAJFG.js";import{a as b,b as f}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var c=n(b(),1),m=n(x(),1);var i=n(b(),1),e=n(f(),1),d=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",icon:"\u{1F4C4}",x:0,y:-88},{key:"image",label:"\u52A0\u5165\u5716\u7247",icon:"\u{1F5BC}\uFE0F",x:-66,y:-66},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:"\u{1F4C1}",x:-88,y:0}],h=`
.demo-page {
  min-height: 100vh;
  margin: 0;
  background: #f3f4f6;
  font-family: system-ui, "Microsoft JhengHei", sans-serif;
  color: #333;
}
.demo-hint { padding: 32px; }
.demo-msg { padding: 0 32px; color: #4f46e5; font-weight: 600; }

/* \u6574\u500B FAB \u5340\u57DF\uFF1A260x260\uFF0C\u4E3B\u6309\u9215\u4F4D\u65BC\u53F3\u4E0B\u89D2\uFF0C\u65B9\u4FBF\u8B93 goo \u6FFE\u93E1\u6709\u8DB3\u5920\u7BC4\u570D */
.fab {
  position: fixed;
  right: 24px;
  bottom: 24px;
  width: 260px;
  height: 260px;
  pointer-events: none;
  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.12));
}
.fab-layer {
  position: absolute;
  inset: 0;
}
/* \u8272\u584A\u5C64\uFF1A\u5957\u7528 goo \u6FFE\u93E1\uFF0C\u8B93\u5713\u5F62\u4E4B\u9593\u878D\u5408 */
.fab-blobs {
  filter: url(#fab-goo);
  pointer-events: none;
}
/* \u6309\u9215\u5C64\uFF1A\u4E0D\u5957\u6FFE\u93E1\uFF0C\u4FDD\u6301\u5716\u793A\u6E05\u6670 */
.fab-icons {
  pointer-events: none;
}

.fab-node {
  position: absolute;
  left: 184px;
  top: 184px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #4f46e5;
  transform: translate(0, 0) scale(0.4);
  transition:
    transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
    opacity 0.25s ease;
}
.fab-main-node {
  left: 180px;
  top: 180px;
  width: 56px;
  height: 56px;
  transform: none;
}

.fab-btn {
  position: absolute;
  left: 184px;
  top: 184px;
  width: 48px;
  height: 48px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  font-size: 22px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  transform: translate(0, 0) scale(0.4);
  transition:
    transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
    opacity 0.25s ease,
    background 0.2s ease;
  pointer-events: none;
}
.fab.open .fab-btn {
  pointer-events: auto;
}
.fab-btn:hover,
.fab-btn:focus-visible {
  background: rgba(255, 255, 255, 0.18);
  outline: none;
}
.fab.open .fab-btn.fab-main-btn,
.fab-main-btn {
  left: 180px;
  top: 180px;
  width: 56px;
  height: 56px;
  opacity: 1;
  color: #fff;
  font-size: 34px;
  font-weight: 300;
  pointer-events: auto;
  transform: rotate(0deg);
  transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.2s ease;
}
.fab.open .fab-main-btn {
  transform: rotate(45deg);
}
`;function s(){let[o,r]=(0,i.useState)(!1),[p,g]=(0,i.useState)(""),u=t=>{g(`\u5DF2\u9078\u64C7\uFF1A${t}`),r(!1)},l=(t,a)=>({transform:o?`translate(${t.x}px, ${t.y}px) scale(1)`:"translate(0px, 0px) scale(0.4)",transitionDelay:o?`${a*40}ms`:"0ms"});return(0,e.jsxs)("div",{className:"demo-page",children:[(0,e.jsx)("style",{children:h}),(0,e.jsx)("svg",{width:"0",height:"0",style:{position:"absolute"},"aria-hidden":"true",children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"fab-goo",colorInterpolationFilters:"sRGB",children:[(0,e.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"6",result:"blur"}),(0,e.jsx)("feColorMatrix",{in:"blur",mode:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7",result:"goo"}),(0,e.jsx)("feComposite",{in:"SourceGraphic",in2:"goo",operator:"atop"})]})})}),(0,e.jsxs)("div",{className:"demo-hint",children:[(0,e.jsx)("h1",{children:"\u6D6E\u52D5 Gooey \u52D5\u4F5C\u6309\u9215"}),(0,e.jsx)("p",{children:"\u9EDE\u53F3\u4E0B\u89D2\u7684\u300C\uFF0B\u300D\u5C55\u958B\uFF0C\u518D\u9EDE\u4E00\u6B21\u6536\u5408\u3002"})]}),p&&(0,e.jsx)("p",{className:"demo-msg",children:p}),(0,e.jsxs)("div",{className:`fab${o?" open":""}`,children:[(0,e.jsxs)("div",{className:"fab-layer fab-blobs",children:[(0,e.jsx)("div",{className:"fab-node fab-main-node"}),d.map((t,a)=>(0,e.jsx)("div",{className:"fab-node",style:l(t,a)},t.key))]}),(0,e.jsxs)("div",{className:"fab-layer fab-icons",children:[d.map((t,a)=>(0,e.jsx)("button",{type:"button",className:"fab-btn",style:l(t,a),"aria-label":t.label,title:t.label,tabIndex:o?0:-1,onClick:()=>u(t.label),children:t.icon},t.key)),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"fab-btn fab-main-btn","aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE","aria-expanded":o,onClick:()=>r(t=>!t),children:"+"})]})]})]})}(0,m.createRoot)(document.getElementById("root")).render(c.default.createElement(s));
