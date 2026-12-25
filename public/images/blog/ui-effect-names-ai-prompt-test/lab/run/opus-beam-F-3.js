import{a as f}from"./c-XKZE3Q3M.js";import{b as y}from"./c-57MNAJFG.js";import{a as l,b as m}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var g=r(l(),1),b=r(y(),1);var t=r(l(),1);var e=r(m(),1),v=5e3,w=`
  :root { color-scheme: dark; }
  body { margin: 0; background: #111213; }

  .ask-page {
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    align-content: center;
    padding: 32px 20px;
    background: #111213;
    color: #ececea;
    font-family: system-ui, -apple-system, "Segoe UI", "PingFang TC",
      "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }
  .ask-page *, .ask-page *::before, .ask-page *::after { box-sizing: border-box; }

  .ask-column { width: 100%; max-width: 600px; margin: 0 auto; }

  .ask-title {
    display: block;
    margin: 0 0 16px;
    font-size: 22px;
    line-height: 1.4;
    font-weight: 600;
  }

  .ask-box {
    display: flex;
    flex-direction: column;
    border: 1px solid #343638;
    border-radius: 18px;
    background: #1b1c1e;
    transition: border-color 160ms ease;
  }
  .ask-box:focus-within { border-color: #75797d; }
  .ask-box[data-busy="true"] { border-color: #343638; }

  .ask-input {
    display: block;
    width: 100%;
    min-height: 116px;
    padding: 18px 18px 8px;
    border: 0;
    border-radius: 18px 18px 0 0;
    outline: none;
    resize: none;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 16px;
    line-height: 1.6;
    transition: color 160ms ease;
  }
  .ask-input::placeholder { color: #92969a; opacity: 1; }
  .ask-input:read-only { color: #a9adb0; }

  .ask-actions { display: flex; justify-content: flex-end; padding: 8px 12px 12px; }

  .ask-send {
    min-height: 44px;
    padding: 0 20px;
    border: 0;
    border-radius: 10px;
    background: #ececea;
    color: #151617;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 160ms ease, color 160ms ease, transform 120ms ease;
  }
  .ask-send:focus-visible { outline: 2px solid #ececea; outline-offset: 2px; }
  .ask-send:active:not([aria-disabled="true"]) { transform: scale(0.97); }
  .ask-send[aria-disabled="true"] {
    background: #2c2e30;
    color: #a0a4a7;
    cursor: default;
  }
  @media (hover: hover) {
    .ask-send:hover:not([aria-disabled="true"]) { background: #fff; }
  }

  .ask-result {
    min-height: 28px;
    margin-top: 20px;
    padding: 0 19px;
    font-size: 16px;
    line-height: 28px;
  }
  .ask-result p { margin: 0; animation: ask-in 220ms ease-out; }
  .ask-pending { color: #a0a4a7; }

  @keyframes ask-in { from { opacity: 0; transform: translateY(4px); } }

  @media (prefers-reduced-motion: reduce) {
    .ask-page *, .ask-page *::before, .ask-page *::after {
      animation: none !important;
      transition: none !important;
    }
  }
`;function N(){let[n,c]=(0,t.useState)(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);return(0,t.useEffect)(()=>{let s=window.matchMedia("(prefers-reduced-motion: reduce)"),i=d=>c(d.matches);return s.addEventListener("change",i),()=>s.removeEventListener("change",i)},[]),n}function S(n){return n.trim()?"\u9019\u662F\u793A\u7BC4\u56DE\u7B54\uFF1A\u5148\u5F9E\u6700\u5C0F\u7684\u4E00\u6B65\u958B\u59CB\u3002":"\u4F60\u9084\u6C92\u5BEB\u4E0B\u554F\u984C\uFF0C\u60F3\u5230\u4EC0\u9EBC\u90FD\u53EF\u4EE5\u554F\u3002"}function p(){let[n,c]=(0,t.useState)(""),[s,i]=(0,t.useState)(""),[d,u]=(0,t.useState)("idle"),k=N(),o=d==="processing";(0,t.useEffect)(()=>{if(!o)return;let a=setTimeout(()=>u("done"),v);return()=>clearTimeout(a)},[o]);function h(a){a.preventDefault(),!o&&(i(n),u("processing"))}function x(a){a.key==="Enter"&&(a.ctrlKey||a.metaKey)&&!a.nativeEvent.isComposing&&(a.preventDefault(),a.currentTarget.form.requestSubmit())}return(0,e.jsxs)("main",{className:"ask-page",children:[(0,e.jsx)("style",{children:w}),(0,e.jsxs)("div",{className:"ask-column",children:[(0,e.jsx)("label",{className:"ask-title",htmlFor:"question",children:"\u60F3\u554F\u4EC0\u9EBC\uFF1F"}),(0,e.jsx)(f,{size:"line",theme:"dark",active:o&&!k,children:(0,e.jsxs)("form",{className:"ask-box","data-busy":o,"aria-busy":o,onSubmit:h,children:[(0,e.jsx)("textarea",{id:"question",className:"ask-input",rows:3,placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C",value:n,readOnly:o,onChange:a=>c(a.target.value),onKeyDown:x}),(0,e.jsx)("div",{className:"ask-actions",children:(0,e.jsx)("button",{type:"submit",className:"ask-send","data-testid":"go","aria-disabled":o,children:"\u9001\u51FA"})})]})}),(0,e.jsxs)("div",{className:"ask-result",role:"status",children:[o&&(0,e.jsx)("p",{className:"ask-pending",children:"\u8655\u7406\u4E2D\u2026"},"pending"),d==="done"&&(0,e.jsx)("p",{children:S(s)},"answer")]})]})]})}(0,b.createRoot)(document.getElementById("root")).render(g.default.createElement(p));
