import{a as h}from"./c-XKZE3Q3M.js";import{b as w}from"./c-57MNAJFG.js";import{a as m,b as f}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var b=i(m(),1),k=i(w(),1);var t=i(m(),1);var e=i(f(),1),v=5e3,g=20;function N(o){return o.trim()?"\u9019\u662F\u793A\u7BC4\u56DE\u7B54\uFF0C\u5C1A\u672A\u63A5\u4E0A AI \u6A21\u578B\u3002":"\u4F60\u9084\u6C92\u6709\u8F38\u5165\u554F\u984C\uFF0C\u60F3\u554F\u4EC0\u9EBC\u5462\uFF1F"}var z=`
  :root { color-scheme: dark; }
  body { margin: 0; background: #141414; }

  .ask-page {
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 32px 20px;
    background: #141414;
    color: #ededed;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }
  .ask-page *, .ask-page *::before, .ask-page *::after { box-sizing: border-box; }

  .ask-main { width: 100%; max-width: 600px; min-width: 0; }

  .ask-card {
    display: flex;
    flex-direction: column;
    width: 100%;
    margin: 0;
    background: #1e1e1e;
    border: 1px solid #353535;
    border-radius: ${g}px;
    transition: border-color 160ms ease;
  }
  .ask-card:focus-within { border-color: #707070; }
  .ask-card[data-busy="true"] { border-color: #353535; }
  .ask-card[data-busy="true"][data-still="true"] { border-color: #b8b8b8; }

  .ask-input {
    display: block;
    width: 100%;
    min-height: 112px;
    max-height: 40vh;
    field-sizing: content;
    resize: none;
    padding: 18px 20px 8px;
    border: 0;
    outline: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 16px;
    line-height: 1.65;
    transition: color 200ms ease;
  }
  .ask-input::placeholder { color: #969696; opacity: 1; }
  .ask-input:read-only { color: #a8a8a8; }

  .ask-actions { display: flex; justify-content: flex-end; padding: 8px 12px 12px; }

  .ask-go {
    min-width: 88px;
    height: 44px;
    padding: 0 20px;
    border: 0;
    border-radius: 12px;
    background: #ededed;
    color: #171717;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color 160ms ease, color 160ms ease, transform 120ms ease;
  }
  .ask-go:focus-visible { outline: 2px solid #ededed; outline-offset: 2px; }
  .ask-go:active { transform: scale(0.97); }
  .ask-go[aria-disabled="true"] {
    background: #303030;
    color: #b8b8b8;
    cursor: default;
    transform: none;
  }
  @media (hover: hover) {
    .ask-go:not([aria-disabled="true"]):hover { background: #ffffff; }
  }

  /* \u9810\u7559\u9AD8\u5EA6\uFF0C\u56DE\u7B54\u51FA\u73FE\u6642\u8F38\u5165\u6846\u4E0D\u6703\u4F4D\u79FB */
  .ask-result { min-height: 72px; padding: 22px 20px 0; }
  .ask-answer {
    margin: 0;
    font-size: 16px;
    line-height: 1.65;
    overflow-wrap: anywhere;
    animation: ask-in 260ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
  }
  @keyframes ask-in {
    from { opacity: 0; transform: translateY(6px); }
  }

  .ask-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    .ask-answer { animation: none; }
    .ask-card, .ask-input, .ask-go { transition: none; }
    .ask-go:active { transform: none; }
  }
`;function E(){let[o,d]=(0,t.useState)(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);return(0,t.useEffect)(()=>{let a=window.matchMedia("(prefers-reduced-motion: reduce)"),s=()=>d(a.matches);return a.addEventListener("change",s),()=>a.removeEventListener("change",s)},[]),o}function c(){let[o,d]=(0,t.useState)(""),[a,s]=(0,t.useState)(!1),[u,l]=(0,t.useState)(""),n=(0,t.useRef)(null),p=E();(0,t.useEffect)(()=>()=>{clearTimeout(n.current),n.current=null},[]);function x(r){r.preventDefault(),n.current===null&&(l(""),s(!0),n.current=setTimeout(()=>{n.current=null,l(N(o)),s(!1)},v))}function y(r){r.key==="Enter"&&(r.ctrlKey||r.metaKey)&&!r.nativeEvent.isComposing&&(r.preventDefault(),r.currentTarget.form.requestSubmit())}return(0,e.jsxs)("div",{className:"ask-page",children:[(0,e.jsx)("style",{children:z}),(0,e.jsxs)("main",{className:"ask-main",children:[(0,e.jsx)(h,{size:"md",colorVariant:"colorful",theme:"dark",strength:1,borderRadius:g,active:a&&!p,style:{width:"100%"},children:(0,e.jsxs)("form",{className:"ask-card","data-busy":a,"data-still":p,"aria-busy":a,onSubmit:x,children:[(0,e.jsx)("textarea",{className:"ask-input","aria-label":"\u4F60\u7684\u554F\u984C",placeholder:"\u60F3\u554F\u4EC0\u9EBC\uFF1F",rows:3,value:o,readOnly:a,onChange:r=>d(r.target.value),onKeyDown:y}),(0,e.jsx)("div",{className:"ask-actions",children:(0,e.jsx)("button",{className:"ask-go",type:"submit","data-testid":"go","aria-disabled":a,children:a?"\u8655\u7406\u4E2D":"\u9001\u51FA"})})]})}),(0,e.jsxs)("div",{className:"ask-result",role:"status",children:[a&&(0,e.jsx)("span",{className:"ask-sr",children:"\u8655\u7406\u4E2D"}),u&&(0,e.jsx)("p",{className:"ask-answer",children:u})]})]})]})}(0,k.createRoot)(document.getElementById("root")).render(b.default.createElement(c));
