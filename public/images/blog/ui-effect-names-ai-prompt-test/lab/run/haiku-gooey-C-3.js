import{b as M}from"./c-57MNAJFG.js";import{a as y,b as x}from"./c-K5K75P3W.js";import{b as l}from"./c-427Z5ASM.js";var E=l(y(),1),$=l(M(),1);var i=l(y(),1),e=l(x(),1),m=300,v=m/2,k=60,w=52,g=100,N=g*Math.SQRT1_2,f="cubic-bezier(0.34, 1.56, 0.64, 1)",u=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",x:0,y:-g,delay:0,icon:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("path",{d:"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"}),(0,e.jsx)("path",{d:"M14 3v5h5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",x:-N,y:-N,delay:50,icon:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("rect",{x:"3",y:"4",width:"18",height:"16",rx:"2"}),(0,e.jsx)("circle",{cx:"9",cy:"10",r:"2"}),(0,e.jsx)("path",{d:"m21 16-5-5-8 9"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",x:-g,y:0,delay:100,icon:(0,e.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"})}],d=(o,a,p,c,s)=>({left:v-o/2,top:v-o/2,width:o,height:o,transform:s?`translate(${a}px, ${p}px)`:"translate(0px, 0px)",transitionDelay:s?`${c}ms`:"0ms"}),A=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    margin: 0;
    background: #0f172a;
    color: #e2e8f0;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 24px;
  }
  .hint { opacity: 0.7; font-size: 15px; margin: 0; }
  .status { font-size: 14px; color: #a5b4fc; min-height: 20px; margin: 0; }

  .stage {
    position: fixed;
    right: 24px;
    bottom: 24px;
    width: ${m}px;
    height: ${m}px;
    pointer-events: none;
  }
  .goo {
    position: absolute;
    inset: 0;
  }
  .blob {
    position: absolute;
    border-radius: 50%;
    background: #6366f1;
    transition: transform 0.5s ${f};
  }
  .icons {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .fab-btn {
    position: absolute;
    border: 0;
    padding: 0;
    margin: 0;
    background: transparent;
    color: #fff;
    border-radius: 50%;
    display: grid;
    place-items: center;
    cursor: pointer;
    pointer-events: auto;
    transition: transform 0.5s ${f}, opacity 0.25s ease;
    -webkit-tap-highlight-color: transparent;
  }
  .fab-btn:focus-visible {
    outline: 3px solid #c7d2fe;
    outline-offset: 3px;
  }
  .ico {
    display: grid;
    place-items: center;
    transition: transform 0.5s ${f};
  }
  .ico svg {
    width: 22px;
    height: 22px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  @media (prefers-reduced-motion: reduce) {
    .blob, .fab-btn, .ico { transition-duration: 0.01ms !important; transition-delay: 0ms !important; }
  }
`;function b(){let[o,a]=(0,i.useState)(!1),[p,c]=(0,i.useState)(""),s=(0,i.useRef)(null),h=(0,i.useRef)(null);(0,i.useEffect)(()=>{if(!o)return;let t=r=>{s.current&&!s.current.contains(r.target)&&a(!1)},n=r=>{r.key==="Escape"&&a(!1)};return document.addEventListener("pointerdown",t),document.addEventListener("keydown",n),()=>{document.removeEventListener("pointerdown",t),document.removeEventListener("keydown",n)}},[o]);let S=t=>{if(a(!1),t==="image"){h.current?.click();return}let n=u.find(r=>r.id===t);c(`\u5DF2\u9078\u64C7\uFF1A${n.label}`)};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:A}),(0,e.jsx)("svg",{width:"0",height:"0",style:{position:"absolute"},"aria-hidden":"true",children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"goo",x:"-50%",y:"-50%",width:"200%",height:"200%",children:[(0,e.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"10",result:"blur"}),(0,e.jsx)("feColorMatrix",{in:"blur",mode:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10",result:"goo"}),(0,e.jsx)("feComposite",{in:"SourceGraphic",in2:"goo",operator:"atop"})]})})}),(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("p",{className:"hint",children:"\u9EDE\u53F3\u4E0B\u89D2\u7684\u300C\uFF0B\u300D\u5C55\u958B\u9078\u55AE"}),(0,e.jsx)("p",{className:"status","data-testid":"status",children:p}),(0,e.jsx)("input",{ref:h,type:"file",accept:"image/*",hidden:!0,onChange:t=>{let n=t.target.files?.[0];n&&c(`\u5DF2\u52A0\u5165\u5716\u7247\uFF1A${n.name}`),t.target.value=""}}),(0,e.jsxs)("div",{className:"stage",ref:s,children:[(0,e.jsxs)("div",{className:"goo",style:{filter:"url(#goo)"},children:[u.map(t=>(0,e.jsx)("span",{className:"blob",style:d(w,t.x,t.y,t.delay,o)},t.id)),(0,e.jsx)("span",{className:"blob",style:d(k,0,0,0,o)})]}),(0,e.jsxs)("div",{className:"icons",children:[u.map(t=>(0,e.jsx)("button",{type:"button",className:"fab-btn","aria-label":t.label,title:t.label,"data-testid":`action-${t.id}`,tabIndex:o?0:-1,onClick:()=>S(t.id),style:{...d(w,t.x,t.y,t.delay,o),opacity:o?1:0,pointerEvents:o?"auto":"none"},children:(0,e.jsx)("span",{className:"ico",children:(0,e.jsx)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:t.icon})})},t.id)),(0,e.jsx)("button",{type:"button",className:"fab-btn","data-testid":"go","aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE","aria-expanded":o,onClick:()=>a(t=>!t),style:d(k,0,0,0,o),children:(0,e.jsx)("span",{className:"ico",style:{transform:o?"rotate(45deg)":"rotate(0deg)"},children:(0,e.jsx)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"})})})})]})]})]})]})}(0,$.createRoot)(document.getElementById("root")).render(E.default.createElement(b));
