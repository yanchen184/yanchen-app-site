import{b as $}from"./c-57MNAJFG.js";import{a as h,b as g}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var y=r(h(),1),x=r($(),1);var i=r(h(),1),t=r(g(),1),m=110,a=200,l="cubic-bezier(0.34, 1.35, 0.64, 1)",d=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",angle:180,icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"}),(0,t.jsx)("path",{d:"M14 3v5h5"})]})},{key:"image",label:"\u52A0\u5165\u5716\u7247",angle:135,icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}),(0,t.jsx)("circle",{cx:"8.5",cy:"8.5",r:"1.5"}),(0,t.jsx)("path",{d:"M21 15l-5-5L5 21"})]})},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",angle:90,icon:(0,t.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"})}].map(o=>{let s=o.angle*Math.PI/180;return{...o,dx:Math.round(m*Math.cos(s)),dy:Math.round(-m*Math.sin(s))}}),M=`
body { margin: 0; background: #0f172a; color: #e2e8f0; font-family: system-ui, "Microsoft JhengHei", sans-serif; }
.page { min-height: 100vh; padding: 32px; box-sizing: border-box; }
.status { opacity: 0.8; }

.fab { position: fixed; right: 24px; bottom: 24px; width: 240px; height: 240px; }
.layer { position: absolute; top: 0; left: 0; right: 0; bottom: 0; }

/* Gooey \u6548\u679C\u53EA\u5957\u5728\u8272\u584A\u5C64\uFF0C\u5716\u793A\u5C64\u4E0D\u5957\u6FFE\u93E1\uFF0C\u4FDD\u6301\u6E05\u6670 */
.goo { filter: url(#goo); }

.blob {
  position: absolute;
  border-radius: 50%;
  background: #6366f1;
  transition: transform 0.5s ${l};
}
.blob-main { left: ${a-30}px; top: ${a-30}px; width: 60px; height: 60px; }
.blob-sat  { left: ${a-28}px; top: ${a-28}px; width: 56px; height: 56px; }

.btn {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #fff;
  cursor: pointer;
  transition: transform 0.5s ${l}, opacity 0.2s ease;
}
.btn-main { left: ${a-30}px; top: ${a-30}px; width: 60px; height: 60px; }
.btn-sat  { left: ${a-28}px; top: ${a-28}px; width: 56px; height: 56px; }
.btn:focus-visible { outline: 2px solid #fff; outline-offset: 4px; }
.btn svg { transition: transform 0.5s ${l}; }

@media (prefers-reduced-motion: reduce) {
  .blob, .btn, .btn svg { transition: none !important; }
}
`;function p(){let[o,s]=(0,i.useState)(!1),[v,c]=(0,i.useState)("\u9EDE\u53F3\u4E0B\u89D2\u7684 \uFF0B \u958B\u59CB"),f=(0,i.useRef)(null);(0,i.useEffect)(()=>{let e=n=>{n.key==="Escape"&&s(!1)};return window.addEventListener("keydown",e),()=>window.removeEventListener("keydown",e)},[]);let k=e=>{if(s(!1),e.key==="image"){f.current?.click();return}c(`\u5DF2\u57F7\u884C\uFF1A${e.label}`)},w=e=>{let n=e.target.files?.length??0;n>0&&c(`\u5DF2\u52A0\u5165 ${n} \u5F35\u5716\u7247`),e.target.value=""},b=e=>o?`translate(${e.dx}px, ${e.dy}px) scale(1)`:"translate(0px, 0px) scale(0.4)",u=e=>`${(o?e:d.length-1-e)*50}ms`;return(0,t.jsxs)("div",{className:"page",children:[(0,t.jsx)("style",{children:M}),(0,t.jsx)("svg",{width:"0",height:"0",style:{position:"absolute"},"aria-hidden":"true",children:(0,t.jsx)("defs",{children:(0,t.jsxs)("filter",{id:"goo",children:[(0,t.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"10",result:"blur"}),(0,t.jsx)("feColorMatrix",{in:"blur",mode:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9",result:"goo"}),(0,t.jsx)("feComposite",{in:"SourceGraphic",in2:"goo",operator:"atop"})]})})}),(0,t.jsx)("h1",{children:"Gooey \u6D6E\u52D5\u9078\u55AE"}),(0,t.jsx)("p",{className:"status",children:v}),(0,t.jsxs)("div",{className:"fab",children:[(0,t.jsxs)("div",{className:"layer goo",children:[(0,t.jsx)("div",{className:"blob blob-main"}),d.map((e,n)=>(0,t.jsx)("div",{className:"blob blob-sat",style:{transform:b(e),transitionDelay:u(n)}},e.key))]}),(0,t.jsxs)("div",{className:"layer",children:[d.map((e,n)=>(0,t.jsx)("button",{type:"button",className:"btn btn-sat","aria-label":e.label,title:e.label,tabIndex:o?0:-1,"data-testid":`action-${e.key}`,onClick:()=>k(e),style:{transform:b(e),transitionDelay:u(n),opacity:o?1:0,pointerEvents:o?"auto":"none"},children:(0,t.jsx)("svg",{viewBox:"0 0 24 24",width:"24",height:"24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:e.icon})},e.key)),(0,t.jsx)("button",{type:"button","data-testid":"go",className:"btn btn-main","aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE","aria-expanded":o,onClick:()=>s(e=>!e),children:(0,t.jsx)("svg",{viewBox:"0 0 24 24",width:"28",height:"28",fill:"none",stroke:"currentColor",strokeWidth:"2.2",strokeLinecap:"round",strokeLinejoin:"round",style:{transform:o?"rotate(45deg)":"rotate(0deg)"},children:(0,t.jsx)("path",{d:"M12 5v14M5 12h14"})})})]})]}),(0,t.jsx)("input",{ref:f,type:"file",accept:"image/*",multiple:!0,onChange:w,style:{display:"none"}})]})}(0,x.createRoot)(document.getElementById("root")).render(y.default.createElement(p));
