import{b as v}from"./c-57MNAJFG.js";import{a as m,b as g}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var u=o(m(),1),b=o(v(),1);var a=o(m(),1),t=o(g(),1),x=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M13.5 3.5H7.25A1.75 1.75 0 0 0 5.5 5.25v13.5c0 .97.78 1.75 1.75 1.75h9.5a1.75 1.75 0 0 0 1.75-1.75V8.5z"}),(0,t.jsx)("path",{d:"M13.5 3.5v5h5"}),(0,t.jsx)("path",{d:"M12 11.75v5.5M9.25 14.5h5.5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("rect",{x:"3.5",y:"4.5",width:"17",height:"15",rx:"2.25"}),(0,t.jsx)("circle",{cx:"8.75",cy:"9.5",r:"1.5"}),(0,t.jsx)("path",{d:"m4 17 4.4-4.1a1.5 1.5 0 0 1 2 0l2.6 2.4 1.9-1.8a1.5 1.5 0 0 1 2.05 0l3.3 3.1"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M3.5 17.75V6.25c0-.97.78-1.75 1.75-1.75h3.7c.5 0 .97.21 1.3.58L11.75 7h7c.97 0 1.75.78 1.75 1.75v9c0 .97-.78 1.75-1.75 1.75H5.25a1.75 1.75 0 0 1-1.75-1.75Z"}),(0,t.jsx)("path",{d:"M12 10.5V16M9.25 13.25h5.5"})]})}],y=`
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    background: #e8ebe8;
    color: #14261f;
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei UI", "Microsoft JhengHei", system-ui, sans-serif;
  }

  .fab {
    --size: 64px;
    --item: 52px;
    --gap: 14px;
    --spring: cubic-bezier(.22, 1.28, .36, 1);
    --out: cubic-bezier(.4, 0, .2, 1);
    position: fixed;
    right: calc(28px + env(safe-area-inset-right));
    bottom: calc(28px + env(safe-area-inset-bottom));
    width: var(--size);
    height: var(--size);
    z-index: 10;
  }

  .fab button {
    appearance: none;
    border: 0;
    margin: 0;
    padding: 0;
    font: inherit;
    cursor: pointer;
    border-radius: 50%;
    display: grid;
    place-items: center;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }

  .fab button:focus-visible {
    outline: 2px solid #17624c;
    outline-offset: 4px;
  }

  .fab svg {
    display: block;
    fill: none;
    stroke: currentColor;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* \u4E3B\u6309\u9215 */
  .fab .trigger {
    position: relative;
    z-index: 1;
    width: 100%;
    height: 100%;
    color: #f3f7f3;
    background: linear-gradient(170deg, #24594a, #103328 72%);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / .22),
      inset 0 -1px 0 rgb(0 0 0 / .28),
      0 1px 2px rgb(12 38 29 / .3),
      0 6px 12px -2px rgb(12 38 29 / .24),
      0 18px 32px -8px rgb(12 38 29 / .38);
    transition: transform .3s var(--out), filter .25s;
  }

  .trigger svg {
    stroke-width: 1.75;
    transition: transform .5s var(--spring);
  }

  .fab[data-open="true"] .trigger svg { transform: rotate(135deg); }
  .fab .trigger:active { transform: scale(.94); transition-duration: .1s; }

  /* \u52D5\u4F5C\u6309\u9215 */
  .actions {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .actions li {
    --step: calc((var(--item) + var(--gap)) * var(--i));
    position: absolute;
    right: calc((var(--size) - var(--item)) / 2);
    bottom: calc(var(--size) + 18px + var(--step));
    width: var(--item);
    height: var(--item);
    opacity: 0;
    visibility: hidden;
    transform: translateY(calc(var(--item) + 24px + var(--step))) scale(.5);
    transition:
      transform .28s var(--out),
      opacity .18s ease .06s,
      visibility 0s .3s;
  }

  .fab[data-open="true"] .actions li {
    opacity: 1;
    visibility: visible;
    transform: none;
    transition:
      transform .5s var(--spring) calc(var(--i) * 45ms),
      opacity .2s ease calc(var(--i) * 45ms),
      visibility 0s;
  }

  .fab .action {
    position: relative;
    width: 100%;
    height: 100%;
    color: #1b4a3c;
    background: linear-gradient(180deg, #fff, #f6f8f5);
    box-shadow:
      inset 0 0 0 1px rgb(255 255 255 / .9),
      0 0 0 1px rgb(20 38 31 / .05),
      0 1px 2px rgb(20 38 31 / .1),
      0 8px 18px -4px rgb(20 38 31 / .2);
    transition: transform .25s var(--out), color .2s, background-color .2s;
  }

  .action svg { stroke-width: 1.5; }
  .fab .action:active { transform: scale(.93); transition-duration: .1s; }

  .label {
    position: absolute;
    right: 100%;
    top: 0;
    height: 100%;
    display: flex;
    align-items: center;
    padding: 0 16px 0 20px;
    white-space: nowrap;
    font-size: 15px;
    font-weight: 500;
    letter-spacing: .04em;
    color: #14261f;
    opacity: 0;
    transform: translateX(10px);
    transition: opacity .1s, transform .2s var(--out);
  }

  .fab[data-open="true"] .label {
    opacity: 1;
    transform: none;
    transition:
      opacity .25s ease calc(120ms + var(--i) * 45ms),
      transform .4s var(--out) calc(120ms + var(--i) * 45ms);
  }

  @media (hover: hover) {
    .fab .trigger:hover { filter: brightness(1.14); }
    .fab .action:hover { color: #f3f7f3; background: #1b4a3c; }
  }

  /* \u9078\u53D6\u56DE\u994B */
  .status {
    position: fixed;
    left: calc(28px + env(safe-area-inset-left));
    bottom: calc(28px + env(safe-area-inset-bottom));
    height: 64px;
    display: flex;
    align-items: center;
    margin: 0;
    font-size: 15px;
    letter-spacing: .04em;
    color: #40544b;
  }

  .status span { animation: status-in .35s ease both; }

  @keyframes status-in {
    from { opacity: 0; transform: translateY(6px); }
  }

  @media (max-width: 480px) {
    .fab { right: calc(20px + env(safe-area-inset-right)); bottom: calc(20px + env(safe-area-inset-bottom)); }
    .status { left: calc(20px + env(safe-area-inset-left)); bottom: calc(20px + env(safe-area-inset-bottom)); }
  }

  @media (prefers-reduced-motion: reduce) {
    .fab *, .fab[data-open="true"] * { transition-duration: .01ms !important; transition-delay: 0s !important; }
    .status span { animation: none; }
  }
`;function w({actions:r,onSelect:s}){let[i,n]=(0,a.useState)(!1),d=(0,a.useRef)(null),l=(0,a.useRef)(null);(0,a.useEffect)(()=>{if(!i)return;let e=p=>{d.current?.contains(p.target)||n(!1)},c=p=>{p.key==="Escape"&&(l.current?.focus(),n(!1))};return document.addEventListener("pointerdown",e),document.addEventListener("keydown",c),()=>{document.removeEventListener("pointerdown",e),document.removeEventListener("keydown",c)}},[i]);let h=e=>{l.current?.focus({preventScroll:!0}),n(!1),s(e)};return(0,t.jsxs)("div",{className:"fab",ref:d,"data-open":i,children:[(0,t.jsx)("button",{ref:l,type:"button",className:"trigger","data-testid":"go","aria-label":i?"\u6536\u5408\u65B0\u589E\u9078\u55AE":"\u5C55\u958B\u65B0\u589E\u9078\u55AE","aria-expanded":i,"aria-controls":"fab-actions",onClick:()=>n(e=>!e),children:(0,t.jsx)("svg",{width:"28",height:"28",viewBox:"0 0 28 28","aria-hidden":"true",children:(0,t.jsx)("path",{d:"M14 5.5v17M5.5 14h17"})})}),(0,t.jsx)("ul",{className:"actions",id:"fab-actions",inert:!i,children:r.map((e,c)=>(0,t.jsx)("li",{style:{"--i":c},children:(0,t.jsxs)("button",{type:"button",className:"action",onClick:()=>h(e),children:[(0,t.jsx)("svg",{width:"24",height:"24",viewBox:"0 0 24 24","aria-hidden":"true",children:e.icon}),(0,t.jsx)("span",{className:"label",children:e.label})]})},e.id))})]})}function f(){let[r,s]=(0,a.useState)(null);(0,a.useEffect)(()=>{if(!r)return;let n=setTimeout(()=>s(null),2400);return()=>clearTimeout(n)},[r]);let i=n=>{s({key:Date.now(),text:`\u5DF2\u9078\u64C7\u300C${n.label}\u300D`})};return(0,t.jsxs)("main",{className:"page",children:[(0,t.jsx)("style",{children:y}),(0,t.jsx)("p",{className:"status",role:"status",children:r&&(0,t.jsx)("span",{children:r.text},r.key)}),(0,t.jsx)(w,{actions:x,onSelect:i})]})}(0,b.createRoot)(document.getElementById("root")).render(u.default.createElement(f));
