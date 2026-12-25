import{a}from"./c-UT543AQW.js";import{b as x}from"./c-57MNAJFG.js";import{a as u,b as f}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var b=r(u(),1),m=r(x(),1);var n=r(u(),1);var e=r(f(),1),h=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",x:0,y:-92,icon:(0,e.jsxs)("svg",{viewBox:"0 0 24 24",width:"22",height:"22",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M6 3h8l4 4v14H6z"}),(0,e.jsx)("path",{d:"M14 3v4h4"})]})},{key:"image",label:"\u52A0\u5165\u5716\u7247",x:-68,y:-68,icon:(0,e.jsxs)("svg",{viewBox:"0 0 24 24",width:"22",height:"22",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("rect",{x:"3",y:"5",width:"18",height:"14",rx:"2"}),(0,e.jsx)("circle",{cx:"8.5",cy:"10.5",r:"1.5"}),(0,e.jsx)("path",{d:"M21 16l-5-5-8 9"})]})},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",x:-92,y:0,icon:(0,e.jsx)("svg",{viewBox:"0 0 24 24",width:"22",height:"22",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:(0,e.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"})})}],w=()=>(0,e.jsx)("svg",{viewBox:"0 0 24 24",width:"28",height:"28",fill:"none",stroke:"currentColor",strokeWidth:"2.4",strokeLinecap:"round",children:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"})});function d(){let[o,l]=(0,n.useState)(!1),[g,p]=(0,n.useState)("\u5C1A\u672A\u64CD\u4F5C"),c=(0,n.useRef)(null);(0,n.useEffect)(()=>{let t=i=>i.key==="Escape"&&l(!1);return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)},[]);let y=t=>{if(l(!1),t==="image"){c.current?.click();return}p(t==="file"?"\u5DF2\u9078\u64C7\uFF1A\u65B0\u589E\u6A94\u6848":"\u5DF2\u9078\u64C7\uFF1A\u65B0\u589E\u8CC7\u6599\u593E")},k=t=>{let i=t.target.files?.[0];p(i?`\u5DF2\u52A0\u5165\u5716\u7247\uFF1A${i.name}`:"\u672A\u9078\u64C7\u5716\u7247"),t.target.value=""},v=t=>o?t*45:(h.length-1-t)*45;return(0,e.jsxs)("div",{style:s.page,children:[(0,e.jsx)("style",{children:L}),(0,e.jsxs)("main",{style:s.main,children:[(0,e.jsx)("h1",{style:s.title,children:"\u6D6E\u52D5\u52D5\u4F5C\u6309\u9215"}),(0,e.jsx)("p",{style:s.status,children:g})]}),(0,e.jsx)("input",{ref:c,type:"file",accept:"image/*",hidden:!0,onChange:k}),(0,e.jsx)("div",{className:"fab-wrap",children:(0,e.jsx)(a,{blur:6,contrast:18,fill:"#6366f1",children:(0,e.jsxs)("div",{className:"fab-stack",children:[h.map((t,i)=>(0,e.jsx)(a.Item,{effect:"morph",x:o?t.x:0,y:o?t.y:0,transition:"bouncy",delay:v(i),children:(0,e.jsx)("button",{type:"button",className:`round-btn sub ${o?"is-open":""}`,"aria-label":t.label,title:t.label,disabled:!o,tabIndex:o?0:-1,onClick:()=>y(t.key),children:t.icon})},t.key)),(0,e.jsx)(a.Item,{effect:"morph",x:0,y:0,transition:"bouncy",children:(0,e.jsx)("button",{type:"button","data-testid":"go",className:"round-btn main","aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE","aria-expanded":o,onClick:()=>l(t=>!t),children:(0,e.jsx)("span",{className:`plus ${o?"rotated":""}`,children:(0,e.jsx)(w,{})})})})]})})})]})}var s={page:{minHeight:"100vh",margin:0,background:"linear-gradient(135deg, #eef2ff, #fdf2f8)",fontFamily:'"Noto Sans TC", system-ui, sans-serif',color:"#1e293b"},main:{padding:"48px 32px"},title:{margin:0,fontSize:28},status:{marginTop:12,color:"#475569"}},L=`
  .fab-wrap {
    position: fixed;
    right: 28px;
    bottom: 28px;
    width: 56px;
    height: 56px;
    z-index: 50;
  }

  .fab-stack {
    position: relative;
    width: 56px;
    height: 56px;
  }

  .round-btn {
    position: absolute;
    left: 0;
    top: 0;
    width: 56px;
    height: 56px;
    border: 0;
    border-radius: 50%;
    background: #6366f1;
    color: #fff;
    display: grid;
    place-items: center;
    cursor: pointer;
    padding: 0;
    -webkit-tap-highlight-color: transparent;
    transition: transform 0.2s ease, background 0.2s ease, opacity 0.2s ease;
  }

  .round-btn:focus-visible {
    outline: 3px solid #a5b4fc;
    outline-offset: 3px;
  }

  .round-btn.sub {
    width: 48px;
    height: 48px;
    left: 4px;
    top: 4px;
    background: #8b5cf6;
    opacity: 0;
    pointer-events: none;
  }

  .round-btn.sub.is-open {
    opacity: 1;
    pointer-events: auto;
  }

  .round-btn.sub:hover:not(:disabled) {
    transform: scale(1.08);
    background: #7c3aed;
  }

  .round-btn.main:hover {
    background: #4f46e5;
  }

  .round-btn.main:active {
    transform: scale(0.94);
  }

  .plus {
    display: inline-flex;
    transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .plus.rotated {
    transform: rotate(135deg);
  }

  @media (prefers-reduced-motion: reduce) {
    .round-btn, .plus { transition: none; }
  }
`;(0,m.createRoot)(document.getElementById("root")).render(b.default.createElement(d));
