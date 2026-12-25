import{a as h}from"./c-SMUPS6KU.js";import{b as A}from"./c-57MNAJFG.js";import{a as g,b as m}from"./c-K5K75P3W.js";import{b as c}from"./c-427Z5ASM.js";var b=c(g(),1),v=c(A(),1);var o=c(g(),1);var t=c(m(),1),p="./photo.jpg",C=4e3,M=3e3,P=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px 0;
  background: #f1f2f4;
  color: #17191c;
  color-scheme: light;
  font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
}

.card {
  width: 320px;
  overflow: hidden;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 0 0 1px rgb(23 25 28 / 0.07), 0 12px 32px -12px rgb(23 25 28 / 0.18);
}

.stage {
  position: relative;
  width: 320px;
  height: 320px;
  overflow: hidden;
  background: #e8eaed;
}

.fx-surface { width: 320px; height: 320px; }

.message {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  margin: 0;
  padding: 32px;
  text-align: center;
  font-size: 14px;
  line-height: 1.6;
  color: #565c64;
}

.photo {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  visibility: hidden;
  transition: opacity 240ms ease-out, visibility 0s 240ms;
}
.photo.is-visible {
  opacity: 1;
  visibility: visible;
  transition: opacity 240ms ease-out;
}

.actions { padding: 16px; }

.go {
  width: 100%;
  height: 44px;
  border: 0;
  border-radius: 10px;
  background: #17191c;
  color: #fff;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color 150ms ease-out, color 150ms ease-out, transform 150ms ease-out;
}
.go:active:not([aria-disabled="true"]) { transform: scale(0.98); }
.go:focus-visible { outline: 2px solid #17191c; outline-offset: 3px; }
.go[aria-disabled="true"] { background: #e8eaed; color: #565c64; cursor: default; }

@media (hover: hover) {
  .go:hover:not([aria-disabled="true"]) { background: #34383e; }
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
  .photo, .photo.is-visible, .go { transition: none; }
  .go:active:not([aria-disabled="true"]) { transform: none; }
}
`,u=class extends o.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?null:this.props.children}};function S(e){return new Promise((r,s)=>{let n=new Image;n.onload=r,n.onerror=s,n.src=e})}var I=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;function f(){let[e,r]=(0,o.useState)("idle"),[s,n]=(0,o.useState)(0),[x,y]=(0,o.useState)(!0),l=(0,o.useRef)(null),a=e==="generating"||e==="revealing";(0,o.useEffect)(()=>{if(e!=="generating")return;let i=!1,d,R=new Promise(T=>{d=setTimeout(T,C)});return Promise.all([S(p),R]).then(()=>{i||r(l.current?"revealing":"done")},()=>{i||r("error")}),()=>{i=!0,clearTimeout(d)}},[e,s]),(0,o.useEffect)(()=>{if(e!=="revealing")return;l.current?.triggerReveal({hold:"manual"});let i=setTimeout(()=>r("done"),M);return()=>clearTimeout(i)},[e]);let w=()=>{a||(y(!I()),n(i=>i+1),r("generating"))},N=({phase:i})=>{i==="visible"&&r(d=>d==="revealing"?"done":d)},k=a?"\u7522\u751F\u4E2D\u2026":e==="done"?"\u91CD\u65B0\u7522\u751F":e==="error"?"\u518D\u8A66\u4E00\u6B21":"\u7522\u751F",E=a?"\u5716\u7247\u7522\u751F\u4E2D":e==="done"?"\u5716\u7247\u5DF2\u7522\u751F":"";return(0,t.jsxs)("main",{className:"page",children:[(0,t.jsx)("style",{children:P}),(0,t.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,t.jsxs)("div",{className:"stage","aria-busy":a,children:[e==="idle"&&(0,t.jsx)("p",{className:"message",children:"\u5716\u7247\u6703\u986F\u793A\u5728\u9019\u88E1"}),e==="error"&&(0,t.jsx)("p",{className:"message",role:"alert",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002"}),x&&(a||e==="done")&&(0,t.jsx)(u,{children:(0,t.jsx)(h,{ref:l,preset:"pixels-organic",theme:"light",images:p,borderRadius:0,paused:e==="done",onCycle:N,"aria-hidden":"true",children:(0,t.jsx)("div",{className:"fx-surface"})})},s),s>0&&e!=="error"&&(0,t.jsx)("img",{className:`photo${e==="done"?" is-visible":""}`,src:p,alt:"\u7522\u751F\u7684\u5716\u7247",width:320,height:320},`photo-${s}`)]}),(0,t.jsx)("div",{className:"actions",children:(0,t.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":a,onClick:w,children:k})}),(0,t.jsx)("span",{className:"sr-only",role:"status",children:E})]})]})}(0,v.createRoot)(document.getElementById("root")).render(b.default.createElement(f));
