import{b as h}from"./c-57MNAJFG.js";import{a as m,b as p}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var b=n(m(),1),u=n(h(),1);var o=n(m(),1),a=n(p(),1),g=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",icon:(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("path",{d:"M13.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.500z"}),(0,a.jsx)("path",{d:"M13.500 3v5.500H19"}),(0,a.jsx)("path",{d:"M12 12v5M9.500 14.500h5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",icon:(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("rect",{x:"3.500",y:"4.500",width:"17",height:"15",rx:"2"}),(0,a.jsx)("circle",{cx:"8.750",cy:"9.500",r:"1.500"}),(0,a.jsx)("path",{d:"m4 17 4.500-4 3 2.500L15.500 11l5 5"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("path",{d:"M3.500 7a2 2 0 0 1 2-2h3.700l2.300 2.500h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"}),(0,a.jsx)("path",{d:"M12 10.750v5M9.500 13.250h5"})]})}],y=78,x=72,f=e=>({"--y":`${-(y+x*e)}px`,"--delay":`${e*25}ms`}),w=`
  body { margin: 0; background: #e6ebe4; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    color: #1b2b24;
    font: 500 16px/1.5 system-ui, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }
  .status { margin: 0; padding: 24px; }

  .fab {
    --main: 64px;
    --item: 52px;
    --fill: #14523f;
    --ink: #f4ffe8;
    /* 450ms + \u6700\u591A 50ms \u5EF6\u9072 = 0.5 \u79D2\u5230\u4F4D */
    --move: 450ms cubic-bezier(.34, 1.38, .5, 1);
    position: fixed;
    right: calc(28px + env(safe-area-inset-right, 0px));
    bottom: calc(28px + env(safe-area-inset-bottom, 0px));
    width: var(--main);
    height: var(--main);
    z-index: 10;
  }

  /* \u5E95\u5C64\uFF1A\u53EA\u6709\u8272\u584A\u6703\u7D93\u904E\u6FFE\u93E1 */
  .fab-shadow {
    position: absolute;
    inset: 0;
    pointer-events: none;
    filter: drop-shadow(0 5px 9px rgb(13 48 36 / .26));
  }
  .fab-goo {
    position: absolute;
    right: -40px;
    bottom: -40px;
    width: 144px;
    height: 360px;
    filter: url(#fab-goo-filter);
  }
  .blob {
    position: absolute;
    left: 50%;
    bottom: 72px;
    width: var(--item);
    height: var(--item);
    margin: 0 0 calc(var(--item) / -2) calc(var(--item) / -2);
    border-radius: 50%;
    background: var(--fill);
    transform: translateY(0) scale(.75);
    transition: transform var(--move) var(--delay);
  }
  .blob-main {
    width: var(--main);
    height: var(--main);
    margin: 0 0 calc(var(--main) / -2) calc(var(--main) / -2);
    transform: none;
  }
  .fab[data-open="true"] .blob:not(.blob-main) {
    transform: translateY(var(--y)) scale(1);
  }

  /* \u4E0A\u5C64\uFF1A\u6309\u9215\u8207\u5716\u793A\uFF0C\u4E0D\u5957\u6FFE\u93E1 */
  .fab button {
    position: absolute;
    display: grid;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--ink);
    font: inherit;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  .fab button::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: #fff;
    opacity: 0;
    transition: opacity 140ms ease-out;
  }
  .fab button:active::before { opacity: .2; }
  @media (hover: hover) {
    .fab button:hover:not(:active)::before { opacity: .12; }
  }
  .fab button:focus-visible {
    outline: 3px solid #14523f;
    outline-offset: 3px;
  }
  .fab svg {
    position: relative;
    display: block;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .fab .main { inset: 0; z-index: 2; }
  .main svg { transition: transform var(--move); }
  .fab[data-open="true"] .main svg { transform: rotate(135deg); }

  .fab .item {
    left: calc((var(--main) - var(--item)) / 2);
    top: calc((var(--main) - var(--item)) / 2);
    width: var(--item);
    height: var(--item);
    transform: translateY(0);
    transition: transform var(--move) var(--delay);
  }
  .fab[data-open="true"] .item { transform: translateY(var(--y)); }

  .item svg {
    opacity: 0;
    transition: opacity 90ms ease-out;
  }
  .fab[data-open="true"] .item svg {
    opacity: 1;
    transition: opacity 160ms ease-out calc(90ms + var(--delay));
  }

  .label {
    position: absolute;
    right: calc(100% + 6px);
    top: 50%;
    padding: 8px;
    white-space: nowrap;
    color: #1b2b24;
    font-size: 15px;
    line-height: 1.4;
    opacity: 0;
    transform: translate(8px, -50%);
    transition: opacity 90ms ease-out, transform 90ms ease-out;
  }
  .fab[data-open="true"] .label {
    opacity: 1;
    transform: translate(0, -50%);
    transition:
      opacity 200ms ease-out calc(180ms + var(--delay)),
      transform 240ms ease-out calc(180ms + var(--delay));
  }

  .defs { position: absolute; width: 0; height: 0; }

  @media (prefers-reduced-motion: reduce) {
    .fab { --move: 1ms linear; }
    .fab .label { transform: translate(0, -50%); }
  }
`;function k({actions:e,onSelect:s}){let[i,l]=(0,o.useState)(!1),c=(0,o.useRef)(null);(0,o.useEffect)(()=>{if(!i)return;let t=r=>{r.key==="Escape"&&(l(!1),c.current?.focus())};return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)},[i]);let v=t=>{c.current?.focus({preventScroll:!0}),l(!1),s?.(t)};return(0,a.jsxs)("div",{className:"fab","data-open":i,children:[(0,a.jsx)("svg",{className:"defs","aria-hidden":"true",children:(0,a.jsx)("defs",{children:(0,a.jsxs)("filter",{id:"fab-goo-filter",x:"0",y:"0",width:"100%",height:"100%",colorInterpolationFilters:"sRGB",children:[(0,a.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"9",result:"blur"}),(0,a.jsx)("feColorMatrix",{in:"blur",type:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8",result:"goo"}),(0,a.jsx)("feComposite",{in:"SourceGraphic",in2:"goo",operator:"over"})]})})}),(0,a.jsx)("div",{className:"fab-shadow","aria-hidden":"true",children:(0,a.jsxs)("div",{className:"fab-goo",children:[e.map((t,r)=>(0,a.jsx)("span",{className:"blob",style:f(r)},t.id)),(0,a.jsx)("span",{className:"blob blob-main"})]})}),(0,a.jsx)("button",{ref:c,type:"button",className:"main","data-testid":"go","aria-label":i?"\u6536\u5408\u65B0\u589E\u9078\u55AE":"\u5C55\u958B\u65B0\u589E\u9078\u55AE","aria-expanded":i,"aria-controls":"fab-actions",onClick:()=>l(t=>!t),children:(0,a.jsx)("svg",{width:"28",height:"28",viewBox:"0 0 24 24","aria-hidden":"true",children:(0,a.jsx)("path",{d:"M12 4.500v15M4.500 12h15",strokeWidth:"2.200"})})}),(0,a.jsx)("div",{id:"fab-actions",role:"group","aria-label":"\u65B0\u589E",inert:!i,children:e.map((t,r)=>(0,a.jsxs)("button",{type:"button",className:"item",style:f(r),onClick:()=>v(t),children:[(0,a.jsx)("svg",{width:"24",height:"24",viewBox:"0 0 24 24","aria-hidden":"true",children:t.icon}),(0,a.jsx)("span",{className:"label",children:t.label})]},t.id))})]})}function d(){let[e,s]=(0,o.useState)(null);return(0,a.jsxs)("main",{className:"page",children:[(0,a.jsx)("style",{children:w}),(0,a.jsx)("p",{className:"status",role:"status",children:e?`\u5DF2\u9078\u64C7\u300C${e.label}\u300D`:""}),(0,a.jsx)(k,{actions:g,onSelect:s})]})}(0,u.createRoot)(document.getElementById("root")).render(b.default.createElement(d));
