import{b as f}from"./c-57MNAJFG.js";import{a as d,b as p}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var c=i(d(),1),h=i(f(),1);var n=i(d(),1),e=i(p(),1),a=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",color:"#00b894",x:0,y:-84,icon:(0,e.jsxs)("svg",{viewBox:"0 0 24 24",width:"24",height:"24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,e.jsx)("path",{d:"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"}),(0,e.jsx)("path",{d:"M14 3v5h5"}),(0,e.jsx)("path",{d:"M12 11v6M9 14h6"})]})},{key:"image",label:"\u52A0\u5165\u5716\u7247",color:"#fdcb6e",x:-59,y:-59,icon:(0,e.jsxs)("svg",{viewBox:"0 0 24 24",width:"24",height:"24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,e.jsx)("rect",{x:"3",y:"4",width:"18",height:"16",rx:"2"}),(0,e.jsx)("circle",{cx:"9",cy:"10",r:"2"}),(0,e.jsx)("path",{d:"m21 16-5-5-8 8"})]})},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",color:"#e17055",x:-84,y:0,icon:(0,e.jsxs)("svg",{viewBox:"0 0 24 24",width:"24",height:"24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,e.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}),(0,e.jsx)("path",{d:"M12 11v5M9.5 13.5h5"})]})}],u=`
  * { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    margin: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    background: #f4f4f8;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
    color: #2d3436;
  }
  .page h1 { font-size: 20px; margin: 0; }
  .page p { margin: 0; color: #636e72; font-size: 14px; }

  .fab {
    position: fixed;
    right: 24px;
    bottom: 24px;
    width: 56px;
    height: 56px;
    z-index: 1000;
  }

  /* \u878D\u5408\u5C64\uFF1A\u5957\u7528 gooey \u6FFE\u93E1\uFF0C\u53EA\u8CA0\u8CAC\u756B\u8272\u584A */
  .goo {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 320px;
    height: 320px;
    filter: url(#goo);
    pointer-events: none;
  }

  .blob {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    transform: translate(0, 0) scale(0.4);
    transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
    transition-delay: var(--d);
  }
  .fab.open .blob.item {
    transform: translate(var(--x), var(--y)) scale(1);
  }
  .blob.main {
    transform: none;
    background: #6c5ce7;
    transition: none;
  }

  /* \u4E92\u52D5\u5C64\uFF1A\u4E0D\u5957\u6FFE\u93E1\uFF0C\u653E\u6309\u9215\u8207\u5716\u793A */
  .ctrl {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 56px;
    height: 56px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transform: translate(0, 0) scale(0.4);
    opacity: 0;
    pointer-events: none;
    transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1),
                opacity 0.25s ease;
    transition-delay: var(--d);
    -webkit-tap-highlight-color: transparent;
  }
  .fab.open .ctrl.item {
    transform: translate(var(--x), var(--y)) scale(1);
    opacity: 1;
    pointer-events: auto;
  }
  .ctrl.item:hover svg { transform: scale(1.15); }
  .ctrl.item:focus-visible,
  .ctrl.main:focus-visible {
    outline: 3px solid rgba(108, 92, 231, 0.35);
    outline-offset: 3px;
  }
  .ctrl svg { transition: transform 0.2s ease; }

  .ctrl.main {
    opacity: 1;
    pointer-events: auto;
    transform: none;
    transition: transform 0.45s ease;
  }
  .fab.open .ctrl.main { transform: rotate(45deg); }
  .ctrl.main svg { width: 26px; height: 26px; }

  .label {
    position: absolute;
    right: 68px;
    white-space: nowrap;
    background: rgba(45, 52, 54, 0.85);
    color: #fff;
    font-size: 12px;
    padding: 4px 8px;
    border-radius: 6px;
    pointer-events: none;
  }
`;function s(){let[o,l]=(0,n.useState)(!1),[m,g]=(0,n.useState)(""),b=t=>{g(t),l(!1)};return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:u}),(0,e.jsx)("svg",{"aria-hidden":"true",style:{position:"absolute",width:0,height:0},children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"goo",x:"-50%",y:"-50%",width:"200%",height:"200%",children:[(0,e.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"8",result:"blur"}),(0,e.jsx)("feColorMatrix",{in:"blur",mode:"matrix",values:`1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 20 -9`,result:"goo"}),(0,e.jsx)("feComposite",{in:"SourceGraphic",in2:"goo",operator:"atop"})]})})}),(0,e.jsx)("h1",{children:"\u6D6E\u52D5\u9078\u55AE\uFF08Gooey\uFF09\u793A\u7BC4"}),(0,e.jsxs)("p",{children:["\u4E0A\u6B21\u64CD\u4F5C\uFF1A",m||"\u5C1A\u672A\u9078\u64C7"]}),(0,e.jsxs)("div",{className:`fab ${o?"open":""}`,children:[(0,e.jsxs)("div",{className:"goo","aria-hidden":"true",children:[a.map((t,r)=>(0,e.jsx)("div",{className:"blob item",style:{"--x":`${t.x}px`,"--y":`${t.y}px`,"--d":o?`${r*60}ms`:`${(a.length-1-r)*40}ms`,background:t.color}},t.key)),(0,e.jsx)("div",{className:"blob main"})]}),a.map((t,r)=>(0,e.jsx)("button",{type:"button",className:"ctrl item","aria-label":t.label,title:t.label,tabIndex:o?0:-1,style:{"--x":`${t.x}px`,"--y":`${t.y}px`,"--d":o?`${r*60}ms`:`${(a.length-1-r)*40}ms`},onClick:()=>b(t.label),children:t.icon},t.key)),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"ctrl main","aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE","aria-expanded":o,onClick:()=>l(t=>!t),children:(0,e.jsx)("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.5",strokeLinecap:"round","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"})})})]})]})}(0,h.createRoot)(document.getElementById("root")).render(c.default.createElement(s));
