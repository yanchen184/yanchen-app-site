import{a as h}from"./c-SMUPS6KU.js";import{b as I}from"./c-57MNAJFG.js";import{a as m,b}from"./c-K5K75P3W.js";import{b as d}from"./c-427Z5ASM.js";var x=d(m(),1),v=d(I(),1);var n=d(m(),1);var e=d(b(),1),p="./photo.jpg",M=4e3,S=4500,C=`
  body { margin: 0; }

  .gen-page {
    min-height: 100vh;
    min-height: 100dvh;
    box-sizing: border-box;
    display: grid;
    place-items: center;
    padding: 16px 0;
    background: #e9ebee;
    color: #1b1e23;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }

  .gen-card {
    box-sizing: content-box;
    width: 320px;
    padding: 12px;
    border-radius: 26px;
    background: #fff;
    box-shadow: 0 1px 2px rgb(27 30 35 / 8%), 0 16px 40px -16px rgb(27 30 35 / 22%);
  }

  @media (max-width: 343px) {
    .gen-card { padding: 12px 0; }
  }

  .gen-stage {
    position: relative;
    width: 320px;
    height: 320px;
    overflow: hidden;
    border-radius: 14px;
    background: #f3f4f6;
  }

  .gen-surface { width: 320px; height: 320px; }

  .gen-message {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 24px;
    color: #626873;
    font-size: 14px;
    line-height: 1.6;
    text-align: center;
  }

  .gen-message.is-error { color: #a32626; }

  .gen-photo {
    position: absolute;
    inset: 0;
    z-index: 3;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    visibility: hidden;
  }

  .gen-photo.is-visible { visibility: visible; }

  .gen-button {
    display: block;
    width: 100%;
    height: 48px;
    margin-top: 12px;
    border: 0;
    border-radius: 14px;
    background: #1b1e23;
    color: #fff;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 160ms ease, color 160ms ease, transform 160ms ease;
  }

  .gen-button:focus-visible { outline: 3px solid #4d7ff0; outline-offset: 2px; }
  .gen-button[aria-disabled="true"] { background: #e9ebee; color: #59606b; cursor: default; }

  @media (hover: hover) {
    .gen-button:not([aria-disabled="true"]):hover { background: #343942; }
  }

  .gen-button:not([aria-disabled="true"]):active { transform: scale(0.98); }

  .gen-status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    .gen-button { transition: none; }
    .gen-button:not([aria-disabled="true"]):active { transform: none; }
  }
`,u=class extends n.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?this.props.fallback:this.props.children}};function z(t){return new Promise(o=>{let i=new Image;i.onload=()=>o(!0),i.onerror=()=>o(!1),i.src=t})}var P={idle:"",generating:"\u5716\u7247\u7522\u751F\u4E2D",revealing:"\u5716\u7247\u5373\u5C07\u5B8C\u6210",done:"\u5716\u7247\u5DF2\u7522\u751F",error:"\u5716\u7247\u8F09\u5165\u5931\u6557"};function f(){let[t,o]=(0,n.useState)("idle"),[i,w]=(0,n.useState)(0),[l,y]=(0,n.useState)(!1),c=(0,n.useRef)(null),r=t==="generating"||t==="revealing",k=r||t==="done";(0,n.useEffect)(()=>{if(i===0)return;let a=!0,s,E=z(p),R=setTimeout(async()=>{let A=await E;if(a){if(!A){o("error");return}if(l||!c.current){o("done");return}o("revealing"),c.current.triggerReveal({hold:"manual"}),s=setTimeout(()=>o("done"),S)}},M);return()=>{a=!1,clearTimeout(R),clearTimeout(s)}},[i,l]);function T(){r||(y(window.matchMedia("(prefers-reduced-motion: reduce)").matches),o("generating"),w(a=>a+1))}function N({phase:a}){a==="visible"&&o(s=>s==="revealing"?"done":s)}let g="\u7522\u751F";return r?g="\u7522\u751F\u4E2D\u2026":t==="done"&&(g="\u91CD\u65B0\u7522\u751F"),(0,e.jsxs)("main",{className:"gen-page",children:[(0,e.jsx)("style",{children:C}),(0,e.jsxs)("section",{className:"gen-card","aria-label":"AI \u7522\u5716",children:[(0,e.jsxs)("div",{className:"gen-stage","aria-busy":r,children:[t==="idle"&&(0,e.jsx)("p",{className:"gen-message",children:"\u5716\u7247\u6703\u986F\u793A\u5728\u9019\u88E1"}),t==="error"&&(0,e.jsx)("p",{className:"gen-message is-error",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u6309\u4E00\u6B21\u300C\u7522\u751F\u300D\u3002"}),k&&(0,e.jsx)(u,{fallback:(0,e.jsx)("p",{className:"gen-message",children:"\u5716\u7247\u7522\u751F\u4E2D\u2026"}),children:(0,e.jsx)(h,{ref:c,preset:"pixels-organic",theme:"light",images:[p],borderRadius:14,paused:l||t==="done",onCycle:N,children:(0,e.jsx)("div",{className:"gen-surface"})})},i),(t==="revealing"||t==="done")&&(0,e.jsx)("img",{className:`gen-photo${t==="done"?" is-visible":""}`,src:p,width:"320",height:"320",alt:"AI \u7522\u751F\u7684\u5716\u7247"})]}),(0,e.jsx)("button",{type:"button",className:"gen-button","data-testid":"go","aria-disabled":r,onClick:T,children:g}),(0,e.jsx)("span",{className:"gen-status",role:"status",children:P[t]})]})]})}(0,v.createRoot)(document.getElementById("root")).render(x.default.createElement(f));
