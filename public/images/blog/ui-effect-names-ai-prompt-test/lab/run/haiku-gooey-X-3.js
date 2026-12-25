import{a as r}from"./c-UT543AQW.js";import{b as h}from"./c-57MNAJFG.js";import{a as d,b as p}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var b=n(d(),1),f=n(h(),1);var a=n(d(),1);var t=n(p(),1),c=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",x:0,y:-70,icon:(0,t.jsxs)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:[(0,t.jsx)("path",{d:"M6 2h8l4 4v16H6z"}),(0,t.jsx)("path",{d:"M14 2v4h4"})]})},{key:"image",label:"\u52A0\u5165\u5716\u7247",x:-50,y:-50,icon:(0,t.jsxs)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:[(0,t.jsx)("rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}),(0,t.jsx)("circle",{cx:"9",cy:"9",r:"2"}),(0,t.jsx)("path",{d:"M21 15l-5-5L5 21"})]})},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",x:-70,y:0,icon:(0,t.jsx)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:(0,t.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"})})}],m=`
  * { box-sizing: border-box; }

  body {
    margin: 0;
    min-height: 100vh;
    background: #f5f6fa;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
  }

  .fab-root {
    position: fixed;
    right: 24px;
    bottom: 24px;
    width: 56px;
    height: 56px;
  }

  .fab-root .liquid-layer {
    position: absolute;
    inset: 0;
  }

  .fab-root .liquid-layer > * {
    position: absolute !important;
    left: 0;
    top: 0;
  }

  .round-btn {
    background: transparent;
    border: none;
    padding: 0;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    color: #fff;
    display: grid;
    place-items: center;
    cursor: pointer;
    outline: none;
    -webkit-tap-highlight-color: transparent;
    transition: transform 0.3s ease, opacity 0.3s ease;
  }

  .round-btn svg {
    width: 24px;
    height: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    pointer-events: none;
  }

  .round-btn:focus-visible {
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.45);
  }

  .main-btn {
    transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .fab-root.open .main-btn {
    transform: rotate(45deg);
  }

  .action-btn {
    opacity: 0;
    transform: scale(0.4);
    pointer-events: none;
  }

  .fab-root.open .action-btn {
    opacity: 1;
    transform: scale(1);
    pointer-events: auto;
  }
`;function l(){let[o,s]=(0,a.useState)(!1);(0,a.useEffect)(()=>{let e=i=>{i.key==="Escape"&&s(!1)};return window.addEventListener("keydown",e),()=>window.removeEventListener("keydown",e)},[]);let u=e=>{console.log("action:",e),s(!1)};return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("style",{children:m}),(0,t.jsx)("div",{className:`fab-root${o?" open":""}`,children:(0,t.jsxs)(r,{className:"liquid-layer",blur:6,contrast:18,fill:"#6366f1",children:[c.map((e,i)=>(0,t.jsx)(r.Item,{effect:"morph",x:o?e.x:0,y:o?e.y:0,transition:"bouncy",delay:o?i*40:(c.length-1-i)*40,children:(0,t.jsx)("button",{type:"button",className:"round-btn action-btn","aria-label":e.label,title:e.label,tabIndex:o?0:-1,onClick:()=>u(e.key),children:e.icon})},e.key)),(0,t.jsx)(r.Item,{effect:"morph",x:0,y:0,transition:"bouncy",children:(0,t.jsx)("button",{type:"button","data-testid":"go",className:"round-btn main-btn","aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE","aria-expanded":o,onClick:()=>s(e=>!e),children:(0,t.jsxs)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:[(0,t.jsx)("path",{d:"M12 5v14"}),(0,t.jsx)("path",{d:"M5 12h14"})]})})})]})})]})}(0,f.createRoot)(document.getElementById("root")).render(b.default.createElement(l));
