import{b as E}from"./c-57MNAJFG.js";import{a as m,b as y}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var M=i(m(),1),w=i(E(),1);var r=i(m(),1),e=i(y(),1),l=120,h=320,c=64,d=52,x=h-c/2,v=(c-d)/2,b=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",angle:180,icon:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("path",{d:"M6 3h8l4 4v14H6z"}),(0,e.jsx)("path",{d:"M14 3v4h4"})]})},{key:"image",label:"\u52A0\u5165\u5716\u7247",angle:225,icon:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("rect",{x:"3",y:"4",width:"18",height:"16",rx:"2"}),(0,e.jsx)("circle",{cx:"9",cy:"10",r:"2"}),(0,e.jsx)("path",{d:"M21 16l-5-5-8 8"})]})},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",angle:270,icon:(0,e.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"})}],k=({size:o=22,children:n})=>(0,e.jsx)("svg",{viewBox:"0 0 24 24",width:o,height:o,fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",focusable:"false",children:n}),I=`
html, body, #root { height: 100%; }
body { margin: 0; background: #0f172a; }
.page {
  min-height: 100vh;
  font-family: system-ui, "Microsoft JhengHei", sans-serif;
  color: #e2e8f0;
}
.goo-defs { position: absolute; width: 0; height: 0; }
.status {
  position: fixed; top: 24px; left: 24px;
  margin: 0; font-size: 16px;
}
.fab-wrap {
  position: fixed; right: 24px; bottom: 24px;
  width: ${h}px; height: ${h}px;
  pointer-events: none;
}
.goo-layer { position: absolute; inset: 0; }
.label-layer { position: absolute; inset: 0; pointer-events: none; }
.fab {
  position: absolute; right: 0; bottom: 0;
  width: ${c}px; height: ${c}px;
  border: none; border-radius: 50%;
  background: #6366f1; color: #fff;
  display: grid; place-items: center;
  cursor: pointer; pointer-events: auto;
  transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.fab:hover { background: #4f46e5; }
.action {
  position: absolute; left: ${v}px; top: ${v}px;
  width: ${d}px; height: ${d}px;
  border: none; border-radius: 50%;
  background: #818cf8; color: #fff;
  display: grid; place-items: center;
  cursor: pointer;
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.action:hover { background: #a5b4fc; }
.fab:focus-visible, .action:focus-visible {
  outline: 3px solid #c7d2fe; outline-offset: 3px;
}
.label {
  position: absolute;
  padding: 6px 12px;
  border-radius: 999px;
  background: #1e293b; color: #f8fafc;
  font-size: 14px; white-space: nowrap;
  transition: opacity 0.25s ease;
}
`;function g(){let[o,n]=(0,r.useState)(!1),[$,N]=(0,r.useState)("\u9EDE\u53F3\u4E0B\u89D2\u7684 \uFF0B \u958B\u59CB");(0,r.useEffect)(()=>{let t=a=>{a.key==="Escape"&&n(!1)};return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)},[]);let C=t=>{N(`\u5DF2\u9078\u64C7\uFF1A${t}`),n(!1)};return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:I}),(0,e.jsx)("svg",{className:"goo-defs","aria-hidden":"true",focusable:"false",children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"goo-filter",children:[(0,e.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"9",result:"blur"}),(0,e.jsx)("feColorMatrix",{in:"blur",mode:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -12",result:"goo"}),(0,e.jsx)("feComposite",{in:"SourceGraphic",in2:"goo",operator:"atop"})]})})}),(0,e.jsx)("p",{className:"status",children:$}),(0,e.jsxs)("div",{className:"fab-wrap",children:[(0,e.jsxs)("div",{className:"goo-layer",style:{filter:"url(#goo-filter)"},children:[(0,e.jsx)("button",{type:"button",className:"fab","data-testid":"go",onClick:()=>n(t=>!t),"aria-expanded":o,"aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE",style:{transform:o?"rotate(45deg)":"rotate(0deg)"},children:(0,e.jsx)(k,{size:28,children:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"})})}),b.map((t,a)=>{let s=t.angle*Math.PI/180,p=Math.round(Math.cos(s)*l),f=Math.round(Math.sin(s)*l),u=o?a*70:(b.length-1-a)*50;return(0,e.jsx)("button",{type:"button",className:"action","aria-label":t.label,title:t.label,onClick:()=>C(t.label),style:{transform:o?`translate(${p}px, ${f}px) scale(1)`:"translate(0px, 0px) scale(0.2)",transitionDelay:`${u}ms`,pointerEvents:o?"auto":"none"},children:(0,e.jsx)(k,{children:t.icon})},t.key)})]}),(0,e.jsx)("div",{className:"label-layer",children:b.map((t,a)=>{let s=t.angle*Math.PI/180,p=Math.round(Math.cos(s)*l),f=Math.round(Math.sin(s)*l),u=o?a*70+150:0;return(0,e.jsx)("span",{className:"label",style:{left:x+p-d/2-10,top:x+f,transform:"translate(-100%, -50%)",opacity:o?1:0,transitionDelay:`${u}ms`},children:t.label},t.key)})})]})]})}(0,w.createRoot)(document.getElementById("root")).render(M.default.createElement(g));
