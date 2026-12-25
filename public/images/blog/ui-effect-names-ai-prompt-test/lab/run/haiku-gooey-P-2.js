import{b as E}from"./c-57MNAJFG.js";import{a as m,b as g}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var h=n(m(),1),x=n(E(),1);var a=n(m(),1),e=n(g(),1),p=300,i=64,r=52,u=110,l=p-24-i/2,b=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",icon:"\u{1F4C4}",angle:180},{key:"image",label:"\u52A0\u5165\u5716\u7247",icon:"\u{1F5BC}\uFE0F",angle:225},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:"\u{1F4C1}",angle:270}],M=`
  * { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-family: system-ui, "Microsoft JhengHei", sans-serif;
    background: #f4f4f8;
    color: #222;
  }
  .page h1 { margin: 0; font-size: 1.6rem; }
  .page p { margin: 0; color: #666; }

  .fab-wrap {
    position: fixed;
    right: 0;
    bottom: 0;
    width: ${p}px;
    height: ${p}px;
    pointer-events: none; /* \u53EA\u6709\u6309\u9215\u53EF\u4EE5\u9EDE\u64CA */
  }

  /* \u6574\u5C64\u5957\u7528 goo \u6FFE\u93E1\uFF1A\u5713\u5F62\u4E4B\u9593\u9760\u8FD1\u6642\u6703\u878D\u5408\u6210\u6C34\u6EF4 */
  .goo-layer {
    position: absolute;
    inset: 0;
    filter: url(#goo);
  }

  .goo-defs {
    position: absolute;
    width: 0;
    height: 0;
    pointer-events: none;
  }

  .mini,
  .main {
    position: absolute;
    border: none;
    border-radius: 50%;
    background: #6366f1;
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    outline: none;
    -webkit-tap-highlight-color: transparent;
  }

  .mini {
    width: ${r}px;
    height: ${r}px;
    left: ${l-r/2}px;
    top: ${l-r/2}px;
    font-size: 22px;
    opacity: 0;
    pointer-events: none;
    transition:
      transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
      opacity 0.25s ease;
  }
  .mini.show {
    opacity: 1;
    pointer-events: auto;
  }
  .mini:hover { background: #4f46e5; }
  .mini:focus-visible { box-shadow: 0 0 0 3px #a5b4fc; }

  .main {
    width: ${i}px;
    height: ${i}px;
    left: ${l-i/2}px;
    top: ${l-i/2}px;
    font-size: 36px;
    line-height: 1;
    pointer-events: auto;
    transition:
      transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1),
      background 0.3s ease;
  }
  .main:hover { background: #4f46e5; }
  .main:focus-visible { box-shadow: 0 0 0 3px #a5b4fc; }
  .main.open { transform: rotate(45deg); }
  .main:active { transform: scale(0.92); }
  .main.open:active { transform: rotate(45deg) scale(0.92); }
`;function d(){let[o,c]=(0,a.useState)(!1),[y,v]=(0,a.useState)("");(0,a.useEffect)(()=>{let t=s=>{s.key==="Escape"&&c(!1)};return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)},[]);let w=t=>{v(t),c(!1)};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:M}),(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("h1",{children:"\u6D6E\u52D5\u52D5\u4F5C\u6309\u9215"}),(0,e.jsxs)("p",{children:["\u6700\u8FD1\u52D5\u4F5C\uFF1A",y||"\u5C1A\u672A\u9078\u64C7"]})]}),(0,e.jsxs)("div",{className:"fab-wrap",children:[(0,e.jsx)("svg",{className:"goo-defs","aria-hidden":"true",children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"goo",children:[(0,e.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"9",result:"blur"}),(0,e.jsx)("feColorMatrix",{in:"blur",mode:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9",result:"goo"}),(0,e.jsx)("feComposite",{in:"SourceGraphic",in2:"goo",operator:"atop"})]})})}),(0,e.jsxs)("div",{className:"goo-layer",children:[b.map((t,s)=>{let f=t.angle*Math.PI/180,k=Math.round(u*Math.cos(f)),$=Math.round(u*Math.sin(f)),N=o?s*60:(b.length-1-s)*50;return(0,e.jsx)("button",{type:"button",className:`mini${o?" show":""}`,style:{transform:o?`translate(${k}px, ${$}px) scale(1)`:"translate(0px, 0px) scale(0.4)",transitionDelay:`${N}ms`},onClick:()=>w(t.label),"aria-label":t.label,title:t.label,tabIndex:o?0:-1,children:t.icon},t.key)}),(0,e.jsx)("button",{type:"button","data-testid":"go",className:`main${o?" open":""}`,"aria-expanded":o,"aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE",onClick:()=>c(t=>!t),children:"+"})]})]})]})}(0,x.createRoot)(document.getElementById("root")).render(h.default.createElement(d));
