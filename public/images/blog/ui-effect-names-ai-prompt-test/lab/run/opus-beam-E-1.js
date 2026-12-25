import{a as b}from"./c-XKZE3Q3M.js";import{b as v}from"./c-57MNAJFG.js";import{a as p,b as f}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var g=r(p(),1),k=r(v(),1);var a=r(p(),1);var e=r(f(),1),N=5e3,S=n=>n.trim()?"\u9019\u662F\u793A\u7BC4\u56DE\u7B54\uFF0C\u4E32\u63A5\u6A21\u578B\u5F8C\u6703\u986F\u793A\u771F\u6B63\u7684\u5167\u5BB9\u3002":"\u4F60\u9084\u6C92\u6709\u8F38\u5165\u554F\u984C\uFF0C\u5BEB\u4E0B\u60F3\u554F\u7684\u4E8B\u518D\u8A66\u4E00\u6B21\u5427\u3002",E=`
  *, *::before, *::after { box-sizing: border-box; }

  body {
    margin: 0;
    background: #131416;
  }

  .ask-page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 32px 20px;
    color: #ececee;
    color-scheme: dark;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }

  .ask-form {
    width: 100%;
    max-width: 600px;
    margin: 0;
  }

  .ask-card {
    display: flex;
    flex-direction: column;
    background: #1d1e21;
    border: 1px solid #36383d;
    border-radius: 20px;
    transition: border-color 160ms ease;
  }

  .ask-card:focus-within { border-color: #74777f; }
  .ask-card[data-busy="true"] { border-color: #2b2d31; }

  .ask-input {
    display: block;
    width: 100%;
    min-height: 112px;
    max-height: 40vh;
    field-sizing: content;
    padding: 20px 20px 8px;
    border: 0;
    outline: 0;
    resize: none;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 16px;
    line-height: 1.65;
    transition: color 200ms ease;
  }

  .ask-input::placeholder { color: #969aa3; opacity: 1; }
  .ask-input:read-only { color: #a5a8b0; }

  .ask-actions {
    display: flex;
    justify-content: flex-end;
    padding: 8px 12px 12px;
  }

  .ask-button {
    min-width: 92px;
    min-height: 44px;
    padding: 0 20px;
    border: 0;
    border-radius: 10px;
    background: #ececee;
    color: #17181a;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 160ms ease, color 160ms ease, transform 120ms ease;
  }

  .ask-button:hover { background: #ffffff; }
  .ask-button:active { transform: scale(0.97); }
  .ask-button:focus-visible { outline: 2px solid #ececee; outline-offset: 3px; }

  .ask-button[aria-disabled="true"] {
    background: #2d2f34;
    color: #b4b7be;
    cursor: default;
    transform: none;
  }

  /* \u9810\u7559\u9AD8\u5EA6\uFF0C\u56DE\u7B54\u51FA\u73FE\u6642\u8F38\u5165\u6846\u4E0D\u6703\u8DF3\u52D5 */
  .ask-result {
    min-height: 56px;
    padding: 20px 21px 0;
    font-size: 16px;
    line-height: 1.65;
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
    .ask-button:active { transform: none; }
  }
`,h="(prefers-reduced-motion: reduce)";function z(n){let s=window.matchMedia(h);return s.addEventListener("change",n),()=>s.removeEventListener("change",n)}var M=()=>window.matchMedia(h).matches;function i(){let[n,s]=(0,a.useState)(""),[d,c]=(0,a.useState)("idle"),[x,u]=(0,a.useState)(""),m=(0,a.useRef)(""),l=(0,a.useSyncExternalStore)(z,M),o=d==="processing";(0,a.useEffect)(()=>{if(!o)return;let t=setTimeout(()=>{u(S(m.current)),c("done")},N);return()=>clearTimeout(t)},[o]);function y(t){t.preventDefault(),!o&&(m.current=n,u(""),c("processing"))}function w(t){t.key==="Enter"&&(t.metaKey||t.ctrlKey)&&!t.nativeEvent.isComposing&&(t.preventDefault(),t.currentTarget.form.requestSubmit())}return(0,e.jsxs)("main",{className:"ask-page",children:[(0,e.jsx)("style",{children:E}),(0,e.jsxs)("form",{className:"ask-form",onSubmit:y,"aria-busy":o,children:[(0,e.jsx)(b,{size:l?"pulse-inner":"md",colorVariant:"colorful",theme:"dark",strength:.7,borderRadius:20,staticColors:l,active:o,children:(0,e.jsxs)("div",{className:"ask-card","data-busy":o,children:[(0,e.jsx)("textarea",{className:"ask-input","aria-label":"\u4F60\u7684\u554F\u984C",placeholder:"\u60F3\u554F\u4EC0\u9EBC\uFF1F",rows:3,value:n,readOnly:o,onChange:t=>s(t.target.value),onKeyDown:w}),(0,e.jsx)("div",{className:"ask-actions",children:(0,e.jsx)("button",{type:"submit",className:"ask-button","data-testid":"go","aria-disabled":o,children:o?"\u8655\u7406\u4E2D":"\u9001\u51FA"})})]})}),(0,e.jsxs)("div",{className:"ask-result",role:"status",children:[o&&(0,e.jsx)("span",{className:"ask-sr",children:"\u6B63\u5728\u8655\u7406\u4F60\u7684\u554F\u984C"}),d==="done"&&(0,e.jsx)("p",{className:"ask-answer",children:x})]})]})]})}(0,k.createRoot)(document.getElementById("root")).render(g.default.createElement(i));
