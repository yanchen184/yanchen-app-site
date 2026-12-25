import{a as x}from"./c-SMUPS6KU.js";import{b as A}from"./c-57MNAJFG.js";import{a as m,b}from"./c-K5K75P3W.js";import{b as s}from"./c-427Z5ASM.js";var v=s(m(),1),y=s(A(),1);var i=s(m(),1);var e=s(b(),1),f="./photo.jpg",I=[f],M=4e3,S=4500,z=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 16px;
  background: #e9ebee;
  color: #17191c;
  color-scheme: light;
  font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", sans-serif;
}

.card {
  width: 344px;
  max-width: 100%;
  padding: 12px;
  border-radius: 28px;
  background: #fff;
  box-shadow: 0 1px 2px rgb(23 25 28 / .06), 0 16px 40px -16px rgb(23 25 28 / .18);
}

.stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 16px;
  background: #f3f4f6;
}

.stage .fx {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
.stage .fx > .image-gen-child { width: 100%; height: 100%; }
.fx-size { width: 100%; height: 100%; border-radius: 16px; }

.placeholder {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 10px;
  padding: 24px;
  color: #636a74;
  font-size: 14px;
  line-height: 1.6;
  text-align: center;
}
.placeholder svg { display: block; color: #9198a3; }

.fallback {
  position: absolute;
  inset: 0;
  background: #dde0e5;
  animation: pulse 1.6s ease-in-out infinite alternate;
}
@keyframes pulse { to { background: #eceef1; } }

.photo {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation: appear .3s ease-out;
}
@keyframes appear { from { opacity: 0; } }

.go {
  display: block;
  width: 100%;
  min-height: 48px;
  margin-top: 12px;
  border: 0;
  border-radius: 16px;
  background: #17191c;
  color: #fff;
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color .15s, color .15s, transform .15s;
}
.go:active:not([aria-disabled="true"]) { transform: scale(.98); }
.go:focus-visible { outline: 3px solid #3d7bfd; outline-offset: 2px; }
.go[aria-disabled="true"] { background: #eceef1; color: #5a616b; cursor: default; }
@media (hover: hover) {
  .go:hover:not([aria-disabled="true"]) { background: #33373d; }
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .fallback, .photo { animation: none; }
  .go { transition: none; }
}
`,u=class extends i.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?(0,e.jsx)("div",{className:"fallback"}):this.props.children}};function C(t){return new Promise((r,d)=>{let a=new Image;a.onload=r,a.onerror=()=>d(new Error(`\u7121\u6CD5\u8F09\u5165 ${t}`)),a.src=t})}var P={idle:"",generating:"\u5716\u7247\u7522\u751F\u4E2D",revealing:"\u5716\u7247\u7522\u751F\u4E2D",done:"\u5716\u7247\u5DF2\u7522\u751F",error:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21"};function h(){let[t,r]=(0,i.useState)("idle"),[d,a]=(0,i.useState)(0),[w,k]=(0,i.useState)(!1),p=(0,i.useRef)(null),n=t==="generating"||t==="revealing",E=n||t==="done";(0,i.useEffect)(()=>{if(t!=="generating")return;let o=!1,g,c=new Promise(R=>{g=setTimeout(R,M)});return Promise.all([c,C(f)]).then(()=>{o||r(p.current?"revealing":"done")},()=>{o||r("error")}),()=>{o=!0,clearTimeout(g)}},[t,d]),(0,i.useEffect)(()=>{if(t!=="revealing")return;p.current?.triggerReveal({hold:"manual"});let o=setTimeout(()=>r("done"),S);return()=>clearTimeout(o)},[t]);let N=()=>{n||(k(window.matchMedia("(prefers-reduced-motion: reduce)").matches),a(o=>o+1),r("generating"))},T=o=>{(typeof o=="string"?o:o?.phase)==="visible"&&r(c=>c==="revealing"?"done":c)},l="\u7522\u751F";return n?l="\u7522\u751F\u4E2D\u2026":t==="done"?l="\u91CD\u65B0\u7522\u751F":t==="error"&&(l="\u518D\u8A66\u4E00\u6B21"),(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:z}),(0,e.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,e.jsxs)("div",{className:"stage","aria-busy":n,children:[t==="idle"&&(0,e.jsx)("div",{className:"placeholder",children:(0,e.jsxs)("svg",{width:"36",height:"36",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,e.jsx)("rect",{x:"3",y:"3",width:"18",height:"18",rx:"4"}),(0,e.jsx)("circle",{cx:"9",cy:"9",r:"1.75"}),(0,e.jsx)("path",{d:"m4 18 5-5 3.5 3.5L16 13l5 5"})]})}),t==="error"&&(0,e.jsx)("div",{className:"placeholder",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002"}),E&&(w?(0,e.jsx)("div",{className:"fallback"}):(0,e.jsx)(u,{children:(0,e.jsx)(x,{ref:p,className:"fx",preset:"pixels-organic",theme:"light",images:I,borderRadius:16,paused:t==="done",onCycle:T,children:(0,e.jsx)("div",{className:"fx-size"})})},d)),t==="done"&&(0,e.jsx)("img",{className:"photo",src:f,alt:"AI \u7522\u751F\u7684\u5716\u7247"})]}),(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":n,onClick:N,children:l}),(0,e.jsx)("span",{className:"sr-only",role:"status",children:P[t]})]})]})}(0,y.createRoot)(document.getElementById("root")).render(v.default.createElement(h));
