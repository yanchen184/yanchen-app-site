import{b as I}from"./c-57MNAJFG.js";import{a as u,b as h}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var y=r(u(),1),v=r(I(),1);var o=r(u(),1),e=r(h(),1),g=110,s=56,c=320,b=c-32,N="#6366f1",m=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",icon:"file",angle:180},{key:"image",label:"\u52A0\u5165\u5716\u7247",icon:"image",angle:225},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:"folder",angle:270}],R=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: #f5f5f7;
    color: #1f2937;
    font-family: system-ui, "Microsoft JhengHei", sans-serif;
  }
  .card { text-align: center; }
  .card h1 { margin: 0 0 8px; font-size: 24px; }
  .card p { margin: 0; color: #6b7280; }

  .fab-box {
    position: fixed;
    right: 24px;
    bottom: 24px;
    width: ${c}px;
    height: ${c}px;
    pointer-events: none;
    filter: url(#goo);
  }
  .fab-btn {
    position: absolute;
    left: ${b-s/2}px;
    top: ${b-s/2}px;
    width: ${s}px;
    height: ${s}px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: ${N};
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    pointer-events: auto;
    -webkit-tap-highlight-color: transparent;
  }
  .fab-btn:focus-visible {
    outline: 3px solid #a5b4fc;
    outline-offset: 3px;
  }
  .fab-main {
    transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .fab-item {
    transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease;
  }
  .fab-item:hover { filter: brightness(1.1); }

  @media (prefers-reduced-motion: reduce) {
    .fab-main, .fab-item {
      transition-duration: 0.01s !important;
      transition-delay: 0s !important;
    }
  }
`;function x({type:n}){let a={width:22,height:22,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":!0};switch(n){case"file":return(0,e.jsxs)("svg",{...a,children:[(0,e.jsx)("path",{d:"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"}),(0,e.jsx)("path",{d:"M14 3v5h5"})]});case"image":return(0,e.jsxs)("svg",{...a,children:[(0,e.jsx)("rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}),(0,e.jsx)("circle",{cx:"8.5",cy:"8.5",r:"1.5"}),(0,e.jsx)("path",{d:"M21 15l-5-5L5 21"})]});case"folder":return(0,e.jsx)("svg",{...a,children:(0,e.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"})});case"plus":return(0,e.jsx)("svg",{...a,width:26,height:26,children:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"})});default:return null}}function d(){let[n,a]=(0,o.useState)(!1),[k,l]=(0,o.useState)("\u9EDE\u53F3\u4E0B\u89D2\u7684 \uFF0B \u958B\u59CB"),f=(0,o.useRef)(null);(0,o.useEffect)(()=>{if(!n)return;let t=i=>{i.key==="Escape"&&a(!1)};return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)},[n]);function w(t){a(!1),t==="file"&&l("\u5DF2\u9078\u64C7\uFF1A\u65B0\u589E\u6A94\u6848"),t==="folder"&&l("\u5DF2\u9078\u64C7\uFF1A\u65B0\u589E\u8CC7\u6599\u593E"),t==="image"&&f.current?.click()}function M(t){let i=t.target.files?.[0];i&&l(`\u5DF2\u52A0\u5165\u5716\u7247\uFF1A${i.name}`),t.target.value=""}return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:R}),(0,e.jsx)("svg",{width:"0",height:"0",style:{position:"absolute"},"aria-hidden":"true",children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"goo",x:"-50%",y:"-50%",width:"200%",height:"200%",children:[(0,e.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"9",result:"blur"}),(0,e.jsx)("feColorMatrix",{in:"blur",mode:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9",result:"goo"}),(0,e.jsx)("feBlend",{in:"SourceGraphic",in2:"goo"})]})})}),(0,e.jsx)("div",{className:"page",children:(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("h1",{children:"\u6211\u7684\u6A94\u6848"}),(0,e.jsx)("p",{children:k})]})}),(0,e.jsxs)("div",{className:"fab-box",children:[m.map((t,i)=>{let p=t.angle*Math.PI/180,$=Math.round(Math.cos(p)*g),C=Math.round(Math.sin(p)*g),E=n?i*60:(m.length-1-i)*40;return(0,e.jsx)("button",{type:"button",className:"fab-btn fab-item",title:t.label,"aria-label":t.label,tabIndex:n?0:-1,onClick:()=>w(t.key),style:{transform:n?`translate(${$}px, ${C}px) scale(1)`:"translate(0px, 0px) scale(0.3)",opacity:n?1:0,pointerEvents:n?"auto":"none",transitionDelay:`${E}ms`},children:(0,e.jsx)(x,{type:t.icon})},t.key)}),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"fab-btn fab-main","aria-label":n?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE","aria-expanded":n,onClick:()=>a(t=>!t),style:{transform:n?"rotate(135deg)":"rotate(0deg)"},children:(0,e.jsx)(x,{type:"plus"})})]}),(0,e.jsx)("input",{ref:f,type:"file",accept:"image/*",hidden:!0,onChange:M})]})}(0,v.createRoot)(document.getElementById("root")).render(y.default.createElement(d));
