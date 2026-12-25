import{a as y}from"./c-SMUPS6KU.js";import{b as A}from"./c-57MNAJFG.js";import{a as x,b as v}from"./c-K5K75P3W.js";import{b as c}from"./c-427Z5ASM.js";var w=c(x(),1),E=c(A(),1);var o=c(x(),1);var t=c(v(),1),u="./photo.jpg",M=[u],I=4e3,P=6e3,p=300,z=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 0;
    background: #e6eaeb;
    color: #182326;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }

  .card {
    width: 320px;
    overflow: hidden;
    border-radius: 20px;
    background: #fff;
    box-shadow: 0 1px 2px rgb(24 35 38 / .08), 0 16px 40px -12px rgb(24 35 38 / .2);
  }

  .stage {
    position: relative;
    isolation: isolate;
    width: 320px;
    height: 320px;
    overflow: hidden;
    background: #f4f6f6;
  }

  .hint {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    font-size: 14px;
    color: #59686c;
  }

  .effect {
    position: absolute;
    inset: 0;
    z-index: 1;
    animation: effect-in ${p}ms ease-out both;
  }
  .effect-surface { width: 320px; height: 320px; }
  @keyframes effect-in { from { opacity: 0; } }

  .photo {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity ${p}ms ease-out;
  }
  .photo[data-shown="true"] { opacity: 1; }

  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 14px 14px 14px 18px;
  }

  .status {
    margin: 0;
    font-size: 14px;
    line-height: 1.4;
    color: #59686c;
  }
  .status[data-error="true"] { color: #a92f1f; }

  .go {
    flex: none;
    min-width: 104px;
    min-height: 44px;
    padding: 0 18px;
    border: 0;
    border-radius: 12px;
    background: #182326;
    color: #fff;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color 150ms ease-out, color 150ms ease-out, transform 150ms ease-out;
  }
  @media (hover: hover) {
    .go:not([aria-disabled="true"]):hover { background: #314347; }
  }
  .go:not([aria-disabled="true"]):active { transform: scale(.97); }
  .go:focus-visible { outline: 2px solid #182326; outline-offset: 3px; }
  .go[aria-disabled="true"] {
    background: #e6eaeb;
    color: #59686c;
    cursor: default;
  }

  @media (prefers-reduced-motion: reduce) {
    .effect { animation: none; }
    .photo, .go { transition: none; }
    .go:not([aria-disabled="true"]):active { transform: none; }
  }
`,C={idle:"\u6E96\u5099\u5C31\u7DD2",generating:"\u6B63\u5728\u7522\u751F\u5716\u7247",revealing:"\u6B63\u5728\u7522\u751F\u5716\u7247",done:"\u5716\u7247\u5DF2\u5B8C\u6210",error:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21"},G={idle:"\u7522\u751F",generating:"\u7522\u751F\u4E2D\u2026",revealing:"\u7522\u751F\u4E2D\u2026",done:"\u91CD\u65B0\u7522\u751F",error:"\u91CD\u8A66"};function _(e){return new Promise((a,n)=>{let s=new Image;s.onload=a,s.onerror=()=>n(new Error(`\u7121\u6CD5\u8F09\u5165 ${e}`)),s.src=e})}var m=class extends o.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?null:this.props.children}};function g(){let[e,a]=(0,o.useState)("idle"),[n,s]=(0,o.useState)(0),[h,l]=(0,o.useState)(!1),[T,N]=(0,o.useState)(!1),b=(0,o.useRef)(null),d=e==="generating"||e==="revealing";(0,o.useEffect)(()=>{if(n===0)return;let r=!1,i,S=new Promise(f=>{i=setTimeout(f,I)});return Promise.allSettled([_(u),S]).then(([f])=>{if(!r){if(f.status==="rejected"){l(!1),a("error");return}N(!0),a("revealing")}}),()=>{r=!0,clearTimeout(i)}},[n]),(0,o.useEffect)(()=>{if(e!=="revealing")return;let r=b.current;r?.triggerReveal({hold:"manual"});let i=setTimeout(()=>a("done"),r?P:0);return()=>clearTimeout(i)},[e]),(0,o.useEffect)(()=>{if(e!=="done")return;let r=setTimeout(()=>l(!1),p+100);return()=>clearTimeout(r)},[e]);function k(){if(d)return;let r=window.matchMedia("(prefers-reduced-motion: reduce)").matches;l(!r),a("generating"),s(i=>i+1)}function R(r){r.phase==="visible"&&a(i=>i==="revealing"?"done":i)}return(0,t.jsxs)("main",{className:"page",children:[(0,t.jsx)("style",{children:z}),(0,t.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,t.jsxs)("div",{className:"stage","aria-busy":d,children:[e!=="done"&&!h&&(0,t.jsx)("p",{className:"hint","aria-hidden":"true",children:d?"\u7522\u751F\u4E2D\u2026":"\u5716\u7247\u6703\u986F\u793A\u5728\u9019\u88E1"}),h&&(0,t.jsx)("div",{className:"effect","aria-hidden":"true",children:(0,t.jsx)(m,{children:(0,t.jsx)(y,{ref:b,preset:"pixels-organic",theme:"light",images:M,borderRadius:0,onCycle:R,children:(0,t.jsx)("div",{className:"effect-surface"})})})},n),T&&(0,t.jsx)("img",{className:"photo",src:u,alt:"\u7522\u751F\u7684\u5716\u7247","data-shown":e==="done","aria-hidden":e!=="done"})]}),(0,t.jsxs)("div",{className:"footer",children:[(0,t.jsx)("p",{className:"status",role:"status","data-error":e==="error",children:C[e]}),(0,t.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":d,onClick:k,children:G[e]})]})]})]})}(0,E.createRoot)(document.getElementById("root")).render(w.default.createElement(g));
