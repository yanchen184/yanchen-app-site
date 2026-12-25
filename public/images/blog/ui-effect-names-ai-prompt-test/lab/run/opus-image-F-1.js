import{a as h}from"./c-SMUPS6KU.js";import{b as w}from"./c-57MNAJFG.js";import{a as m,b as f}from"./c-K5K75P3W.js";import{b as s}from"./c-427Z5ASM.js";var b=s(m(),1),x=s(w(),1);var i=s(m(),1);var e=s(f(),1),l="./photo.jpg",k=[l],E=4e3,N={idle:"\u7522\u751F",generating:"\u7522\u751F\u4E2D\u2026",done:"\u91CD\u65B0\u7522\u751F",error:"\u518D\u8A66\u4E00\u6B21"},c={idle:"\u5C1A\u672A\u7522\u751F\u5716\u7247",generating:"\u6B63\u5728\u7522\u751F\u5716\u7247",done:"AI \u7522\u751F\u7684\u5716\u7247",error:"\u5716\u7247\u8F09\u5165\u5931\u6557"},A=`
  :root { color-scheme: light; }
  body { margin: 0; background: #f3f3f5; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
    color: #1b1b1f;
  }

  .card {
    display: grid;
    gap: 16px;
    padding: 16px;
    border-radius: 32px;
    background: #fff;
    box-shadow: 0 0 0 1px rgb(20 20 30 / 0.06), 0 12px 32px -12px rgb(20 20 30 / 0.16);
  }

  .frame {
    position: relative;
    display: grid;
    width: 320px;
    height: 320px;
    border-radius: 16px;
    overflow: hidden;
    background: #ebebee;
  }

  .surface {
    display: block;
    width: 320px;
    height: 320px;
    border-radius: 16px;
    object-fit: cover;
  }

  .cover {
    position: absolute;
    inset: 0;
    z-index: 5;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 12px;
    background: #ebebee;
    color: #5d5d68;
    font-size: 14px;
    line-height: 1.5;
    opacity: 0;
    pointer-events: none;
    transition: opacity 250ms ease-out;
  }
  .cover[data-visible="true"] { opacity: 1; }

  .go {
    height: 48px;
    border: 0;
    border-radius: 16px;
    background: #1b1b1f;
    color: #fff;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color 150ms ease-out, color 150ms ease-out, transform 150ms ease-out;
  }
  .go:focus-visible { outline: 2px solid #1b1b1f; outline-offset: 3px; }
  .go:not([aria-disabled="true"]):active { transform: scale(0.98); }
  .go[aria-disabled="true"] { background: #ebebee; color: #5d5d68; cursor: default; }
  @media (hover: hover) {
    .go:not([aria-disabled="true"]):hover { background: #34343b; }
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

  @media (max-width: 351px) {
    .card { padding: 0 0 16px; border-radius: 16px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .cover, .go { transition: none; }
    .go:not([aria-disabled="true"]):active { transform: none; }
  }
`;function L(r){return new Promise((a,t)=>{let o=new Image;o.onload=a,o.onerror=t,o.src=r})}function R(){let[r,a]=(0,i.useState)(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);return(0,i.useEffect)(()=>{let t=window.matchMedia("(prefers-reduced-motion: reduce)"),o=()=>a(t.matches);return t.addEventListener("change",o),()=>t.removeEventListener("change",o)},[]),r}function u(){let[r,a]=(0,i.useState)("idle"),t=(0,i.useRef)(null),o=R(),n=r==="generating",p=r==="idle"||r==="error";return(0,i.useEffect)(()=>{if(!n)return;let d=!1,g,v=new Promise(y=>{g=setTimeout(y,E)});return Promise.all([v,L(l)]).then(()=>!d&&a("done"),()=>!d&&a("error")),()=>{d=!0,clearTimeout(g)}},[n]),(0,i.useEffect)(()=>{o||(r==="generating"&&t.current?.triggerHide(),r==="done"&&t.current?.triggerReveal({hold:"manual"}))},[r,o]),(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:A}),(0,e.jsxs)("div",{className:"card",children:[(0,e.jsxs)("div",{className:"frame",role:"img","aria-label":c[r],"aria-busy":n,children:[o?r==="done"&&(0,e.jsx)("img",{className:"surface",src:l,alt:""}):(0,e.jsx)(h,{ref:t,preset:"pixels-organic",images:k,paused:p,children:(0,e.jsx)("div",{className:"surface"})}),(0,e.jsxs)("div",{className:"cover","data-visible":p||o&&n,"aria-hidden":"true",children:[(0,e.jsxs)("svg",{width:"32",height:"32",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("rect",{x:"3",y:"3",width:"18",height:"18",rx:"4"}),(0,e.jsx)("circle",{cx:"8.75",cy:"8.75",r:"1.75"}),(0,e.jsx)("path",{d:"m4 17 4.5-4.5 3.5 3.5 3-3 5 5"})]}),(0,e.jsx)("span",{children:c[r]})]})]}),(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":n,onClick:()=>{n||a("generating")},children:N[r]}),(0,e.jsx)("span",{className:"sr-only",role:"status",children:r==="idle"?"":c[r]})]})]})}(0,x.createRoot)(document.getElementById("root")).render(b.default.createElement(u));
