import{a as b}from"./c-SMUPS6KU.js";import{b as N}from"./c-57MNAJFG.js";import{a as f,b as h}from"./c-K5K75P3W.js";import{b as s}from"./c-427Z5ASM.js";var v=s(f(),1),y=s(N(),1);var n=s(f(),1);var e=s(h(),1),x="./photo.jpg",R=[x],A=4e3,I=`
:root { color-scheme: light; }

body { margin: 0; }

.gen-page {
  min-height: 100vh;
  min-height: 100dvh;
  box-sizing: border-box;
  display: grid;
  place-items: center;
  padding: 24px 0;
  background: #f1f1ef;
  color: #1c1c1a;
  font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
}

.gen-card {
  display: grid;
  gap: 12px;
  padding: 12px;
  border-radius: 28px;
  background: #fff;
  box-shadow: 0 0 0 1px rgb(0 0 0 / 0.05), 0 12px 32px -12px rgb(0 0 0 / 0.14);
}

.gen-slot {
  position: relative;
  width: 320px;
  height: 320px;
  overflow: hidden;
  border-radius: 16px;
  background: #f1f1ef;
}

.gen-surface {
  width: 320px;
  height: 320px;
  border-radius: 16px;
}

.gen-empty {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 12px;
  background: #f1f1ef;
  color: #63635e;
  font-size: 14px;
  line-height: 1.5;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 240ms ease-out, visibility 0s 240ms;
}

.gen-empty[data-visible="true"] {
  opacity: 1;
  visibility: visible;
  transition: opacity 240ms ease-out;
}

.gen-empty p { margin: 0; }

.gen-button {
  width: 320px;
  height: 48px;
  border: 0;
  border-radius: 16px;
  background: #1c1c1a;
  color: #fff;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 160ms ease-out, color 160ms ease-out, transform 160ms ease-out;
}

@media (hover: hover) {
  .gen-button:not([aria-disabled="true"]):hover { background: #363633; }
}

.gen-button:not([aria-disabled="true"]):active { transform: scale(0.98); }

.gen-button:focus-visible {
  outline: 2px solid #1c1c1a;
  outline-offset: 3px;
}

.gen-button[aria-disabled="true"] {
  background: #e7e7e3;
  color: #5c5c57;
  cursor: default;
}

.gen-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (max-width: 359px) {
  .gen-card { padding: 0 0 12px; border-radius: 16px; }
}

@media (prefers-reduced-motion: reduce) {
  .gen-empty, .gen-empty[data-visible="true"], .gen-button { transition: none; }
  .gen-button:not([aria-disabled="true"]):active { transform: none; }
}
`,L={idle:"\u7522\u751F",generating:"\u7522\u751F\u4E2D\u2026",done:"\u91CD\u65B0\u7522\u751F",error:"\u518D\u8A66\u4E00\u6B21"},M={idle:"",generating:"\u6B63\u5728\u7522\u751F\u5716\u7247",done:"\u5716\u7247\u5DF2\u7522\u751F",error:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21"};function S(){let[t,i]=(0,n.useState)(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);return(0,n.useEffect)(()=>{let o=window.matchMedia("(prefers-reduced-motion: reduce)"),r=()=>i(o.matches);return o.addEventListener("change",r),()=>o.removeEventListener("change",r)},[]),t}function C(t){return new Promise((i,o)=>{let r=new Image;r.onload=i,r.onerror=()=>o(new Error(`Failed to load ${t}`)),r.src=t})}function u(){let[t,i]=(0,n.useState)("idle"),[o,r]=(0,n.useState)(0),c=(0,n.useRef)(null),p=S(),a=t==="generating",l=a||t==="done",w=!l;(0,n.useEffect)(()=>{if(t==="done"){c.current?.triggerReveal({hold:"manual"});return}if(t!=="generating")return;c.current?.triggerHide();let d=!1,m,E=new Promise(g=>{m=setTimeout(g,A)}),T=C(x).then(()=>!0,()=>!1);return Promise.all([E,T]).then(([,g])=>{d||i(g?"done":"error")}),()=>{d=!0,clearTimeout(m)}},[t]);function k(){a||(r(d=>d+1),i("generating"))}return(0,e.jsxs)("main",{className:"gen-page",children:[(0,e.jsx)("style",{children:I}),(0,e.jsxs)("section",{className:"gen-card","aria-label":"AI \u7522\u5716",children:[(0,e.jsxs)("div",{className:"gen-slot","aria-busy":a,children:[l&&(0,e.jsx)(b,{ref:c,preset:"pixels-organic",images:R,paused:p&&a,role:"img","aria-label":a?"\u6B63\u5728\u7522\u751F\u5716\u7247":"AI \u7522\u751F\u7684\u5716\u7247",children:(0,e.jsx)("div",{className:"gen-surface"})},p?`run-${o}`:"fx"),(0,e.jsxs)("div",{className:"gen-empty","data-visible":w,children:[(0,e.jsxs)("svg",{width:"32",height:"32",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,e.jsx)("rect",{x:"3",y:"3",width:"18",height:"18",rx:"4"}),(0,e.jsx)("circle",{cx:"8.5",cy:"8.5",r:"1.5"}),(0,e.jsx)("path",{d:"m21 15-3.6-3.6a2 2 0 0 0-2.8 0L5.5 20.5"})]}),(0,e.jsx)("p",{children:t==="error"?"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21":"\u5716\u7247\u6703\u986F\u793A\u5728\u9019\u88E1"})]})]}),(0,e.jsx)("button",{type:"button",className:"gen-button","data-testid":"go","aria-disabled":a,onClick:k,children:L[t]}),(0,e.jsx)("span",{className:"gen-sr",role:"status",children:M[t]})]})]})}(0,y.createRoot)(document.getElementById("root")).render(v.default.createElement(u));
