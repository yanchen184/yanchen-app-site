import{a as r}from"./c-UT543AQW.js";import{b as g}from"./c-57MNAJFG.js";import{a as l,b as p}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var u=i(l(),1),b=i(g(),1);var n=i(l(),1);var e=i(p(),1),x=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",x:-54,y:-34,icon:(0,e.jsxs)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:[(0,e.jsx)("path",{d:"M6 3h8l4 4v14H6z"}),(0,e.jsx)("path",{d:"M14 3v4h4"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",x:0,y:-64,icon:(0,e.jsxs)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:[(0,e.jsx)("rect",{x:"3",y:"4",width:"18",height:"16",rx:"2"}),(0,e.jsx)("circle",{cx:"9",cy:"10",r:"2"}),(0,e.jsx)("path",{d:"M21 16l-5-5-8 9"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",x:54,y:-34,icon:(0,e.jsx)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M3 6h6l2 2h10v11H3z"})})}],y=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    background: #f4f4f5;
    color: #202020;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    padding: 40px;
  }
  .page h1 { font-size: 22px; margin: 0 0 8px; }
  .hint { color: #666; margin: 0; }

  .fab {
    position: fixed;
    right: 24px;
    bottom: 24px;
  }
  .round-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: transparent;
    border: 0;
    padding: 0;
    color: #fff;
    display: grid;
    place-items: center;
    cursor: pointer;
  }
  .round-btn:focus-visible {
    outline: 2px solid #3b82f6;
    outline-offset: 3px;
  }
  .round-btn svg {
    width: 20px;
    height: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .round-btn.plus.open svg {
    transform: rotate(45deg);
  }

  @media (prefers-reduced-motion: reduce) {
    .round-btn svg { transition: none; }
  }
`,c={position:"absolute",left:80,top:80};function v(){return(0,e.jsx)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"})})}function d(){let[o,s]=(0,n.useState)(!1),[f,m]=(0,n.useState)("");(0,n.useEffect)(()=>{if(!o)return;let t=a=>{a.key==="Escape"&&s(!1)};return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)},[o]);let h=t=>{m(`\u5DF2\u9078\u64C7\uFF1A${t}`),s(!1)};return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:y}),(0,e.jsx)("h1",{children:"\u6D6E\u52D5\u9078\u55AE"}),(0,e.jsx)("p",{className:"hint",children:f||"\u9EDE\u53F3\u4E0B\u89D2\u7684\u300C\uFF0B\u300D\u5C55\u958B\u9078\u55AE"}),(0,e.jsx)("div",{className:"fab",children:(0,e.jsxs)(r,{fill:"#202020",blur:6,contrast:18,shadow:"0 2px 6px rgba(0,0,0,.08)",style:{width:200,height:140},children:[x.map((t,a)=>(0,e.jsx)(r.Item,{style:c,x:o?t.x:0,y:o?t.y:0,transition:"bouncy",delay:a*40,children:(0,e.jsx)("button",{type:"button",className:"round-btn","aria-label":t.label,title:t.label,tabIndex:o?0:-1,onClick:()=>h(t.label),children:t.icon})},t.id)),(0,e.jsx)(r.Item,{style:c,children:(0,e.jsx)("button",{type:"button","data-testid":"go",className:`round-btn plus${o?" open":""}`,"aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE","aria-expanded":o,onClick:()=>s(t=>!t),children:(0,e.jsx)(v,{})})})]})})]})}(0,b.createRoot)(document.getElementById("root")).render(u.default.createElement(d));
