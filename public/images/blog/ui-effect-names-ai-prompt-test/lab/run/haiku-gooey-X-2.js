import{a as n}from"./c-UT543AQW.js";import{b as g}from"./c-57MNAJFG.js";import{a as d,b}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var c=i(d(),1),f=i(g(),1);var a=i(d(),1);var t=i(b(),1),m=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",icon:"\u{1F4C4}",x:0,y:-90},{key:"image",label:"\u52A0\u5165\u5716\u7247",icon:"\u{1F5BC}\uFE0F",x:-64,y:-64},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:"\u{1F4C1}",x:-90,y:0}],x=`
  * { box-sizing: border-box; }

  body, html, #root { margin: 0; height: 100%; }

  .page {
    min-height: 100vh;
    background: linear-gradient(135deg, #1e1b4b, #0f172a);
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    color: #e2e8f0;
    padding: 40px;
  }

  .page h1 { margin: 0 0 8px; font-size: 24px; }
  .page p { margin: 0; opacity: 0.7; }

  .fab {
    position: fixed;
    right: 32px;
    bottom: 32px;
    width: 56px;
    height: 56px;
  }

  /* \u6240\u6709\u5713\u5F62\u6309\u9215\uFF1A\u5E95\u8272\u900F\u660E\uFF0C\u984F\u8272\u7531 Liquid \u7684 fill \u63D0\u4F9B */
  .round-btn {
    position: absolute;
    left: 0;
    top: 0;
    width: 56px;
    height: 56px;
    border: 0;
    border-radius: 50%;
    padding: 0;
    background: transparent;
    color: #1e1b4b;
    font-size: 22px;
    line-height: 56px;
    text-align: center;
    cursor: pointer;
    outline: none;
    -webkit-tap-highlight-color: transparent;
  }

  .round-btn.action { font-size: 20px; }

  .round-btn.main {
    font-size: 32px;
    font-weight: 300;
    transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .round-btn:focus-visible {
    box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.6);
  }

  .status {
    margin-top: 24px;
    font-size: 15px;
  }
`;function r(){let[o,s]=(0,a.useState)(!1),[l,u]=(0,a.useState)("");return(0,t.jsxs)("div",{className:"page",children:[(0,t.jsx)("style",{children:x}),(0,t.jsx)("h1",{children:"\u6D6E\u52D5\u64CD\u4F5C\u9078\u55AE"}),(0,t.jsx)("p",{children:"\u9EDE\u64CA\u53F3\u4E0B\u89D2\u7684\u300C\uFF0B\u300D\u5C55\u958B\u9078\u55AE\uFF0C\u518D\u6309\u4E00\u6B21\u6536\u5408\u3002"}),l&&(0,t.jsxs)("div",{className:"status",children:["\u6700\u8FD1\u64CD\u4F5C\uFF1A",l]}),(0,t.jsx)("div",{className:"fab",children:(0,t.jsxs)(n,{blur:6,contrast:18,fill:"#fff",children:[m.map((e,p)=>(0,t.jsx)(n.Item,{effect:"morph",transition:"bouncy",delay:o?p*60:(m.length-1-p)*60,x:o?e.x:0,y:o?e.y:0,children:(0,t.jsx)("button",{className:"round-btn action","aria-label":e.label,title:e.label,tabIndex:o?0:-1,onClick:()=>{u(e.label),s(!1)},children:e.icon})},e.key)),(0,t.jsx)(n.Item,{effect:"morph",transition:"bouncy",x:0,y:0,children:(0,t.jsx)("button",{"data-testid":"go",className:"round-btn main","aria-expanded":o,"aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE",onClick:()=>s(e=>!e),style:{transform:o?"rotate(45deg)":"none"},children:"\uFF0B"})})]})})]})}(0,f.createRoot)(document.getElementById("root")).render(c.default.createElement(r));
