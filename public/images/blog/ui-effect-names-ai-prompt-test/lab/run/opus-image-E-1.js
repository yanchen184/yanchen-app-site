import{a as b}from"./c-SMUPS6KU.js";import{b as k}from"./c-57MNAJFG.js";import{a as h,b as m}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var x=a(h(),1),y=a(k(),1);var i=a(h(),1);var e=a(m(),1),v="./photo.jpg",R=[v],A=4e3,I=4e3,M=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 0;
    background: #f6f6f4;
    color: #1d1d1b;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }

  .card { width: 320px; display: grid; gap: 12px; }

  .stage {
    position: relative;
    width: 320px;
    height: 320px;
    border-radius: 20px;
    overflow: hidden;
    background: #e9e9e6;
  }

  .effect { position: absolute; inset: 0; }
  .surface { width: 320px; height: 320px; border-radius: 20px; }

  .placeholder {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 24px;
    text-align: center;
    font-size: 14px;
    line-height: 1.6;
    color: #62625d;
  }

  .photo {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    visibility: hidden;
  }
  .photo.is-visible { visibility: visible; }

  .go {
    width: 100%;
    height: 48px;
    border: 0;
    border-radius: 14px;
    background: #1d1d1b;
    color: #fff;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color 150ms ease, color 150ms ease, transform 150ms ease;
  }
  @media (hover: hover) {
    .go:not([aria-disabled="true"]):hover { background: #383835; }
  }
  .go:not([aria-disabled="true"]):active { transform: scale(0.98); }
  .go:focus-visible { outline: 2px solid #1d1d1b; outline-offset: 3px; }
  .go[aria-disabled="true"] { background: #dededa; color: #5a5a55; cursor: default; }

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
    .go { transition: none; }
    .go:not([aria-disabled="true"]):active { transform: none; }
  }
`,c=class extends i.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?this.props.fallback:this.props.children}},S={idle:"\u7522\u751F",generating:"\u7522\u751F\u4E2D\u2026",revealing:"\u7522\u751F\u4E2D\u2026",done:"\u91CD\u65B0\u7522\u751F",error:"\u91CD\u8A66"},G={idle:"",generating:"\u5716\u7247\u7522\u751F\u4E2D",revealing:"\u5716\u7247\u7522\u751F\u4E2D",done:"\u5716\u7247\u5DF2\u7522\u751F",error:"\u5716\u7247\u8F09\u5165\u5931\u6557"};function p(){let[t,s]=(0,i.useState)("idle"),[g,E]=(0,i.useState)(0),[u,T]=(0,i.useState)(!1),d=(0,i.useRef)(null),n=(0,i.useRef)(!1),r=t==="generating"||t==="revealing",l=()=>s(n.current?"error":"done");(0,i.useEffect)(()=>{if(t==="generating"){let o=setTimeout(()=>{n.current||!d.current?l():s("revealing")},A);return()=>clearTimeout(o)}if(t==="revealing"){d.current?.triggerReveal({hold:"manual"});let o=setTimeout(l,I);return()=>clearTimeout(o)}},[t]);let w=()=>{r||(n.current=!1,T(window.matchMedia("(prefers-reduced-motion: reduce)").matches),E(o=>o+1),s("generating"))},N=()=>{n.current=!0,(t==="revealing"||t==="done")&&s("error")},f=(0,e.jsx)("p",{className:"placeholder",children:"\u5716\u7247\u7522\u751F\u4E2D\u2026"});return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:M}),(0,e.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,e.jsxs)("div",{className:"stage","aria-busy":r,children:[t==="idle"&&(0,e.jsx)("p",{className:"placeholder",children:"\u5C1A\u672A\u7522\u751F\u5716\u7247"}),t==="error"&&(0,e.jsx)("p",{className:"placeholder",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002"}),r&&u&&f,r&&!u&&(0,e.jsx)(c,{fallback:f,children:(0,e.jsx)("div",{className:"effect","aria-hidden":"true",children:(0,e.jsx)(b,{ref:d,preset:"pixels-organic",theme:"light",images:R,borderRadius:20,onCycle:o=>{o==="visible"&&l()},children:(0,e.jsx)("div",{className:"surface"})})})},g),(r||t==="done")&&(0,e.jsx)("img",{className:t==="done"?"photo is-visible":"photo",src:v,alt:"AI \u7522\u751F\u7684\u5716\u7247",width:320,height:320,onError:N},`photo-${g}`)]}),(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":r,onClick:w,children:S[t]}),(0,e.jsx)("span",{className:"sr-only",role:"status",children:G[t]})]})]})}(0,y.createRoot)(document.getElementById("root")).render(x.default.createElement(p));
