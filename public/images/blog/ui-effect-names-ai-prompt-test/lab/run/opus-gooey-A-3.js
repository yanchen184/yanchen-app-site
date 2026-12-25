import{a as u,b as x,c as v,d as h}from"./c-57WD6IZV.js";import{b as N}from"./c-57MNAJFG.js";import{a as d,b as g}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var k=i(d(),1),y=i(N(),1);var t=i(d(),1);var a=i(g(),1),A=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",Icon:u},{id:"image",label:"\u52A0\u5165\u5716\u7247",Icon:v},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",Icon:x}],P=`
:root { color-scheme: light; }
body { margin: 0; background: #e6eae9; }

.fab {
  --ink: #12332d;
  --ink-hover: #1a443c;
  --surface: #fbfdfc;
  --size: 64px;
  --item: 52px;
  --gap: 14px;
  --offset: 18px;
  --spring: linear(0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%,
    0.938 16.7%, 1.017, 1.067, 1.089 24.3%, 1.084 27.4%, 1.012 38.8%,
    0.995 45.4%, 0.993 52%, 1);
  --exit: cubic-bezier(0.4, 0, 0.7, 0.2);

  position: fixed;
  right: calc(32px + env(safe-area-inset-right, 0px));
  bottom: calc(32px + env(safe-area-inset-bottom, 0px));
  z-index: 50;
  width: var(--size);
  height: var(--size);
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
}

.fab *, .fab *::before { box-sizing: border-box; }

.fab button {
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
.fab-toggle {
  position: relative;
  z-index: 1;
  width: var(--size);
  height: var(--size);
  color: #f1f7f4;
  background: var(--ink);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.2),
    inset 0 -10px 18px rgb(0 0 0 / 0.2),
    0 1px 2px rgb(10 34 29 / 0.3),
    0 6px 12px -3px rgb(10 34 29 / 0.26),
    0 20px 32px -10px rgb(10 34 29 / 0.38);
  transition:
    transform 500ms var(--spring),
    background-color 200ms ease,
    box-shadow 300ms ease;
}

.fab-toggle svg { transition: transform 620ms var(--spring); }

.fab[data-open="true"] .fab-toggle {
  transform: scale(0.9);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.14),
    inset 0 -8px 14px rgb(0 0 0 / 0.2),
    0 1px 2px rgb(10 34 29 / 0.3),
    0 4px 8px -2px rgb(10 34 29 / 0.24),
    0 10px 18px -8px rgb(10 34 29 / 0.3);
}

.fab[data-open="true"] .fab-toggle svg { transform: rotate(135deg); }

/* \u52D5\u4F5C\u6E05\u55AE */
.fab-list {
  position: absolute;
  right: calc((var(--size) - var(--item)) / 2);
  bottom: calc(100% + var(--offset));
  display: flex;
  flex-direction: column-reverse;
  gap: var(--gap);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* \u6536\u5408\u6642\uFF0C\u6BCF\u9846\u90FD\u85CF\u5728\u4E3B\u6309\u9215\u6B63\u5F8C\u65B9 */
.fab-item {
  width: var(--item);
  height: var(--item);
  opacity: 0;
  transform:
    translateY(calc(
      var(--size) / 2 + var(--offset) + var(--item) / 2
      + var(--i) * (var(--item) + var(--gap))
    ))
    scale(0.5);
  transition:
    transform 220ms var(--exit),
    opacity 140ms ease 80ms;
  transition-delay: calc((2 - var(--i)) * 25ms), calc(80ms + (2 - var(--i)) * 25ms);
}

.fab[data-open="true"] .fab-item {
  opacity: 1;
  transform: none;
  transition:
    transform 640ms var(--spring),
    opacity 160ms ease;
  transition-delay: calc(var(--i) * 45ms);
}

/* \u88AB\u9078\u4E2D\u7684\u90A3\u9846\u539F\u5730\u653E\u5927\u6DE1\u51FA\uFF0C\u4F5C\u70BA\u78BA\u8A8D\u56DE\u994B */
.fab[data-open="false"] .fab-item[data-picked="true"] {
  transform: scale(1.35);
  transition: transform 320ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 280ms ease;
  transition-delay: 0ms;
}

.fab .fab-action {
  position: relative;
  width: 100%;
  height: 100%;
  color: var(--ink);
  background: var(--surface);
  box-shadow:
    inset 0 1px 0 #fff,
    0 0 0 1px rgb(18 51 45 / 0.06),
    0 1px 2px rgb(18 51 45 / 0.12),
    0 10px 20px -6px rgb(18 51 45 / 0.24);
  transition:
    transform 400ms var(--spring),
    color 160ms ease,
    background-color 160ms ease;
}

.fab-item[data-picked="true"] .fab-action {
  color: #f1f7f4;
  background: var(--ink);
}

/* \u53F3\u5074 padding \u88DC\u6EFF\u9593\u9699\uFF0C\u8B93\u6A19\u7C64\u5230\u5713\u9215\u90FD\u80FD\u9EDE */
.fab-label {
  position: absolute;
  top: 50%;
  right: 100%;
  padding-right: 12px;
  white-space: nowrap;
  opacity: 0;
  transform: translate(10px, -50%);
  transition: opacity 80ms ease, transform 120ms ease;
}

.fab-label > span {
  display: block;
  padding: 7px 13px;
  border-radius: 10px;
  color: var(--ink);
  background: var(--surface);
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  letter-spacing: 0.03em;
  box-shadow:
    0 0 0 1px rgb(18 51 45 / 0.05),
    0 6px 14px -5px rgb(18 51 45 / 0.2);
}

.fab[data-open="true"] .fab-label {
  opacity: 1;
  transform: translate(0, -50%);
  transition:
    opacity 220ms ease,
    transform 420ms cubic-bezier(0.2, 0.8, 0.2, 1);
  transition-delay: calc(110ms + var(--i) * 45ms);
}

@media (hover: hover) {
  .fab-toggle:hover { background: var(--ink-hover); }
  .fab .fab-action:hover {
    color: #f1f7f4;
    background: var(--ink);
    transform: scale(1.06);
  }
}

.fab .fab-toggle:active { transform: scale(0.86); transition-duration: 120ms; }
.fab .fab-action:active { transform: scale(0.94); transition-duration: 120ms; }

@media (max-width: 480px) {
  .fab {
    right: calc(20px + env(safe-area-inset-right, 0px));
    bottom: calc(20px + env(safe-area-inset-bottom, 0px));
  }
}

@media (prefers-reduced-motion: reduce) {
  .fab .fab-item,
  .fab .fab-item[data-picked="true"],
  .fab .fab-label {
    transition: opacity 120ms linear !important;
    transition-delay: 0ms !important;
  }
  .fab .fab-item,
  .fab[data-open="false"] .fab-item[data-picked="true"] { transform: none; }
  .fab .fab-label { transform: translate(0, -50%); }
  .fab .fab-toggle,
  .fab .fab-toggle svg,
  .fab .fab-action { transition: none; }
}
`;function I({onAction:b}){let[r,n]=(0,t.useState)(!1),[f,c]=(0,t.useState)(null),m=(0,t.useRef)(null),l=(0,t.useRef)(null);(0,t.useEffect)(()=>{if(!r)return;let e=o=>{m.current?.contains(o.target)||n(!1)},s=o=>{o.key==="Escape"&&(l.current?.focus(),n(!1))};return document.addEventListener("pointerdown",e),document.addEventListener("keydown",s),()=>{document.removeEventListener("pointerdown",e),document.removeEventListener("keydown",s)}},[r]),(0,t.useEffect)(()=>{if(!f)return;let e=setTimeout(()=>c(null),360);return()=>clearTimeout(e)},[f]);let w=()=>{c(null),n(e=>!e)},z=e=>{l.current?.focus({preventScroll:!0}),c(e),n(!1),b?.(e)};return(0,a.jsxs)("div",{className:"fab",ref:m,"data-open":r,children:[(0,a.jsx)("button",{ref:l,type:"button",className:"fab-toggle","data-testid":"go","aria-label":"\u65B0\u589E\u9805\u76EE","aria-expanded":r,"aria-controls":"fab-actions",onClick:w,children:(0,a.jsx)(h,{size:28,strokeWidth:1.75,"aria-hidden":"true"})}),(0,a.jsx)("ul",{className:"fab-list",id:"fab-actions",inert:!r,children:A.map(({id:e,label:s,Icon:o},E)=>(0,a.jsx)("li",{className:"fab-item","data-picked":f===e,style:{"--i":E},children:(0,a.jsxs)("button",{type:"button",className:"fab-action",onClick:()=>z(e),children:[(0,a.jsx)(o,{size:21,strokeWidth:1.75,"aria-hidden":"true"}),(0,a.jsx)("span",{className:"fab-label",children:(0,a.jsx)("span",{children:s})})]})},e))})]})}function p(){return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("style",{children:P}),(0,a.jsx)(I,{onAction:r=>{}})]})}(0,y.createRoot)(document.getElementById("root")).render(k.default.createElement(p));
