import{a as i}from"./c-UT543AQW.js";import{b as u}from"./c-57MNAJFG.js";import{a as p,b as d}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var f=n(p(),1),b=n(u(),1);var a=n(p(),1);var t=n(d(),1),y=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",icon:"\u{1F4C4}",x:0,y:-96,delay:0},{key:"image",label:"\u52A0\u5165\u5716\u7247",icon:"\u{1F5BC}\uFE0F",x:-68,y:-68,delay:40},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:"\u{1F4C1}",x:-96,y:0,delay:80}],x=`
  * { box-sizing: border-box; }
  .page {
    min-height: 100vh;
    margin: 0;
    background: #f3f4f6;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
  }
  .hint {
    padding: 32px 24px;
    color: #374151;
    font-size: 16px;
  }
  .fab-area {
    position: fixed;
    right: 24px;
    bottom: 24px;
    width: 56px;
    height: 56px;
  }
  .round-btn {
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 50%;
    cursor: pointer;
    color: #fff;
    padding: 0;
    outline: none;
  }
  .round-btn:focus-visible {
    box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.45);
  }
  .main {
    width: 56px;
    height: 56px;
    background: #4f46e5;
    font-size: 30px;
    font-weight: 300;
    line-height: 1;
  }
  .main span {
    display: block;
    transition: transform 0.35s ease;
  }
  .main.open span {
    transform: rotate(45deg);
  }
  .sub {
    width: 48px;
    height: 48px;
    background: #fff;
    color: #4f46e5;
    font-size: 20px;
    transition: opacity 0.2s ease;
  }
  .sub.hidden {
    opacity: 0;
    pointer-events: none;
  }
`;function s(){let[o,r]=(0,a.useState)(!1),[l,m]=(0,a.useState)(""),c=e=>{m(e),r(!1)};return(0,t.jsxs)("div",{className:"page",children:[(0,t.jsx)("style",{children:x}),(0,t.jsx)("p",{className:"hint",children:l?`\u5DF2\u9078\u64C7\uFF1A${l}`:"\u9EDE\u53F3\u4E0B\u89D2\u7684 \uFF0B \u5C55\u958B\u9078\u55AE"}),(0,t.jsx)("div",{className:"fab-area",children:(0,t.jsxs)(i,{blur:6,contrast:18,fill:"#fff",children:[y.map(e=>(0,t.jsx)(i.Item,{effect:"morph",x:o?e.x:0,y:o?e.y:0,transition:"bouncy",delay:o?e.delay:0,children:(0,t.jsx)("button",{type:"button",className:`round-btn sub ${o?"":"hidden"}`,title:e.label,"aria-label":e.label,tabIndex:o?0:-1,onClick:()=>c(e.label),children:e.icon})},e.key)),(0,t.jsx)(i.Item,{effect:"morph",x:0,y:0,transition:"bouncy",children:(0,t.jsx)("button",{type:"button","data-testid":"go",className:`round-btn main ${o?"open":""}`,"aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE","aria-expanded":o,onClick:()=>r(e=>!e),children:(0,t.jsx)("span",{children:"+"})})})]})})]})}(0,b.createRoot)(document.getElementById("root")).render(f.default.createElement(s));
