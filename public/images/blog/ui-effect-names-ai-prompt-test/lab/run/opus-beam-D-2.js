import{a as h}from"./c-XKZE3Q3M.js";import{b as x}from"./c-57MNAJFG.js";import{a as u,b as f}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var g=r(u(),1),k=r(x(),1);var s=r(u(),1);var e=r(f(),1),w=5e3,y=t=>t.trim()?"\u6536\u5230\u4F60\u7684\u554F\u984C\uFF0C\u9019\u662F\u4E00\u5247\u793A\u7BC4\u56DE\u7B54\u3002":"\u4F60\u9084\u6C92\u5BEB\u4E0B\u554F\u984C\uFF0C\u60F3\u5230\u4EC0\u9EBC\u90FD\u53EF\u4EE5\u554F\u3002",b="(prefers-reduced-motion: reduce)",v=t=>{let n=window.matchMedia(b);return n.addEventListener("change",t),()=>n.removeEventListener("change",t)},N=()=>window.matchMedia(b).matches,S=`
  :root { color-scheme: dark; }

  body {
    margin: 0;
    background: #121213;
  }

  .ask-page {
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 32px 20px;
    color: #ededee;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }

  .ask-page *, .ask-page *::before, .ask-page *::after { box-sizing: border-box; }

  .ask-form {
    width: 100%;
    max-width: 600px;
    min-width: 0;
  }

  .ask-card {
    display: flex;
    flex-direction: column;
    border: 1px solid #333336;
    border-radius: 20px;
    background: #1d1d1f;
    transition: border-color 160ms ease;
  }

  .ask-card:focus-within { border-color: #77777d; }
  .ask-card[data-busy="true"] { border-color: #333336; }

  .ask-input {
    display: block;
    width: 100%;
    min-height: 112px;
    max-height: 40vh;
    padding: 20px 20px 8px;
    border: 0;
    outline: 0;
    resize: none;
    field-sizing: content;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 16px;
    line-height: 1.65;
    transition: color 200ms ease;
  }

  .ask-input::placeholder { color: #98989f; opacity: 1; }
  .ask-input:read-only { color: #a5a5ac; }

  .ask-actions {
    display: flex;
    justify-content: flex-end;
    padding: 8px 12px 12px;
  }

  .ask-send {
    min-width: 88px;
    height: 44px;
    padding: 0 20px;
    border: 0;
    border-radius: 12px;
    background: #ededee;
    color: #18181a;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
    transition: background-color 160ms ease, color 160ms ease, transform 120ms ease;
  }

  .ask-send:hover { background: #ffffff; }
  .ask-send:active { transform: scale(0.97); }
  .ask-send:focus-visible { outline: 2px solid #ededee; outline-offset: 3px; }

  .ask-send[aria-disabled="true"] {
    background: #303033;
    color: #b4b4ba;
    cursor: default;
    transform: none;
  }

  .ask-result {
    min-height: 28px;
    margin-top: 20px;
    padding: 0 21px;
    font-size: 16px;
    line-height: 28px;
  }

  .ask-answer {
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    animation: ask-reveal 320ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }

  .ask-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes ask-reveal {
    from { opacity: 0; transform: translateY(6px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .ask-answer { animation: none; }
    .ask-card, .ask-input, .ask-send { transition: none; }
    .ask-send:active { transform: none; }
  }
`;function i(){let[t,n]=(0,s.useState)(""),[o,d]=(0,s.useState)(!1),[c,l]=(0,s.useState)(""),p=(0,s.useRef)(null),m=(0,s.useSyncExternalStore)(v,N);return(0,s.useEffect)(()=>()=>clearTimeout(p.current),[]),(0,e.jsxs)("main",{className:"ask-page",children:[(0,e.jsx)("style",{children:S}),(0,e.jsxs)("form",{className:"ask-form",onSubmit:a=>{a.preventDefault(),!o&&(l(""),d(!0),p.current=setTimeout(()=>{l(y(t)),d(!1)},w))},"aria-busy":o,children:[(0,e.jsx)(h,{active:o,size:m?"pulse-inner":"md",colorVariant:"colorful",theme:"dark",borderRadius:20,staticColors:m,children:(0,e.jsxs)("div",{className:"ask-card","data-busy":o,children:[(0,e.jsx)("textarea",{className:"ask-input","aria-label":"\u4F60\u7684\u554F\u984C",placeholder:"\u60F3\u554F\u4EC0\u9EBC\uFF1F",rows:3,value:t,readOnly:o,onChange:a=>n(a.target.value),onKeyDown:a=>{a.key==="Enter"&&(a.ctrlKey||a.metaKey)&&!a.nativeEvent.isComposing&&(a.preventDefault(),a.currentTarget.form.requestSubmit())}}),(0,e.jsx)("div",{className:"ask-actions",children:(0,e.jsx)("button",{className:"ask-send",type:"submit","data-testid":"go","aria-disabled":o,children:o?"\u8655\u7406\u4E2D":"\u9001\u51FA"})})]})}),(0,e.jsxs)("div",{className:"ask-result",role:"status",children:[o&&(0,e.jsx)("span",{className:"ask-sr",children:"\u8655\u7406\u4E2D"}),c&&(0,e.jsx)("p",{className:"ask-answer",children:c})]})]})]})}(0,k.createRoot)(document.getElementById("root")).render(g.default.createElement(i));
