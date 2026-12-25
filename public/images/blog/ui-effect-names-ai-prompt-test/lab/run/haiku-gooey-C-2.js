import{b as y}from"./c-57MNAJFG.js";import{a as c,b as d}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var u=i(c(),1),g=i(y(),1);var o=i(c(),1),e=i(d(),1),f=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",x:-108,y:0},{id:"image",label:"\u52A0\u5165\u5716\u7247",x:-76,y:-76},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",x:0,y:-108}],b=({children:a})=>(0,e.jsx)("svg",{viewBox:"0 0 24 24",width:"26",height:"26",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:a}),m={file:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("path",{d:"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"}),(0,e.jsx)("path",{d:"M14 3v5h5"})]}),image:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("rect",{x:"3",y:"4",width:"18",height:"16",rx:"2"}),(0,e.jsx)("circle",{cx:"9",cy:"10",r:"2"}),(0,e.jsx)("path",{d:"M21 16l-5-5-8 8"})]}),folder:(0,e.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}),plus:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"})},k=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    margin: 0;
    padding: 40px 24px;
    background: #0f172a;
    color: #e2e8f0;
    font-family: system-ui, -apple-system, "Microsoft JhengHei", sans-serif;
  }
  .page h1 { margin: 0 0 12px; font-size: 1.6rem; }
  .page p { margin: 0; color: #94a3b8; }

  /* \u6D6E\u52D5\u5BB9\u5668\uFF1A\u56FA\u5B9A\u5728\u53F3\u4E0B\u89D2\uFF0C\u672C\u8EAB\u4E0D\u6514\u622A\u9EDE\u64CA */
  .fab {
    position: fixed;
    right: 16px;
    bottom: 16px;
    width: 260px;
    height: 260px;
    pointer-events: none;
    z-index: 10;
  }
  .fab-blobs,
  .fab-icons {
    position: absolute;
    inset: 0;
  }
  /* Gooey\uFF1A\u53EA\u5957\u7528\u5728\u8272\u584A\u5C64\uFF0C\u5716\u793A\u5C64\u4E0D\u7D93\u904E\u6FFE\u93E1\uFF0C\u4FDD\u6301\u6E05\u6670 */
  .fab-blobs {
    filter: url(#goo);
    pointer-events: none;
  }

  .blob {
    position: absolute;
    left: 180px;
    top: 180px;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: #6366f1;
    transform: translate(0, 0) scale(0.2);
    transition: transform 0.5s cubic-bezier(0.34, 1.3, 0.64, 1);
  }
  .blob.main {
    transform: none;
  }
  .fab.open .blob:not(.main) {
    transform: translate(var(--tx), var(--ty)) scale(1);
  }

  .fab-icons {
    pointer-events: none;
  }
  .action,
  .main {
    position: absolute;
    left: 180px;
    top: 180px;
    width: 64px;
    height: 64px;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: #fff;
    display: grid;
    place-items: center;
    cursor: pointer;
    pointer-events: auto;
    -webkit-tap-highlight-color: transparent;
  }
  .action {
    transform: translate(0, 0) scale(0.2);
    opacity: 0;
    pointer-events: none;
    transition:
      transform 0.5s cubic-bezier(0.34, 1.3, 0.64, 1),
      opacity 0.3s ease;
  }
  .fab.open .action {
    transform: translate(var(--tx), var(--ty)) scale(1);
    opacity: 1;
    pointer-events: auto;
  }
  .action:hover svg { transform: scale(1.12); }
  .action svg { transition: transform 0.2s ease; }
  .main {
    transform: rotate(0deg);
    transition: transform 0.5s cubic-bezier(0.34, 1.3, 0.64, 1);
  }
  .fab.open .main { transform: rotate(45deg); }
  .action:focus-visible,
  .main:focus-visible {
    outline: 3px solid #a5b4fc;
    outline-offset: 4px;
  }

  @media (prefers-reduced-motion: reduce) {
    .blob, .action, .main, .action svg { transition-duration: 0.01s; }
  }
`;function s(){let[a,r]=(0,o.useState)(!1),[h,l]=(0,o.useState)("\u5C1A\u672A\u64CD\u4F5C"),p=(0,o.useRef)(null);(0,o.useEffect)(()=>{let t=n=>{n.key==="Escape"&&r(!1)};return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)},[]);let x=t=>{if(r(!1),t==="image"){p.current?.click();return}l(t==="file"?"\u5DF2\u65B0\u589E\u6A94\u6848":"\u5DF2\u65B0\u589E\u8CC7\u6599\u593E")},v=t=>{let n=t.target.files?.[0];n&&l(`\u5DF2\u52A0\u5165\u5716\u7247\uFF1A${n.name}`),t.target.value=""};return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:k}),(0,e.jsx)("svg",{width:"0",height:"0",style:{position:"absolute"},"aria-hidden":"true",children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"goo",x:"-50%",y:"-50%",width:"200%",height:"200%",children:[(0,e.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"7",result:"blur"}),(0,e.jsx)("feColorMatrix",{in:"blur",mode:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7",result:"goo"}),(0,e.jsx)("feComposite",{in:"SourceGraphic",in2:"goo",operator:"atop"})]})})}),(0,e.jsxs)("main",{children:[(0,e.jsx)("h1",{children:"Gooey \u6D6E\u52D5\u9078\u55AE"}),(0,e.jsxs)("p",{children:["\u6700\u8FD1\u64CD\u4F5C\uFF1A",h]})]}),(0,e.jsxs)("div",{className:`fab ${a?"open":""}`,children:[(0,e.jsxs)("div",{className:"fab-blobs",children:[f.map(t=>(0,e.jsx)("span",{className:"blob",style:{"--tx":`${t.x}px`,"--ty":`${t.y}px`}},t.id)),(0,e.jsx)("span",{className:"blob main"})]}),(0,e.jsxs)("div",{className:"fab-icons",children:[f.map(t=>(0,e.jsx)("button",{type:"button",className:"action",style:{"--tx":`${t.x}px`,"--ty":`${t.y}px`},"aria-label":t.label,title:t.label,"data-testid":`action-${t.id}`,tabIndex:a?0:-1,onClick:()=>x(t.id),children:(0,e.jsx)(b,{children:m[t.id]})},t.id)),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"main","aria-expanded":a,"aria-label":a?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE",onClick:()=>r(t=>!t),children:(0,e.jsx)(b,{children:m.plus})})]})]}),(0,e.jsx)("input",{ref:p,type:"file",accept:"image/*",onChange:v,hidden:!0})]})}(0,g.createRoot)(document.getElementById("root")).render(u.default.createElement(s));
