import{a as b}from"./c-SMUPS6KU.js";import{b as k}from"./c-57MNAJFG.js";import{a as f,b as h}from"./c-K5K75P3W.js";import{b as c}from"./c-427Z5ASM.js";var x=c(f(),1),v=c(k(),1);var o=c(f(),1);var t=c(h(),1),p="./photo.jpg",E=[p],R=4e3,A=3e3,M=`
  * { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 16px 0;
    background: #eceeed;
    color: #17201c;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", sans-serif;
  }

  .card {
    padding: 12px;
    border-radius: 28px;
    background: #fff;
    box-shadow: 0 0 0 1px rgb(23 32 28 / 6%), 0 16px 40px -16px rgb(23 32 28 / 22%);
  }

  .stage {
    position: relative;
    width: 320px;
    height: 320px;
    overflow: hidden;
    border-radius: 16px;
    background: #f3f5f4;
  }

  .fx { position: absolute; inset: 0; }
  .fx-surface { width: 320px; height: 320px; border-radius: 16px; }

  .photo {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
  }
  .photo[data-visible="true"] { opacity: 1; }

  .message {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 24px;
    text-align: center;
    font-size: 14px;
    line-height: 1.6;
    color: #5c6862;
  }
  .message[data-error="true"] { color: #a32d20; }

  .go {
    display: block;
    width: 100%;
    height: 48px;
    margin-top: 12px;
    border: 0;
    border-radius: 16px;
    background: #17201c;
    color: #fff;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 160ms ease, color 160ms ease, transform 120ms ease-out;
  }
  .go:active:not([aria-disabled="true"]) { transform: scale(0.98); }
  .go:focus-visible { outline: 2px solid #17201c; outline-offset: 3px; }
  .go[aria-disabled="true"] {
    background: #e6eae8;
    color: #56625c;
    cursor: default;
  }
  @media (hover: hover) {
    .go:hover:not([aria-disabled="true"]) { background: #2d3a34; }
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    .go { transition: none; }
    .go:active:not([aria-disabled="true"]) { transform: none; }
  }
`,u=class extends o.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?(0,t.jsx)("p",{className:"message",children:"\u7522\u751F\u4E2D\u2026"}):this.props.children}};function C(e){return new Promise((r,n)=>{let d=new Image;d.onload=r,d.onerror=n,d.src=e})}function I(){return window.matchMedia("(prefers-reduced-motion: reduce)").matches}function g(){let[e,r]=(0,o.useState)("idle"),[n,d]=(0,o.useState)(!1),m=(0,o.useRef)(null),a=e==="generating"||e==="revealing";(0,o.useEffect)(()=>{if(e!=="generating")return;let i=!1,s,w=new Promise(l=>{s=setTimeout(l,R)}),N=C(p).then(()=>!0,()=>!1);return Promise.all([w,N]).then(([,l])=>{i||r(l?n?"done":"revealing":"error")}),()=>{i=!0,clearTimeout(s)}},[e,n]),(0,o.useEffect)(()=>{if(e!=="revealing")return;let i=m.current;i?.triggerReveal({hold:"manual"});let s=setTimeout(()=>r("done"),i?A:0);return()=>clearTimeout(s)},[e]);let y=(0,o.useCallback)(i=>{i==="visible"&&r(s=>s==="revealing"?"done":s)},[]);return(0,t.jsxs)("main",{className:"page",children:[(0,t.jsx)("style",{children:M}),(0,t.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,t.jsxs)("div",{className:"stage","aria-busy":a,children:[e==="idle"&&(0,t.jsx)("p",{className:"message",children:"\u5716\u7247\u6703\u986F\u793A\u5728\u9019\u88E1"}),e==="error"&&(0,t.jsx)("p",{className:"message","data-error":"true",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21"}),a&&(0,t.jsxs)("div",{className:"fx","aria-hidden":"true",children:[(0,t.jsx)(u,{children:(0,t.jsx)(b,{ref:m,preset:"pixels-organic",theme:"light",images:E,borderRadius:16,paused:n,onCycle:y,children:(0,t.jsx)("div",{className:"fx-surface"})})}),n&&(0,t.jsx)("p",{className:"message",children:"\u7522\u751F\u4E2D\u2026"})]}),(a||e==="done")&&(0,t.jsx)("img",{className:"photo",src:p,alt:"AI \u7522\u751F\u7684\u5716\u7247","data-visible":e==="done","aria-hidden":e!=="done"})]}),(0,t.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":a,onClick:()=>{a||(d(I()),r("generating"))},children:a?"\u7522\u751F\u4E2D\u2026":e==="done"?"\u91CD\u65B0\u7522\u751F":e==="error"?"\u518D\u8A66\u4E00\u6B21":"\u7522\u751F"}),(0,t.jsx)("span",{className:"sr-only",role:"status",children:a?"\u5716\u7247\u7522\u751F\u4E2D":e==="done"?"\u5716\u7247\u5DF2\u7522\u751F":e==="error"?"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21":""})]})]})}(0,v.createRoot)(document.getElementById("root")).render(x.default.createElement(g));
