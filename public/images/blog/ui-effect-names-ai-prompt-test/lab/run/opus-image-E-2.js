import{a as b}from"./c-SMUPS6KU.js";import{b as R}from"./c-57MNAJFG.js";import{a as f,b as h}from"./c-K5K75P3W.js";import{b as d}from"./c-427Z5ASM.js";var x=d(f(),1),v=d(R(),1);var t=d(f(),1);var e=d(h(),1),p="./photo.jpg",T=[p],I=4e3,M=2500,G=`
  body { margin: 0; }

  .page {
    min-height: 100dvh;
    display: grid;
    place-items: center;
    background: #eceef1;
    color: #1b1e24;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", sans-serif;
  }

  .card {
    width: 320px;
    overflow: hidden;
    border-radius: 20px;
    background: #fff;
    box-shadow: 0 0 0 1px rgb(27 30 36 / 0.06), 0 12px 32px -12px rgb(27 30 36 / 0.2);
  }

  .stage {
    position: relative;
    width: 320px;
    height: 320px;
    overflow: hidden;
    background: #f6f7f9;
  }

  .surface { width: 320px; height: 320px; }

  .message {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 24px;
    box-sizing: border-box;
    text-align: center;
    font-size: 14px;
    line-height: 1.6;
    color: #5c6370;
  }

  .photo {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .footer { padding: 12px; }

  .go {
    display: block;
    width: 100%;
    height: 44px;
    border: 0;
    border-radius: 10px;
    background: #1b1e24;
    color: #fff;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 150ms ease, color 150ms ease;
  }

  @media (hover: hover) {
    .go:not([aria-disabled="true"]):hover { background: #343943; }
  }

  .go:not([aria-disabled="true"]):active { background: #454b57; }
  .go:focus-visible { outline: 2px solid #1b1e24; outline-offset: 2px; }

  .go[aria-disabled="true"] {
    background: #e7e9ed;
    color: #5c6370;
    cursor: default;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`,S={idle:"",generating:"\u5716\u7247\u7522\u751F\u4E2D",revealing:"",done:"\u5716\u7247\u5DF2\u7522\u751F",error:"\u5716\u7247\u8F09\u5165\u5931\u6557"};function C(o){return new Promise((i,c)=>{let a=new Image;a.onload=i,a.onerror=c,a.src=o})}function m(){let[o,i]=(0,t.useState)("idle"),[c,a]=(0,t.useState)(0),[l,w]=(0,t.useState)(!1),u=(0,t.useRef)(null);(0,t.useEffect)(()=>{if(o!=="generating")return;let r=!1,s,A=new Promise(g=>{s=setTimeout(g,I)}),N=C(p).then(()=>!0,()=>!1);return Promise.all([N,A]).then(([g])=>{r||i(g?l?"done":"revealing":"error")}),()=>{r=!0,clearTimeout(s)}},[o,c,l]),(0,t.useEffect)(()=>{if(o!=="revealing")return;u.current?.triggerReveal({hold:"manual"});let r=setTimeout(()=>i("done"),M);return()=>clearTimeout(r)},[o]);let n=o==="generating",y=n||o==="revealing";function k(){n||(w(window.matchMedia("(prefers-reduced-motion: reduce)").matches),a(r=>r+1),i("generating"))}function E(r){r==="visible"&&i(s=>s==="revealing"?"done":s)}return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:G}),(0,e.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,e.jsxs)("div",{className:"stage","aria-busy":n,children:[o==="idle"&&(0,e.jsx)("p",{className:"message",children:"\u6309\u4E0B\u300C\u7522\u751F\u300D\u5EFA\u7ACB\u5716\u7247"}),o==="error"&&(0,e.jsx)("p",{className:"message",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u6309\u4E00\u6B21\u300C\u7522\u751F\u300D\u3002"}),y&&(0,e.jsx)(b,{ref:u,preset:"pixels-organic",theme:"light",images:T,borderRadius:0,paused:l,onCycle:E,children:(0,e.jsx)("div",{className:"surface"})},c),o==="done"&&(0,e.jsx)("img",{className:"photo",src:p,alt:"AI \u7522\u751F\u7684\u5716\u7247"})]}),(0,e.jsx)("div",{className:"footer",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":n,onClick:k,children:n?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"})}),(0,e.jsx)("span",{className:"sr-only",role:"status",children:S[o]})]})]})}(0,v.createRoot)(document.getElementById("root")).render(x.default.createElement(m));
