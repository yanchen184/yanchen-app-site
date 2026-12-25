import{b as k}from"./c-57MNAJFG.js";import{a as d,b as m}from"./c-K5K75P3W.js";import{b as l}from"./c-427Z5ASM.js";var h=l(d(),1),v=l(k(),1);var o=l(d(),1),e=l(m(),1),b=116,u=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",angle:180,Icon:M},{key:"image",label:"\u52A0\u5165\u5716\u7247",angle:135,Icon:z},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",angle:90,Icon:I}];function g(a){let i=a*Math.PI/180;return{x:Math.round(Math.cos(i)*b),y:Math.round(-Math.sin(i)*b)}}function p(){let[a,i]=(0,o.useState)(!1),[s,f]=(0,o.useState)("");(0,o.useEffect)(()=>{if(!a)return;let t=n=>{n.key==="Escape"&&i(!1)};return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)},[a]),(0,o.useEffect)(()=>{if(!s)return;let t=setTimeout(()=>f(""),1600);return()=>clearTimeout(t)},[s]);let x=t=>{i(!1),f(`\u5DF2\u9078\u64C7\uFF1A${t}`)};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:N}),(0,e.jsx)("svg",{width:"0",height:"0",className:"goo-defs","aria-hidden":"true",children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"fab-goo",x:"-50%",y:"-50%",width:"200%",height:"200%",children:[(0,e.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"9",result:"blur"}),(0,e.jsx)("feColorMatrix",{in:"blur",mode:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9",result:"goo"}),(0,e.jsx)("feComposite",{in:"SourceGraphic",in2:"goo",operator:"atop"})]})})}),(0,e.jsxs)("main",{className:"page",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("h1",{children:"\u6D6E\u52D5\u9078\u55AE"}),(0,e.jsx)("p",{children:"\u9EDE\u53F3\u4E0B\u89D2\u7684 \uFF0B \u5C55\u958B\uFF0F\u6536\u5408"})]}),(0,e.jsxs)("div",{className:`fab ${a?"is-open":""}`,children:[(0,e.jsxs)("div",{className:"fab-layer fab-goo",children:[(0,e.jsx)("div",{className:"blob main"}),u.map((t,n)=>{let r=g(t.angle);return(0,e.jsxs)(o.Fragment,{children:[(0,e.jsx)("div",{className:"blob bridge",style:{"--i":n,"--x":`${r.x/2}px`,"--y":`${r.y/2}px`}}),(0,e.jsx)("div",{className:"blob item",style:{"--i":n,"--x":`${r.x}px`,"--y":`${r.y}px`}})]},t.key)})]}),(0,e.jsxs)("div",{className:"fab-layer fab-ui",children:[u.map((t,n)=>{let r=g(t.angle),{Icon:y}=t;return(0,e.jsx)("button",{type:"button",className:"fab-item",style:{"--i":n,"--x":`${r.x}px`,"--y":`${r.y}px`},onClick:()=>x(t.label),"aria-label":t.label,title:t.label,tabIndex:a?0:-1,children:(0,e.jsx)(y,{})},t.key)}),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"fab-main","aria-label":a?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE","aria-expanded":a,onClick:()=>i(t=>!t),children:(0,e.jsx)(w,{})})]})]}),s&&(0,e.jsx)("div",{className:"toast",role:"status",children:s},s)]})]})}var c={width:22,height:22,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":!0};function w(){return(0,e.jsx)("svg",{...c,width:26,height:26,children:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"})})}function M(){return(0,e.jsxs)("svg",{...c,children:[(0,e.jsx)("path",{d:"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"}),(0,e.jsx)("path",{d:"M14 3v5h5"}),(0,e.jsx)("path",{d:"M12 11v6M9 14h6"})]})}function z(){return(0,e.jsxs)("svg",{...c,children:[(0,e.jsx)("rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}),(0,e.jsx)("circle",{cx:"9",cy:"9",r:"2"}),(0,e.jsx)("path",{d:"m21 15-5-5L5 21"})]})}function I(){return(0,e.jsxs)("svg",{...c,children:[(0,e.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}),(0,e.jsx)("path",{d:"M12 11v5M9.5 13.5h5"})]})}var N=`
html, body, #root { margin: 0; height: 100%; }
body { font-family: system-ui, "Microsoft JhengHei", sans-serif; background: #f3f4fb; }

.goo-defs { position: absolute; width: 0; height: 0; }

.page {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 24px;
  display: grid;
  place-items: center;
  text-align: center;
  color: #4b5563;
}
.page h1 { margin: 0 0 8px; font-size: 22px; color: #1f2937; }
.page p { margin: 0; font-size: 14px; }

/* \u56FA\u5B9A\u5728\u53F3\u4E0B\u89D2\u7684\u5BB9\u5668\uFF1A\u4E2D\u5FC3\u9EDE\u5373\u70BA\u6309\u9215\u4E2D\u5FC3 */
.fab {
  position: fixed;
  right: 24px;
  bottom: 24px;
  width: 64px;
  height: 64px;
  z-index: 1000;
}

/* \u5169\u5C64\u90FD\u662F 320x320\uFF0C\u4EE5\u6309\u9215\u4E2D\u5FC3\u5C0D\u9F4A\uFF0C\u8B93\u5C55\u958B\u7684\u5713\u6709\u7A7A\u9593 */
.fab-layer {
  position: absolute;
  left: -128px;
  top: -128px;
  width: 320px;
  height: 320px;
}
.fab-goo {
  filter: url(#fab-goo);
  pointer-events: none;
}
.fab-ui {
  pointer-events: none;
}

/* \u5713\u5F62\uFF08\u6C34\u6EF4\uFF09\u57FA\u790E\u6A23\u5F0F */
.blob {
  --s: 52px;
  --x: 0px;
  --y: 0px;
  position: absolute;
  left: 50%;
  top: 50%;
  width: var(--s);
  height: var(--s);
  margin: calc(var(--s) / -2) 0 0 calc(var(--s) / -2);
  border-radius: 50%;
  background: #6d5efc;
  transform: translate(0, 0) scale(0);
  /* \u6536\u5408\uFF1A\u5C0F\u5713\u5148\u7E2E\u56DE\uFF0C\u6642\u9593\u932F\u958B */
  transition: transform 260ms cubic-bezier(0.5, 0, 0.75, 0) calc(var(--i, 0) * 30ms);
}
.blob.main {
  --s: 64px;
  transform: none;
  transition: none;
}
.blob.bridge {
  --s: 40px;
  /* \u6A4B\u63A5\u6C34\u6EF4\uFF1A\u6536\u5408\u6642\u6BD4\u52D5\u4F5C\u5713\u6162\uFF0C\u5F62\u6210\u62C9\u7D72 */
  transition: transform 220ms cubic-bezier(0.5, 0, 0.75, 0);
}

/* \u5C55\u958B\uFF1A\u52D5\u4F5C\u5713\u7528\u56DE\u5F48\u66F2\u7DDA\u5411\u5916\u7529\u51FA\uFF1B\u6A4B\u63A5\u6C34\u6EF4\u5148\u8D70\uFF0C\u62C9\u51FA\u9ECF\u8457\u7684\u9838\u90E8 */
.fab.is-open .blob.item {
  transform: translate(var(--x), var(--y)) scale(1);
  transition: transform 520ms cubic-bezier(0.34, 1.5, 0.64, 1) calc(var(--i) * 70ms);
}
.fab.is-open .blob.bridge {
  transform: translate(var(--x), var(--y)) scale(1);
  transition: transform 300ms cubic-bezier(0.2, 0.8, 0.3, 1) calc(var(--i) * 70ms);
}

/* \u4E92\u52D5\u6309\u9215\uFF1A\u8207\u8996\u89BA\u5713\u540C\u6B65\u79FB\u52D5 */
.fab-item {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 52px;
  height: 52px;
  margin: -26px 0 0 -26px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #fff;
  display: grid;
  place-items: center;
  cursor: pointer;
  pointer-events: none;
  opacity: 0;
  transform: translate(0, 0) scale(0);
  transition: opacity 120ms ease, transform 260ms cubic-bezier(0.5, 0, 0.75, 0) calc(var(--i) * 30ms);
}
.fab.is-open .fab-item {
  opacity: 1;
  pointer-events: auto;
  transform: translate(var(--x), var(--y)) scale(1);
  transition: opacity 200ms ease calc(var(--i) * 70ms),
    transform 520ms cubic-bezier(0.34, 1.5, 0.64, 1) calc(var(--i) * 70ms);
}
.fab-item svg { transition: transform 200ms ease; }
.fab-item:hover svg { transform: scale(1.12); }

/* \u4E3B\u6309\u9215 */
.fab-main {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 64px;
  height: 64px;
  margin: -32px 0 0 -32px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #fff;
  display: grid;
  place-items: center;
  cursor: pointer;
  pointer-events: auto;
}
.fab-main svg { transition: transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1); }
.fab.is-open .fab-main svg { transform: rotate(135deg); }

.fab-item:focus-visible,
.fab-main:focus-visible {
  outline: 3px solid #c4b5fd;
  outline-offset: 3px;
}

.toast {
  position: fixed;
  left: 50%;
  bottom: 32px;
  transform: translateX(-50%);
  background: #1f2937;
  color: #fff;
  padding: 10px 18px;
  border-radius: 999px;
  font-size: 14px;
  pointer-events: none;
  animation: toast 1.6s ease forwards;
}
@keyframes toast {
  0% { opacity: 0; transform: translate(-50%, 8px); }
  10%, 85% { opacity: 1; transform: translate(-50%, 0); }
  100% { opacity: 0; transform: translate(-50%, 0); }
}

@media (prefers-reduced-motion: reduce) {
  .blob, .fab-item, .fab-main svg, .fab-item svg {
    transition-duration: 1ms !important;
    transition-delay: 0ms !important;
  }
}
`;(0,v.createRoot)(document.getElementById("root")).render(h.default.createElement(p));
