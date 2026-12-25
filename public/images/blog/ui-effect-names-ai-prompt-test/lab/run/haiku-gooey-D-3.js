import{b as N}from"./c-57MNAJFG.js";import{a as u,b as h}from"./c-K5K75P3W.js";import{b as l}from"./c-427Z5ASM.js";var w=l(u(),1),k=l(N(),1);var d=l(u(),1),t=l(h(),1),i=60,b=52,x=100,v="cubic-bezier(.34,1.56,.64,1)",f=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",angle:90,icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M6 3h8l5 5v13H6z"}),(0,t.jsx)("path",{d:"M14 3v5h5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",angle:135,icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("rect",{x:"3",y:"4",width:"18",height:"16",rx:"2"}),(0,t.jsx)("circle",{cx:"9",cy:"10",r:"2"}),(0,t.jsx)("path",{d:"M21 16l-5-5-9 9"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",angle:180,icon:(0,t.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"})}],y=a=>{let o=a*Math.PI/180;return{x:Math.cos(o)*x,y:-Math.sin(o)*x}};function $({onAction:a}){let[o,p]=(0,d.useState)(!1),M=f.length;(0,d.useEffect)(()=>{let e=n=>{n.key==="Escape"&&p(!1)};return window.addEventListener("keydown",e),()=>window.removeEventListener("keydown",e)},[]);let g=(e,n,r,s)=>{let c=o?e*60:(M-1-e)*40;return{width:n,height:n,marginLeft:-n/2,marginTop:-n/2,transform:o?`translate(${r}px, ${s}px) scale(1)`:"translate(0px, 0px) scale(.5)",transition:`transform 500ms ${v} ${c}ms, opacity 250ms ease ${c}ms`}};return(0,t.jsxs)("div",{className:"fab",children:[(0,t.jsxs)("div",{className:"goo-layer","aria-hidden":"true",children:[f.map((e,n)=>{let{x:r,y:s}=y(e.angle);return(0,t.jsx)("div",{className:"blob",style:g(n,b,r,s)},e.id)}),(0,t.jsx)("div",{className:"blob",style:{width:i,height:i,marginLeft:-i/2,marginTop:-i/2}})]}),(0,t.jsxs)("div",{className:"ui-layer",children:[f.map((e,n)=>{let{x:r,y:s}=y(e.angle),c=g(n,b,r,s);return(0,t.jsx)("button",{className:"btn","aria-label":e.label,title:e.label,disabled:!o,onClick:()=>{p(!1),a(e.label)},style:{...c,opacity:o?1:0,pointerEvents:o?"auto":"none"},children:(0,t.jsx)("svg",{viewBox:"0 0 24 24",children:e.icon})},e.id)}),(0,t.jsx)("button",{className:"btn","data-testid":"go","aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE","aria-expanded":o,onClick:()=>p(e=>!e),style:{width:i,height:i,marginLeft:-i/2,marginTop:-i/2,transform:`rotate(${o?45:0}deg)`,transition:`transform 400ms ${v}`},children:(0,t.jsx)("svg",{viewBox:"0 0 24 24",children:(0,t.jsx)("path",{d:"M12 5v14M5 12h14"})})})]})]})}function m(){let[a,o]=(0,d.useState)("");return(0,t.jsxs)("div",{className:"page",children:[(0,t.jsx)("svg",{width:"0",height:"0",style:{position:"absolute"},"aria-hidden":"true",children:(0,t.jsx)("defs",{children:(0,t.jsxs)("filter",{id:"goo",x:"-50%",y:"-50%",width:"200%",height:"200%",children:[(0,t.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"7",result:"blur"}),(0,t.jsx)("feColorMatrix",{in:"blur",mode:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9",result:"goo"}),(0,t.jsx)("feComposite",{in:"SourceGraphic",in2:"goo",operator:"atop"})]})})}),(0,t.jsxs)("main",{className:"content",children:[(0,t.jsx)("h1",{children:"\u6A94\u6848\u5DE5\u5177"}),(0,t.jsx)("p",{children:a?`\u4F60\u9078\u4E86\uFF1A${a}`:"\u9EDE\u53F3\u4E0B\u89D2\u7684 \uFF0B \u5C55\u958B\u9078\u55AE"})]}),(0,t.jsx)($,{onAction:o}),(0,t.jsx)("style",{children:A})]})}var A=`
  * { box-sizing: border-box; }

  .page {
    min-height: 100vh;
    margin: 0;
    background: #f4f4f7;
    font-family: system-ui, "Microsoft JhengHei", sans-serif;
    color: #333;
  }

  .content {
    padding: 48px 32px;
  }
  .content h1 { margin: 0 0 8px; font-size: 24px; }
  .content p { margin: 0; color: #666; }

  .fab {
    position: fixed;
    right: 32px;
    bottom: 32px;
    width: ${i}px;
    height: ${i}px;
  }

  .goo-layer {
    position: absolute;
    inset: -140px;
    pointer-events: none;
    filter: url(#goo) drop-shadow(0 6px 10px rgba(0, 0, 0, 0.18));
  }

  .blob {
    position: absolute;
    left: 50%;
    top: 50%;
    border-radius: 50%;
    background: #6366f1;
  }

  .ui-layer {
    position: absolute;
    inset: 0;
  }

  .btn {
    position: absolute;
    left: 50%;
    top: 50%;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: #fff;
    display: grid;
    place-items: center;
    cursor: pointer;
  }
  .btn svg {
    width: 24px;
    height: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .btn:focus-visible {
    outline: 3px solid #a5b4fc;
    outline-offset: 3px;
  }

  @media (prefers-reduced-motion: reduce) {
    .blob, .btn { transition: none !important; }
  }
`;(0,k.createRoot)(document.getElementById("root")).render(w.default.createElement(m));
