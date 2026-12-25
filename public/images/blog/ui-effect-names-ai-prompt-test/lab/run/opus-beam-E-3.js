import{a as m}from"./c-XKZE3Q3M.js";import{b as y}from"./c-57MNAJFG.js";import{a as u,b as p}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var f=i(u(),1),h=i(y(),1);var s=i(u(),1);var e=i(p(),1),w=5e3;function v(t){return t.trim()?"\u53EF\u4EE5\uFF0C\u5148\u5F9E\u6700\u5C0F\u7684\u4E00\u6B65\u958B\u59CB\u505A\u3002":"\u4F60\u9084\u6C92\u5BEB\u554F\u984C\uFF0C\u60F3\u554F\u4EC0\u9EBC\u90FD\u53EF\u4EE5\u3002"}var N=`
  :root { color-scheme: dark; }

  body {
    margin: 0;
    background: #151617;
  }

  .ask-page {
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    padding: clamp(48px, 24vh, 240px) 20px 48px;
    background: #151617;
    color: #f1f1ef;
    font-family: system-ui, -apple-system, "PingFang TC",
      "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }

  .ask-page *,
  .ask-page *::before,
  .ask-page *::after { box-sizing: border-box; }

  .ask-form {
    width: 100%;
    max-width: 600px;
    margin: 0 auto;
  }

  .ask-label {
    display: block;
    margin: 0 0 16px;
    font-size: 22px;
    font-weight: 600;
    line-height: 1.4;
  }

  .ask-card {
    padding: 8px;
    border: 1px solid #36383a;
    border-radius: 18px;
    background: #1e2021;
    transition: border-color 160ms ease;
  }

  .ask-card:focus-within { border-color: #7b7f82; }
  .ask-card[data-busy="true"] { border-color: #36383a; }

  .ask-input {
    display: block;
    width: 100%;
    min-height: 104px;
    max-height: 40vh;
    padding: 10px 12px;
    border: 0;
    outline: 0;
    resize: none;
    field-sizing: content;
    overflow-y: auto;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 16px;
    line-height: 1.65;
    transition: color 160ms ease;
  }

  .ask-input::placeholder { color: #989c9f; opacity: 1; }
  .ask-input:read-only { color: #a9adaf; cursor: default; }

  .ask-actions {
    display: flex;
    justify-content: flex-end;
  }

  .ask-send {
    min-width: 88px;
    min-height: 44px;
    padding: 0 20px;
    border: 0;
    border-radius: 10px;
    background: #f1f1ef;
    color: #151617;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color 160ms ease, color 160ms ease,
      transform 120ms ease;
  }

  .ask-send:focus-visible {
    outline: 2px solid #f1f1ef;
    outline-offset: 3px;
  }

  .ask-send:active:not([aria-disabled="true"]) { transform: scale(0.97); }

  .ask-send[aria-disabled="true"] {
    background: #323537;
    color: #c3c6c8;
    cursor: default;
  }

  @media (hover: hover) {
    .ask-send:hover:not([aria-disabled="true"]) { background: #d9dad7; }
  }

  .ask-result {
    min-height: 28px;
    margin: 20px 0 0;
    padding: 0 21px;
    font-size: 16px;
    line-height: 28px;
  }

  .ask-answer {
    display: block;
    animation: ask-answer-in 240ms ease-out;
  }

  .ask-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes ask-answer-in {
    from { opacity: 0; transform: translateY(4px); }
  }

  @media (max-width: 400px) {
    .ask-result { padding: 0 4px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .ask-page * { transition: none; }
    .ask-answer { animation: none; }
  }
`;function z(){let[t,d]=(0,s.useState)(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);return(0,s.useEffect)(()=>{let r=window.matchMedia("(prefers-reduced-motion: reduce)"),n=()=>d(r.matches);return r.addEventListener("change",n),()=>r.removeEventListener("change",n)},[]),t}function c(){let[t,d]=(0,s.useState)(""),[r,n]=(0,s.useState)("idle"),[g,k]=(0,s.useState)(""),l=z(),o=r==="processing";(0,s.useEffect)(()=>{if(!o)return;let a=setTimeout(()=>n("done"),w);return()=>clearTimeout(a)},[o]);function b(a){a.preventDefault(),!o&&(k(v(t)),n("processing"))}function x(a){a.key==="Enter"&&(a.ctrlKey||a.metaKey)&&!a.nativeEvent.isComposing&&(a.preventDefault(),a.currentTarget.form.requestSubmit())}return(0,e.jsxs)("main",{className:"ask-page",children:[(0,e.jsx)("style",{children:N}),(0,e.jsxs)("form",{className:"ask-form",onSubmit:b,children:[(0,e.jsx)("label",{className:"ask-label",htmlFor:"question",children:"\u60F3\u554F\u4EC0\u9EBC\uFF1F"}),(0,e.jsx)(m,{size:l?"pulse-inner":"md",colorVariant:"colorful",strength:.7,theme:"dark",borderRadius:18,staticColors:l,active:o,children:(0,e.jsxs)("div",{className:"ask-card","data-busy":o,children:[(0,e.jsx)("textarea",{id:"question",className:"ask-input",rows:4,placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C",value:t,readOnly:o,onChange:a=>d(a.target.value),onKeyDown:x}),(0,e.jsx)("div",{className:"ask-actions",children:(0,e.jsx)("button",{type:"submit",className:"ask-send","data-testid":"go","aria-disabled":o,children:o?"\u8655\u7406\u4E2D":"\u9001\u51FA"})})]})}),(0,e.jsxs)("div",{className:"ask-result",role:"status",children:[o&&(0,e.jsx)("span",{className:"ask-sr-only",children:"\u8655\u7406\u4E2D"}),r==="done"&&(0,e.jsx)("span",{className:"ask-answer",children:g})]})]})]})}(0,h.createRoot)(document.getElementById("root")).render(f.default.createElement(c));
