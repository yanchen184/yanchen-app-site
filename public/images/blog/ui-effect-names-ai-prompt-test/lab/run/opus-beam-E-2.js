import{a as h}from"./c-XKZE3Q3M.js";import{b as v}from"./c-57MNAJFG.js";import{a as p,b as f}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var k=i(p(),1),g=i(v(),1);var a=i(p(),1);var e=i(f(),1),N=5e3,b="(prefers-reduced-motion: reduce)";function E(o){return o.trim()?"\u9019\u662F\u793A\u7BC4\u56DE\u7B54\uFF1A\u5DF2\u6536\u5230\u4F60\u7684\u554F\u984C\uFF0C\u63A5\u4E0A\u6A21\u578B\u5F8C\u6703\u986F\u793A\u771F\u6B63\u7684\u5167\u5BB9\u3002":"\u4F60\u9084\u6C92\u5BEB\u4E0B\u554F\u984C\uFF0C\u60F3\u5230\u4EC0\u9EBC\u90FD\u53EF\u4EE5\u76F4\u63A5\u554F\u6211\u3002"}var S=`
  :root { color-scheme: dark; }

  body {
    margin: 0;
    background: #131315;
  }

  .ask,
  .ask * { box-sizing: border-box; }

  .ask {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 40px 20px;
    color: #ededf0;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }

  .ask-inner {
    width: 100%;
    max-width: 600px;
  }

  .ask-label {
    display: block;
    margin: 0 0 20px;
    font-size: 26px;
    font-weight: 600;
    line-height: 1.35;
  }

  .ask-card {
    padding: 8px;
    background: #1c1c1f;
    border: 1px solid #34343a;
    border-radius: 20px;
    transition: border-color 160ms ease;
  }

  .ask-card:focus-within { border-color: #6c6c76; }

  .ask-input {
    display: block;
    width: 100%;
    height: 112px;
    padding: 12px;
    resize: none;
    border: 0;
    outline: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 16px;
    line-height: 1.6;
    transition: color 200ms ease;
  }

  .ask-input::placeholder {
    color: #92929c;
    opacity: 1;
  }

  .ask-input:read-only { color: #a5a5ae; }

  .ask-actions {
    display: flex;
    justify-content: flex-end;
  }

  .ask-button {
    min-width: 96px;
    height: 44px;
    padding: 0 20px;
    border: 0;
    border-radius: 12px;
    background: #ededf0;
    color: #17171a;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 160ms ease, color 160ms ease, transform 120ms ease;
  }

  .ask-button:focus-visible {
    outline: 2px solid #ededf0;
    outline-offset: 2px;
  }

  .ask-button[aria-disabled="true"] {
    background: #2b2b30;
    color: #b4b4bd;
    cursor: default;
  }

  .ask-button:not([aria-disabled="true"]):active { transform: scale(0.97); }

  @media (hover: hover) {
    .ask-button:not([aria-disabled="true"]):hover { background: #ffffff; }
  }

  /* \u9810\u7559\u9AD8\u5EA6\uFF0C\u56DE\u7B54\u51FA\u73FE\u6642\u7248\u9762\u4E0D\u6703\u8DF3\u52D5 */
  .ask-result {
    min-height: 56px;
    margin-top: 24px;
    padding: 0 4px;
    font-size: 16px;
    line-height: 1.7;
  }

  .ask-answer {
    margin: 0;
    animation: ask-in 260ms ease-out;
  }

  .ask-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes ask-in {
    from { opacity: 0; transform: translateY(4px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .ask-answer { animation: none; }
    .ask-card, .ask-input, .ask-button { transition: none; }
    .ask-button:not([aria-disabled="true"]):active { transform: none; }
  }
`;function C(){let[o,d]=(0,a.useState)(()=>window.matchMedia(b).matches);return(0,a.useEffect)(()=>{let s=window.matchMedia(b),r=()=>d(s.matches);return s.addEventListener("change",r),()=>s.removeEventListener("change",r)},[]),o}function c(){let[o,d]=(0,a.useState)(""),[s,r]=(0,a.useState)(""),[n,l]=(0,a.useState)(!1),u=(0,a.useRef)(null),m=C();(0,a.useEffect)(()=>()=>clearTimeout(u.current),[]);function x(t){t.preventDefault(),!n&&(r(""),l(!0),u.current=setTimeout(()=>{r(E(o)),l(!1)},N))}function y(t){let w=t.nativeEvent.isComposing||t.keyCode===229;t.key==="Enter"&&!t.shiftKey&&!w&&(t.preventDefault(),t.repeat||t.currentTarget.form.requestSubmit())}return(0,e.jsxs)("main",{className:"ask",children:[(0,e.jsx)("style",{children:S}),(0,e.jsxs)("div",{className:"ask-inner",children:[(0,e.jsxs)("form",{onSubmit:x,children:[(0,e.jsx)("label",{className:"ask-label",htmlFor:"question",children:"\u60F3\u554F\u4EC0\u9EBC\uFF1F"}),(0,e.jsx)(h,{size:m?"pulse-inner":"md",colorVariant:"colorful",strength:.7,theme:"dark",borderRadius:20,staticColors:m,active:n,children:(0,e.jsxs)("div",{className:"ask-card",children:[(0,e.jsx)("textarea",{id:"question",className:"ask-input",placeholder:"\u5BEB\u4E0B\u4F60\u7684\u554F\u984C\uFF0CShift + Enter \u63DB\u884C",value:o,readOnly:n,onChange:t=>d(t.target.value),onKeyDown:y}),(0,e.jsx)("div",{className:"ask-actions",children:(0,e.jsx)("button",{type:"submit",className:"ask-button","data-testid":"go","aria-disabled":n,children:n?"\u8655\u7406\u4E2D":"\u9001\u51FA"})})]})})]}),(0,e.jsxs)("div",{className:"ask-result",role:"status",children:[n&&(0,e.jsx)("span",{className:"ask-sr",children:"\u8655\u7406\u4E2D"}),s&&(0,e.jsx)("p",{className:"ask-answer",children:s})]})]})]})}(0,g.createRoot)(document.getElementById("root")).render(k.default.createElement(c));
