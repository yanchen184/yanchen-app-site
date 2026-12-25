import{a as s}from"./c-UT543AQW.js";import{b}from"./c-57MNAJFG.js";import{a as d,b as f}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var u=n(d(),1),h=n(b(),1);var a=n(d(),1);var e=n(f(),1),y={position:"relative",width:220,height:150},x=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",x:-60,y:-40,icon:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("path",{d:"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"}),(0,e.jsx)("path",{d:"M14 3v5h5"})]})},{key:"image",label:"\u52A0\u5165\u5716\u7247",x:0,y:-72,icon:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("rect",{x:"3",y:"4",width:"18",height:"16",rx:"2"}),(0,e.jsx)("circle",{cx:"9",cy:"10",r:"2"}),(0,e.jsx)("path",{d:"m21 16-5-5-8 8"})]})},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",x:60,y:-40,icon:(0,e.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"})}],k=`
  .fab-page {
    min-height: 100vh;
    margin: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 24px;
    background: #f4f4f5;
    color: #202020;
    font-family: system-ui, "Microsoft JhengHei", sans-serif;
  }
  .gz-btn {
    width: 100%;
    height: 100%;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .gz-btn:focus-visible {
    outline: 2px solid #202020;
    outline-offset: 3px;
  }
  .gz-icon {
    transition: transform 350ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .fab-status {
    font-size: 14px;
    color: #525252;
    min-height: 20px;
    margin: 0;
  }
  @media (prefers-reduced-motion: reduce) {
    .gz-icon { transition: none; }
  }
`;function p({children:o,size:i=20,rotate:r=0}){return(0,e.jsx)("svg",{className:"gz-icon",width:i,height:i,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",focusable:"false",style:{transform:`rotate(${r}deg)`},children:o})}function c(){let[o,i]=(0,a.useState)(!1),[r,m]=(0,a.useState)("");(0,a.useEffect)(()=>{if(!o)return;let t=l=>{l.key==="Escape"&&i(!1)};return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)},[o]);let g=t=>{m(t),i(!1)};return(0,e.jsxs)("div",{className:"fab-page",children:[(0,e.jsx)("style",{children:k}),(0,e.jsxs)(s,{fill:"#202020",blur:6,contrast:18,shadow:"0 2px 6px rgba(0,0,0,.12)",style:y,children:[x.map((t,l)=>(0,e.jsx)(s.Item,{style:{position:"absolute",left:88,top:88,width:44,height:44},x:o?t.x:0,y:o?t.y:0,transition:"bouncy",delay:l*40,children:(0,e.jsx)("button",{className:"gz-btn","aria-label":t.label,tabIndex:o?0:-1,onClick:()=>g(t.label),children:(0,e.jsx)(p,{size:20,children:t.icon})})},t.key)),(0,e.jsx)(s.Item,{style:{position:"absolute",left:82,top:82,width:56,height:56},children:(0,e.jsx)("button",{className:"gz-btn","data-testid":"go","aria-expanded":o,"aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE",onClick:()=>i(t=>!t),children:(0,e.jsx)(p,{size:24,rotate:o?45:0,children:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"})})})})]}),(0,e.jsx)("p",{className:"fab-status",children:r?`\u4E0A\u6B21\u52D5\u4F5C\uFF1A${r}`:"\u9EDE\u64CA\u300C\uFF0B\u300D\u5C55\u958B\u9078\u55AE"})]})}(0,h.createRoot)(document.getElementById("root")).render(u.default.createElement(c));
