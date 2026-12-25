import{a as v}from"./c-SMUPS6KU.js";import{b as N}from"./c-57MNAJFG.js";import{a as b,b as x}from"./c-K5K75P3W.js";import{b as l}from"./c-427Z5ASM.js";var w=l(b(),1),y=l(N(),1);var n=l(b(),1);var t=l(x(),1),p="./photo.jpg",A=[p],S=4e3,C=3e3,I=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 0;
    background: #e6eae8;
    color: #18211d;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }

  .gen-card {
    width: 344px;
    max-width: 100vw;
    padding: 12px;
    border-radius: 28px;
    background: #fbfcfb;
    box-shadow: 0 1px 2px rgb(24 33 29 / 0.08), 0 16px 40px -16px rgb(24 33 29 / 0.22);
  }
  @media (max-width: 343px) {
    .gen-card { padding-inline: 0; }
  }

  .gen-frame {
    position: relative;
    width: 320px;
    height: 320px;
    max-width: 100%;
    margin: 0 auto;
    overflow: hidden;
    border-radius: 18px;
    background: #eef1ef;
  }

  .gen-layer { position: absolute; inset: 0; }

  .gen-note {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 24px;
    text-align: center;
    font-size: 14px;
    line-height: 1.6;
    color: #56635d;
  }
  .gen-note[data-error="true"] { color: #a12b1f; }

  .gen-photo {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    animation: gen-fade 300ms ease-out;
  }
  @keyframes gen-fade { from { opacity: 0; } }

  .gen-button {
    display: block;
    width: 100%;
    max-width: 320px;
    height: 48px;
    margin: 12px auto 0;
    border: 0;
    border-radius: 16px;
    background: #18211d;
    color: #fbfcfb;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color 150ms ease, color 150ms ease, transform 120ms ease-out;
  }
  @media (hover: hover) {
    .gen-button:not([aria-disabled="true"]):hover { background: #2d3a34; }
  }
  .gen-button:not([aria-disabled="true"]):active { transform: scale(0.98); }
  .gen-button:focus-visible { outline: 2px solid #18211d; outline-offset: 3px; }
  .gen-button[aria-disabled="true"] {
    background: #e0e5e2;
    color: #56635d;
    cursor: default;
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
    .gen-photo { animation: none; }
    .gen-button { transition: none; }
    .gen-button:not([aria-disabled="true"]):active { transform: none; }
  }
`,f=class extends n.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?null:this.props.children}};function M(e){return new Promise((r,s)=>{let a=new Image;a.onload=r,a.onerror=s,a.src=e})}function P(){let e="(prefers-reduced-motion: reduce)",[r,s]=(0,n.useState)(()=>window.matchMedia(e).matches);return(0,n.useEffect)(()=>{let a=window.matchMedia(e),d=()=>s(a.matches);return a.addEventListener("change",d),()=>a.removeEventListener("change",d)},[]),r}var L={idle:"",generating:"\u5716\u7247\u7522\u751F\u4E2D",revealing:"\u5716\u7247\u7522\u751F\u4E2D",done:"\u5716\u7247\u5DF2\u7522\u751F",error:""};function h(){let[e,r]=(0,n.useState)("idle"),[s,a]=(0,n.useState)(0),d=(0,n.useRef)(null),u=P(),c=e==="generating"||e==="revealing",E=c||e==="done";(0,n.useEffect)(()=>{if(e!=="generating")return;let o=!1,i,m=new Promise(R=>{i=setTimeout(R,S)});return Promise.all([m,M(p)]).then(()=>{o||r("revealing")},()=>{o||r("error")}),()=>{o=!0,clearTimeout(i)}},[e,s]),(0,n.useEffect)(()=>{if(e!=="revealing")return;let o=d.current,i=o&&!u;i&&o.triggerReveal({hold:"manual"});let m=setTimeout(()=>r("done"),i?C:0);return()=>clearTimeout(m)},[e,u]);function T(){c||(a(o=>o+1),r("generating"))}function k({phase:o}){o==="visible"&&r(i=>i==="revealing"?"done":i)}let g="\u7522\u751F";return c?g="\u7522\u751F\u4E2D\u2026":e==="done"&&(g="\u91CD\u65B0\u7522\u751F"),(0,t.jsxs)("main",{className:"page",children:[(0,t.jsx)("style",{children:I}),(0,t.jsxs)("section",{className:"gen-card","aria-label":"AI \u7522\u5716",children:[(0,t.jsxs)("div",{className:"gen-frame","aria-busy":c,children:[e==="idle"&&(0,t.jsx)("p",{className:"gen-note",children:"\u5716\u7247\u6703\u986F\u793A\u5728\u9019\u88E1"}),e==="error"&&(0,t.jsx)("p",{className:"gen-note","data-error":"true",role:"alert",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u6309\u4E00\u6B21\u300C\u7522\u751F\u300D\u3002"}),E&&(0,t.jsx)("div",{className:"gen-layer","aria-hidden":"true",children:(0,t.jsx)(f,{children:(0,t.jsx)(v,{ref:d,preset:"pixels-organic",theme:"light",images:A,paused:u||e==="done",onCycle:k,children:(0,t.jsx)("div",{style:{width:320,height:320,borderRadius:18}})})},s)}),e==="done"&&(0,t.jsx)("img",{className:"gen-photo",src:p,alt:"AI \u7522\u751F\u7684\u5716\u7247"})]}),(0,t.jsx)("button",{type:"button",className:"gen-button","data-testid":"go","aria-disabled":c,onClick:T,children:g}),(0,t.jsx)("span",{className:"sr-only",role:"status",children:L[e]})]})]})}(0,y.createRoot)(document.getElementById("root")).render(w.default.createElement(h));
