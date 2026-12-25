import{a as i}from"./c-UT543AQW.js";import{b as p}from"./c-57MNAJFG.js";import{a as l,b as s}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var f=n(l(),1),b=n(p(),1);var d=n(l(),1);var t=n(s(),1),u=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",icon:"\u{1F4C4}",x:0,y:-72,delay:60},{key:"image",label:"\u52A0\u5165\u5716\u7247",icon:"\u{1F5BC}\uFE0F",x:-52,y:-52,delay:0},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:"\u{1F4C1}",x:-72,y:0,delay:120}],m=`
  * { box-sizing: border-box; }
  html, body, #root { margin: 0; height: 100%; }
  body {
    font-family: system-ui, -apple-system, "Segoe UI", "Noto Sans TC", sans-serif;
    background: #f1f3f7;
  }

  .fab-page {
    position: relative;
    height: 100%;
    overflow: hidden;
  }

  /* \u9328\u9EDE\uFF1A\u56FA\u5B9A\u5728\u53F3\u4E0B\u89D2\uFF0C\u5927\u5C0F\u7B49\u65BC\u4E3B\u6309\u9215\u5340\u57DF */
  .fab-anchor {
    position: fixed;
    right: 24px;
    bottom: 24px;
    width: 64px;
    height: 64px;
    z-index: 10;
  }

  /* Liquid \u6839\u7BC0\u9EDE\u6490\u6EFF\u9328\u9EDE */
  .fab-anchor > div {
    position: absolute;
    inset: 0;
  }

  .round-btn {
    position: absolute;
    right: 4px;
    bottom: 4px;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    background: #fff;
    color: #333;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
    padding: 0;
    -webkit-tap-highlight-color: transparent;
  }

  .round-btn:focus-visible {
    outline: 3px solid #7c9cff;
    outline-offset: 3px;
  }

  .round-btn.main {
    background: #3b6cf6;
    color: #fff;
    font-size: 30px;
    font-weight: 300;
    transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .round-btn.main.open {
    transform: rotate(45deg);
  }

  .round-btn.action:hover {
    background: #f4f6ff;
  }
`;function a(){let[e,r]=(0,d.useState)(!1),c=o=>{console.log("action:",o),r(!1)};return(0,t.jsxs)("div",{className:"fab-page",children:[(0,t.jsx)("style",{children:m}),(0,t.jsx)("div",{className:"fab-anchor",children:(0,t.jsxs)(i,{blur:6,contrast:18,fill:"#fff",children:[u.map(o=>(0,t.jsx)(i.Item,{effect:"morph",x:e?o.x:0,y:e?o.y:0,transition:"bouncy",delay:e?o.delay:0,children:(0,t.jsx)("button",{type:"button",className:"round-btn action","aria-label":o.label,title:o.label,tabIndex:e?0:-1,onClick:()=>c(o.key),children:o.icon})},o.key)),(0,t.jsx)(i.Item,{effect:"morph",x:0,y:0,transition:"bouncy",children:(0,t.jsx)("button",{type:"button","data-testid":"go",className:`round-btn main ${e?"open":""}`,"aria-label":e?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE","aria-expanded":e,onClick:()=>r(o=>!o),children:"+"})})]})})]})}(0,b.createRoot)(document.getElementById("root")).render(f.default.createElement(a));
