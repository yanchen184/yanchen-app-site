import{a as m}from"./c-SMUPS6KU.js";import{b as y}from"./c-57MNAJFG.js";import{a as p,b as u}from"./c-K5K75P3W.js";import{b as s}from"./c-427Z5ASM.js";var h=s(p(),1),b=s(y(),1);var r=s(p(),1);var o=s(u(),1),c="./photo.jpg",k=[c],N=4e3,E=`
  :root { color-scheme: light; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    background: #f1f2f4;
    color: #1b1d22;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", sans-serif;
  }

  .card {
    display: grid;
    gap: 12px;
    padding: 12px;
    border-radius: 28px;
    background: #fff;
    box-shadow: 0 0 0 1px rgb(20 24 32 / 0.06), 0 12px 32px -12px rgb(20 24 32 / 0.18);
  }

  .stage {
    position: relative;
    width: 320px;
    height: 320px;
    overflow: hidden;
    border-radius: 16px;
    background: #e9ebee;
  }

  .surface {
    display: block;
    width: 320px;
    height: 320px;
    border-radius: 16px;
    background: #e9ebee;
    object-fit: cover;
  }

  .hint {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 24px;
    box-sizing: border-box;
    margin: 0;
    text-align: center;
    font-size: 14px;
    line-height: 1.6;
    color: #5a606b;
  }

  .go {
    height: 48px;
    border: 0;
    border-radius: 16px;
    background: #1b1d22;
    color: #fff;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color 150ms ease, color 150ms ease, transform 150ms ease;
  }
  @media (hover: hover) {
    .go:not([aria-disabled="true"]):hover { background: #343842; }
  }
  .go:not([aria-disabled="true"]):active { transform: scale(0.98); }
  .go:focus-visible { outline: 2px solid #1b1d22; outline-offset: 3px; }
  .go[aria-disabled="true"] {
    background: #e9ebee;
    color: #5a606b;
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
    .go { transition: none; }
    .go:not([aria-disabled="true"]):active { transform: none; }
  }
`,I={idle:"\u7522\u751F",generating:"\u7522\u751F\u4E2D\u2026",done:"\u91CD\u65B0\u7522\u751F",error:"\u518D\u8A66\u4E00\u6B21"},T={idle:"",generating:"\u6B63\u5728\u7522\u751F\u5716\u7247",done:"\u5716\u7247\u5DF2\u7522\u751F",error:"\u5716\u7247\u8F09\u5165\u5931\u6557"},f="(prefers-reduced-motion: reduce)";function M(e){let t=window.matchMedia(f);return t.addEventListener("change",e),()=>t.removeEventListener("change",e)}function R(){return(0,r.useSyncExternalStore)(M,()=>window.matchMedia(f).matches,()=>!1)}function A(e){return new Promise((t,n)=>{let i=new Image;i.onload=t,i.onerror=n,i.src=e})}function l(){let[e,t]=(0,r.useState)("idle"),n=(0,r.useRef)(null),i=R(),a=e==="generating",x=a||e==="done";return(0,r.useEffect)(()=>{if(!a)return;let d=!1,g,v=new Promise(w=>{g=setTimeout(w,N)});return Promise.all([v,A(c)]).then(()=>!d&&t("done"),()=>!d&&t("error")),()=>{d=!0,clearTimeout(g)}},[a]),(0,r.useEffect)(()=>{e==="generating"&&n.current?.triggerHide(),e==="done"&&n.current?.triggerReveal({hold:"manual"})},[e,i]),(0,o.jsxs)("main",{className:"page",children:[(0,o.jsx)("style",{children:E}),(0,o.jsxs)("div",{className:"card",children:[(0,o.jsxs)("div",{className:"stage","aria-busy":a,children:[x&&!i&&(0,o.jsx)(m,{ref:n,preset:"pixels-organic",images:k,role:"img","aria-label":a?"\u6B63\u5728\u7522\u751F\u5716\u7247":"\u7522\u751F\u7684\u5716\u7247",children:(0,o.jsx)("div",{className:"surface"})}),i&&a&&(0,o.jsx)("p",{className:"hint",children:"\u6B63\u5728\u7522\u751F\u5716\u7247\u2026"}),i&&e==="done"&&(0,o.jsx)("img",{className:"surface",src:c,alt:"\u7522\u751F\u7684\u5716\u7247"}),e==="idle"&&(0,o.jsx)("p",{className:"hint",children:"\u5716\u7247\u6703\u986F\u793A\u5728\u9019\u88E1"}),e==="error"&&(0,o.jsx)("p",{className:"hint",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002"})]}),(0,o.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":a,onClick:()=>{a||t("generating")},children:I[e]}),(0,o.jsx)("span",{className:"sr-only",role:"status",children:T[e]})]})]})}(0,b.createRoot)(document.getElementById("root")).render(h.default.createElement(l));
