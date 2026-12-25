import{a as u,b as x,c as v,d as h}from"./c-57WD6IZV.js";import{b as z}from"./c-57MNAJFG.js";import{a as d,b as g}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var k=r(d(),1),w=r(z(),1);var e=r(d(),1);var a=r(g(),1),y=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",Icon:u},{id:"image",label:"\u52A0\u5165\u5716\u7247",Icon:v},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",Icon:x}],E=`
  body { margin: 0; }

  .stage {
    min-height: 100vh;
    min-height: 100dvh;
    background: radial-gradient(120% 90% at 85% 100%, #edf1f0 0%, #dce3e2 55%, #d0d9d8 100%);
  }

  .fab {
    --ink: #0e3b3a;
    --spring: linear(0, 0.32 12%, 0.72 26%, 0.95 38%, 1.04 50%, 1.035 60%, 1.005 78%, 1);
    --settle: cubic-bezier(0.3, 0, 0.2, 1);
    position: fixed;
    right: calc(32px + env(safe-area-inset-right, 0px));
    bottom: calc(32px + env(safe-area-inset-bottom, 0px));
    z-index: 50;
    width: 64px;
    height: 64px;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }

  .fab button {
    box-sizing: border-box;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 50%;
    font: inherit;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .fab button:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: 4px;
  }

  /* \u4E3B\u6309\u9215 */
  .fab .fab-main {
    position: relative;
    z-index: 2;
    width: 64px;
    height: 64px;
    color: #f3f8f6;
    background: linear-gradient(170deg, #1d5a57 0%, #0e3b3a 58%, #0a302f 100%);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.24),
      inset 0 0 0 1px rgba(255, 255, 255, 0.05),
      0 1px 2px rgba(8, 38, 37, 0.3),
      0 8px 16px -4px rgba(8, 38, 37, 0.28),
      0 22px 36px -12px rgba(8, 38, 37, 0.38);
    transition: transform 260ms var(--settle), filter 200ms ease;
  }

  .fab-main svg {
    display: block;
    transition: transform 480ms var(--spring);
  }

  .fab[data-open="true"] .fab-main svg { transform: rotate(135deg); }

  /* \u52D5\u4F5C\u6E05\u55AE\uFF1A\u6BCF\u9846\u6309\u9215\u90FD\u5F9E\u4E3B\u6309\u9215\u4E2D\u5FC3\u51FA\u767C */
  .fab-list {
    position: absolute;
    inset: 0;
    z-index: 1;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .fab-item {
    position: absolute;
    right: 6px;
    bottom: 6px;
    opacity: 0;
    visibility: hidden;
    transform: translateY(0) scale(0.5);
    transition:
      transform 240ms var(--settle),
      opacity 160ms ease 60ms,
      visibility 0s linear 260ms;
    transition-delay:
      calc(var(--far) * 25ms),
      calc(var(--far) * 25ms + 60ms),
      calc(var(--far) * 25ms + 260ms);
  }

  .fab[data-open="true"] .fab-item {
    opacity: 1;
    visibility: visible;
    transform: translateY(var(--y)) scale(1);
    transition:
      transform 520ms var(--spring),
      opacity 160ms ease,
      visibility 0s;
    transition-delay: calc(var(--near) * 45ms), calc(var(--near) * 45ms), 0s;
  }

  .fab .fab-action {
    position: relative;
    width: 52px;
    height: 52px;
    color: var(--ink);
    background: linear-gradient(180deg, #ffffff, #f4f8f7);
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.9),
      0 0 0 1px rgba(14, 59, 58, 0.06),
      0 2px 4px rgba(14, 59, 58, 0.08),
      0 12px 22px -8px rgba(14, 59, 58, 0.26);
    transition: transform 220ms var(--settle), color 160ms ease;
  }

  .fab-action svg { display: block; }

  .fab-label {
    position: absolute;
    top: 50%;
    right: 100%;
    padding: 10px 16px 10px 12px;
    color: #17403f;
    font-size: 15px;
    font-weight: 500;
    line-height: 1.4;
    letter-spacing: 0.04em;
    white-space: nowrap;
    opacity: 0;
    transform: translate(10px, -50%);
    transition: opacity 90ms ease, transform 160ms ease;
  }

  .fab[data-open="true"] .fab-label {
    opacity: 1;
    transform: translate(0, -50%);
    transition: opacity 220ms ease, transform 360ms var(--settle);
    transition-delay: calc(var(--near) * 45ms + 130ms);
  }

  @media (hover: hover) {
    .fab .fab-main:hover { filter: brightness(1.14); }
    .fab .fab-action:hover {
      transform: scale(1.07);
      color: #f3f8f6;
      background: linear-gradient(170deg, #1d5a57, #0e3b3a);
    }
    .fab .fab-action:hover .fab-label { color: #061f1e; }
  }

  .fab .fab-main:active { transform: scale(0.94); transition-duration: 90ms; }
  .fab .fab-action:active { transform: scale(0.94); transition-duration: 90ms; }

  @media (max-width: 480px) {
    .fab {
      right: calc(20px + env(safe-area-inset-right, 0px));
      bottom: calc(24px + env(safe-area-inset-bottom, 0px));
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fab .fab-item,
    .fab[data-open="true"] .fab-item {
      transform: translateY(var(--y));
      transition: opacity 120ms ease, visibility 120ms;
      transition-delay: 0s;
    }
    .fab .fab-label,
    .fab[data-open="true"] .fab-label {
      transform: translate(0, -50%);
      transition: none;
    }
    .fab-main svg,
    .fab .fab-main,
    .fab .fab-action { transition: none; }
  }
`;function I({onSelect:l}){let[i,o]=(0,e.useState)(!1),b=(0,e.useRef)(null),f=(0,e.useRef)(null);(0,e.useEffect)(()=>{if(!i)return;let t=n=>{b.current?.contains(n.target)||o(!1)},s=n=>{n.key==="Escape"&&(f.current?.focus(),o(!1))};return document.addEventListener("pointerdown",t),document.addEventListener("keydown",s),()=>{document.removeEventListener("pointerdown",t),document.removeEventListener("keydown",s)}},[i]);let N=t=>{f.current?.focus({preventScroll:!0}),o(!1),l?.(t)};return(0,a.jsxs)("div",{className:"fab","data-open":i,ref:b,children:[(0,a.jsx)("button",{ref:f,type:"button",className:"fab-main","data-testid":"go","aria-label":i?"\u6536\u5408\u65B0\u589E\u9078\u9805":"\u5C55\u958B\u65B0\u589E\u9078\u9805","aria-expanded":i,"aria-controls":"fab-actions",onClick:()=>o(t=>!t),children:(0,a.jsx)(h,{size:28,strokeWidth:1.75,"aria-hidden":"true"})}),(0,a.jsx)("ul",{id:"fab-actions",className:"fab-list",inert:!i,children:y.map(({id:t,label:s,Icon:n},m)=>{let p=y.length-1-m;return(0,a.jsx)("li",{className:"fab-item",style:{"--near":p,"--far":m,"--y":`${-(74+p*66)}px`},children:(0,a.jsxs)("button",{type:"button",className:"fab-action",onClick:()=>N(t),children:[(0,a.jsx)(n,{size:22,strokeWidth:1.6,"aria-hidden":"true"}),(0,a.jsx)("span",{className:"fab-label",children:s})]})},t)})})]})}function c({onAction:l}){return(0,a.jsxs)("main",{className:"stage",children:[(0,a.jsx)("style",{children:E}),(0,a.jsx)(I,{onSelect:l})]})}(0,w.createRoot)(document.getElementById("root")).render(k.default.createElement(c));
