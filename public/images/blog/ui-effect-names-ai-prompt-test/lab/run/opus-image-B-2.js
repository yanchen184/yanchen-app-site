import{a as v}from"./c-SMUPS6KU.js";import{b as P}from"./c-57MNAJFG.js";import{a as b,b as x}from"./c-K5K75P3W.js";import{b as d}from"./c-427Z5ASM.js";var y=d(b(),1),w=d(P(),1);var o=d(b(),1);var t=d(x(),1),u="./photo.jpg",T=[u],z=4e3,C=4e3,S=`
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    box-sizing: border-box;
    display: grid;
    place-items: center;
    padding: 16px;
    background: #eef0f2;
    color: #1b1f24;
    color-scheme: light;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", sans-serif;
  }

  .card {
    display: grid;
    gap: 12px;
    padding: 12px;
    border-radius: 24px;
    background: #fff;
    box-shadow: 0 0 0 1px rgb(20 30 40 / 0.06), 0 12px 32px -12px rgb(20 30 40 / 0.18);
  }

  .frame {
    position: relative;
    width: 320px;
    height: 320px;
    overflow: hidden;
    border-radius: 12px;
    background: #f4f5f7;
  }

  .effect { position: absolute; inset: 0; }
  .effect-size { width: 320px; height: 320px; border-radius: 12px; }

  .hint {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 24px;
    text-align: center;
    font-size: 14px;
    line-height: 1.6;
    color: #626b76;
  }
  .hint[data-error="true"] { color: #b3261e; }

  .photo {
    position: absolute;
    inset: 0;
    z-index: 2;
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
    animation: photo-in 300ms ease-out both;
  }
  @keyframes photo-in { from { opacity: 0; } }

  .go {
    height: 48px;
    border: 0;
    border-radius: 12px;
    background: #1b1f24;
    color: #fff;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color 150ms ease, color 150ms ease, transform 150ms ease-out;
  }
  @media (hover: hover) {
    .go:not([aria-disabled="true"]):hover { background: #323942; }
  }
  .go:not([aria-disabled="true"]):active { transform: scale(0.98); }
  .go:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
  .go[aria-disabled="true"] { background: #e6e8eb; color: #5a636e; cursor: default; }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (max-width: 375px) {
    .page { padding: 0; }
    .card { padding: 12px 0; border-radius: 0; }
    .go { margin: 0 12px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .photo { animation: none; }
    .go { transition: none; }
    .go:not([aria-disabled="true"]):active { transform: none; }
  }
`,f=class extends o.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?this.props.fallback:this.props.children}};function G(){return new Promise((e,a)=>{let n=new Image;n.onload=e,n.onerror=a,n.src=u})}function m(){let[e,a]=(0,o.useState)("idle"),[n,k]=(0,o.useState)(0),[N,E]=(0,o.useState)(!1),g=(0,o.useRef)(null),s=e==="generating"||e==="revealing";(0,o.useEffect)(()=>{if(e!=="generating")return;let i=!1,r,M=new Promise(p=>{r=setTimeout(p,z)});return Promise.allSettled([G(),M]).then(([p])=>{i||a(p.status==="fulfilled"?"revealing":"error")}),()=>{i=!0,clearTimeout(r)}},[e,n]),(0,o.useEffect)(()=>{if(e!=="revealing")return;let i=g.current;i?.triggerReveal({hold:"manual"});let r=setTimeout(()=>a("done"),i?C:0);return()=>clearTimeout(r)},[e]);function R(){s||(E(window.matchMedia("(prefers-reduced-motion: reduce)").matches),k(i=>i+1),a("generating"))}function A(i){i.phase==="visible"&&a(r=>r==="revealing"?"done":r)}let h=(0,t.jsx)("p",{className:"hint",children:"\u7522\u751F\u4E2D\u2026"}),I=s||e==="done",l="\u7522\u751F";s?l="\u7522\u751F\u4E2D\u2026":e==="done"?l="\u91CD\u65B0\u7522\u751F":e==="error"&&(l="\u518D\u8A66\u4E00\u6B21");let c="";return s?c="\u5716\u7247\u7522\u751F\u4E2D":e==="done"?c="\u5716\u7247\u5DF2\u7522\u751F":e==="error"&&(c="\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21"),(0,t.jsxs)("main",{className:"page",children:[(0,t.jsx)("style",{children:S}),(0,t.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,t.jsxs)("div",{className:"frame","aria-busy":s,children:[e==="idle"&&(0,t.jsx)("p",{className:"hint",children:"\u5716\u7247\u6703\u986F\u793A\u5728\u9019\u88E1"}),e==="error"&&(0,t.jsx)("p",{className:"hint","data-error":"true",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21"}),I&&(N?h:(0,t.jsx)(f,{fallback:h,children:(0,t.jsx)(v,{ref:g,className:"effect",preset:"pixels-organic",theme:"light",images:T,borderRadius:12,paused:e==="done",onCycle:A,style:{position:"absolute",inset:0},children:(0,t.jsx)("div",{className:"effect-size"})})},n)),e==="done"&&(0,t.jsx)("img",{className:"photo",src:u,alt:"AI \u7522\u751F\u7684\u5716\u7247"})]}),(0,t.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":s,onClick:R,children:l}),(0,t.jsx)("span",{className:"sr-only",role:"status",children:c})]})]})}(0,w.createRoot)(document.getElementById("root")).render(y.default.createElement(m));
