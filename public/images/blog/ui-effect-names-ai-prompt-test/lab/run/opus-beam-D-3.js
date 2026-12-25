import{a as u}from"./c-XKZE3Q3M.js";import{b as x}from"./c-57MNAJFG.js";import{a as l,b as m}from"./c-K5K75P3W.js";import{b as s}from"./c-427Z5ASM.js";var f=s(l(),1),b=s(x(),1);var r=s(l(),1);var e=s(m(),1),w=5e3,y=typeof window<"u"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;function v(t){return t?"\u9019\u662F\u793A\u7BC4\u56DE\u7B54\uFF0C\u5C1A\u672A\u63A5\u4E0A AI \u6A21\u578B\u3002":"\u6C92\u6709\u6536\u5230\u554F\u984C\uFF0C\u5BEB\u9EDE\u4EC0\u9EBC\u518D\u554F\u6211\u5427\u3002"}var N=`
  :root { color-scheme: dark; }
  body { margin: 0; background: #111211; }

  .ask {
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    padding: clamp(72px, 28vh, 280px) 20px 48px;
    background: #111211;
    color: #ecedea;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }
  .ask *, .ask *::before, .ask *::after { box-sizing: border-box; }

  .ask-inner { width: 100%; max-width: 600px; margin: 0 auto; }

  .ask-card {
    display: flex;
    flex-direction: column;
    background: #1b1c1b;
    border: 1px solid #343633;
    border-radius: 20px;
    transition: border-color 160ms ease;
  }
  .ask-card:focus-within { border-color: #7b7f78; }

  .ask-input {
    display: block;
    width: 100%;
    min-height: 104px;
    max-height: 40vh;
    padding: 18px 20px 8px;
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
  .ask-input::placeholder { color: #979b94; opacity: 1; }
  .ask-input:read-only { color: #a9ada6; }

  .ask-actions { display: flex; justify-content: flex-end; padding: 8px 12px 12px; }

  .ask-go {
    min-width: 88px;
    height: 44px;
    padding: 0 20px;
    border: 0;
    border-radius: 12px;
    background: #ecedea;
    color: #151615;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 160ms ease, color 160ms ease, transform 120ms ease;
  }
  .ask-go:hover { background: #fff; }
  .ask-go:active { transform: scale(0.97); }
  .ask-go:focus-visible { outline: 2px solid #ecedea; outline-offset: 3px; }
  .ask-go[aria-disabled="true"] {
    background: #2c2e2b;
    color: #b3b7b0;
    cursor: default;
    transform: none;
  }

  .ask-answer {
    min-height: 28px;
    margin-top: 24px;
    padding: 0 20px;
    font-size: 16px;
    line-height: 28px;
  }
  .ask-answer p { margin: 0; animation: ask-in 320ms cubic-bezier(0.2, 0.8, 0.2, 1); }

  .ask-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes ask-in {
    from { opacity: 0; transform: translateY(6px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .ask-answer p { animation: none; }
    .ask-go, .ask-card, .ask-input { transition: none; }
  }
`;function n(){let[t,g]=(0,r.useState)(""),[o,i]=(0,r.useState)(!1),[d,c]=(0,r.useState)(""),p=(0,r.useRef)("");(0,r.useEffect)(()=>{if(!o)return;let a=setTimeout(()=>{c(v(p.current)),i(!1)},w);return()=>clearTimeout(a)},[o]);function k(a){a.preventDefault(),!o&&(p.current=t.trim(),c(""),i(!0))}function h(a){a.key==="Enter"&&(a.ctrlKey||a.metaKey)&&!a.nativeEvent.isComposing&&(a.preventDefault(),a.currentTarget.form.requestSubmit())}return(0,e.jsxs)("main",{className:"ask",children:[(0,e.jsx)("style",{children:N}),(0,e.jsxs)("div",{className:"ask-inner",children:[(0,e.jsx)(u,{size:y?"pulse-inner":"md",colorVariant:"colorful",theme:"dark",borderRadius:20,active:o,children:(0,e.jsxs)("form",{className:"ask-card",onSubmit:k,"aria-busy":o,children:[(0,e.jsx)("label",{className:"ask-sr",htmlFor:"ask-question",children:"\u4F60\u7684\u554F\u984C"}),(0,e.jsx)("textarea",{id:"ask-question",className:"ask-input",rows:3,placeholder:"\u60F3\u554F\u4EC0\u9EBC\uFF1F",value:t,readOnly:o,onChange:a=>g(a.target.value),onKeyDown:h}),(0,e.jsx)("div",{className:"ask-actions",children:(0,e.jsx)("button",{type:"submit",className:"ask-go","data-testid":"go","aria-disabled":o,children:o?"\u8655\u7406\u4E2D":"\u9001\u51FA"})})]})}),(0,e.jsxs)("div",{className:"ask-answer",role:"status",children:[o&&(0,e.jsx)("span",{className:"ask-sr",children:"\u8655\u7406\u4E2D"}),d&&(0,e.jsx)("p",{children:d})]})]})]})}(0,b.createRoot)(document.getElementById("root")).render(f.default.createElement(n));
