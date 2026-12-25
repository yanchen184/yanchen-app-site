import{a as u,b as v,c as g,d as h}from"./c-57WD6IZV.js";import{b as N}from"./c-57MNAJFG.js";import{a as m,b as d}from"./c-K5K75P3W.js";import{b as s}from"./c-427Z5ASM.js";var x=s(m(),1),k=s(N(),1);var o=s(m(),1);var a=s(d(),1),b=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",Icon:u},{id:"image",label:"\u52A0\u5165\u5716\u7247",Icon:g},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",Icon:v}],S=80,E=72,y=i=>({"--y":`${-(S+E*i)}px`,"--in":`${i*45}ms`,"--out":`${(b.length-1-i)*35}ms`}),F=`
  html, body { margin: 0; min-height: 100%; background: #edf0f4; }

  .fab {
    --main: 64px;
    --item: 52px;
    --fill: #ffc233;
    --fill-hover: #ffb000;
    --ink: #2a2005;
    --spring: cubic-bezier(.3, 1.4, .5, 1);
    --settle: cubic-bezier(.5, 0, .2, 1);
    position: fixed;
    right: calc(28px + env(safe-area-inset-right, 0px));
    bottom: calc(28px + env(safe-area-inset-bottom, 0px));
    z-index: 100;
    width: var(--main);
    height: var(--main);
    font-family: system-ui, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }

  .fab-defs { position: absolute; width: 0; height: 0; }

  /* \u8272\u584A\u5C64\uFF1A\u53EA\u6709\u9019\u5C64\u5957\u7528\u6FFE\u93E1\uFF0C\u5716\u793A\u8207\u6587\u5B57\u4FDD\u6301\u92B3\u5229 */
  .fab-goo {
    position: absolute;
    inset: -300px -40px -40px;
    pointer-events: none;
    filter: url(#fab-goo) drop-shadow(0 6px 10px rgb(74 52 0 / .24));
  }
  .fab-blob {
    position: absolute;
    left: 50%;
    bottom: calc(40px + (var(--main) - var(--size)) / 2);
    width: var(--size);
    height: var(--size);
    margin-left: calc(var(--size) / -2);
    border-radius: 50%;
    background: var(--fill);
  }
  .fab-blob-main {
    --size: var(--main);
    transition: transform 480ms var(--spring);
  }
  .fab[data-open="true"] .fab-blob-main { transform: scale(.92); }
  .fab-blob-item { --size: var(--item); }

  .fab-travel {
    transform: translateY(0) scale(.7);
    transition: transform 400ms var(--settle) var(--out);
  }
  .fab[data-open="true"] .fab-travel {
    transform: translateY(var(--y)) scale(1);
    transition: transform 580ms var(--spring) var(--in);
  }

  .fab button {
    display: grid;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--ink);
    font: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
  .fab button:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }

  .fab button::before {
    content: "";
    position: absolute;
    inset: 4px;
    border-radius: 50%;
    background: var(--fill-hover);
    opacity: 0;
    transition: opacity 160ms ease;
  }
  .fab button:active::before { opacity: 1; }
  @media (hover: hover) {
    .fab button:hover::before { opacity: 1; }
  }

  .fab .fab-main {
    position: absolute;
    inset: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
  }
  .fab button svg { position: relative; display: block; }
  .fab-main svg { transition: transform 480ms var(--spring); }
  .fab[data-open="true"] .fab-main svg { transform: rotate(135deg); }

  .fab-list { margin: 0; padding: 0; list-style: none; }
  .fab-item {
    position: absolute;
    left: calc((var(--main) - var(--item)) / 2);
    top: calc((var(--main) - var(--item)) / 2);
    width: var(--item);
    height: var(--item);
  }
  .fab .fab-action { position: relative; width: 100%; height: 100%; }

  .fab-action svg {
    opacity: 0;
    transition: opacity 120ms ease;
  }
  .fab[data-open="true"] .fab-action svg {
    opacity: 1;
    transition: opacity 200ms ease calc(var(--in) + 120ms);
  }

  .fab-label {
    position: absolute;
    right: calc(100% + 12px);
    top: 50%;
    padding: 7px 12px;
    border-radius: 9px;
    background: #fff;
    box-shadow: 0 2px 8px rgb(30 38 52 / .12);
    font-size: 14px;
    font-weight: 600;
    line-height: 1.4;
    white-space: nowrap;
    opacity: 0;
    transform: translate(8px, -50%);
    transition: opacity 100ms ease, transform 100ms ease;
  }
  .fab[data-open="true"] .fab-label {
    opacity: 1;
    transform: translate(0, -50%);
    transition:
      opacity 200ms ease calc(var(--in) + 220ms),
      transform 260ms ease-out calc(var(--in) + 220ms);
  }

  @media (prefers-reduced-motion: reduce) {
    .fab .fab-travel,
    .fab[data-open="true"] .fab-travel,
    .fab .fab-blob-main,
    .fab .fab-main svg,
    .fab .fab-label,
    .fab[data-open="true"] .fab-label {
      transition: opacity 150ms ease;
    }
    .fab .fab-blob-item { opacity: 0; }
    .fab[data-open="true"] .fab-blob-item { opacity: 1; }
  }
`;function I({onSelect:i}){let[e,l]=(0,o.useState)(!1),p=(0,o.useRef)(null),f=(0,o.useRef)(null);(0,o.useEffect)(()=>{if(!e)return;let t=r=>{p.current?.contains(r.target)||l(!1)},n=r=>{r.key==="Escape"&&(f.current?.focus(),l(!1))};return document.addEventListener("pointerdown",t),document.addEventListener("keydown",n),()=>{document.removeEventListener("pointerdown",t),document.removeEventListener("keydown",n)}},[e]);let w=t=>{f.current?.focus(),l(!1),i?.(t)};return(0,a.jsxs)("div",{className:"fab",ref:p,"data-open":e,children:[(0,a.jsx)("svg",{className:"fab-defs","aria-hidden":"true",focusable:"false",children:(0,a.jsx)("defs",{children:(0,a.jsxs)("filter",{id:"fab-goo",colorInterpolationFilters:"sRGB",children:[(0,a.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"9",result:"blur"}),(0,a.jsx)("feColorMatrix",{in:"blur",type:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9",result:"goo"}),(0,a.jsx)("feComposite",{in:"SourceGraphic",in2:"goo",operator:"atop"})]})})}),(0,a.jsxs)("div",{className:"fab-goo","aria-hidden":"true",children:[b.map(({id:t},n)=>(0,a.jsx)("div",{className:"fab-blob fab-blob-item fab-travel",style:y(n)},t)),(0,a.jsx)("div",{className:"fab-blob fab-blob-main"})]}),(0,a.jsx)("button",{ref:f,type:"button",className:"fab-main","data-testid":"go","aria-label":e?"\u6536\u5408\u65B0\u589E\u9078\u55AE":"\u5C55\u958B\u65B0\u589E\u9078\u55AE","aria-expanded":e,"aria-controls":"fab-actions",onClick:()=>l(t=>!t),children:(0,a.jsx)(h,{size:28,strokeWidth:2.5,"aria-hidden":"true"})}),(0,a.jsx)("ul",{id:"fab-actions",className:"fab-list",inert:!e,children:b.map(({id:t,label:n,Icon:r},z)=>(0,a.jsx)("li",{className:"fab-item fab-travel",style:y(z),children:(0,a.jsxs)("button",{type:"button",className:"fab-action",onClick:()=>w(t),children:[(0,a.jsx)(r,{size:22,strokeWidth:2.1,"aria-hidden":"true"}),(0,a.jsx)("span",{className:"fab-label",children:n})]})},t))})]})}function c(){return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("style",{children:F}),(0,a.jsx)(I,{onSelect:e=>{}})]})}(0,k.createRoot)(document.getElementById("root")).render(x.default.createElement(c));
