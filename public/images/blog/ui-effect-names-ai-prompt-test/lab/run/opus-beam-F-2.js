import{a as g}from"./c-XKZE3Q3M.js";import{b as v}from"./c-57MNAJFG.js";import{a as m,b as f}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var h=i(m(),1),k=i(v(),1);var o=i(m(),1);var e=i(f(),1),w=5e3,N=`
  :root { color-scheme: dark; }
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; background: #111112; }

  .ask-page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 16px;
    background: #111112;
    color: #ededee;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .ask { width: 100%; max-width: 600px; }

  .ask-label {
    display: block;
    margin: 0 0 16px;
    font-size: 24px;
    line-height: 1.35;
    font-weight: 600;
  }

  .ask-card {
    border-radius: 20px;
    border: 1px solid #353538;
    background: #1d1d1f;
    transition: border-color 150ms ease;
  }
  .ask-card:hover { border-color: #434347; }
  .ask-card:focus-within { border-color: #77777e; }

  .ask-input {
    display: block;
    width: 100%;
    min-height: 104px;
    max-height: 40vh;
    padding: 18px 20px 8px;
    border: 0;
    border-radius: 20px 20px 0 0;
    outline: none;
    resize: none;
    field-sizing: content;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 16px;
    line-height: 1.6;
    transition: color 150ms ease;
  }
  .ask-input::placeholder { color: #96969d; opacity: 1; }
  .ask-input:read-only { color: #a9a9af; }

  .ask-actions {
    display: flex;
    justify-content: flex-end;
    padding: 4px 12px 12px;
  }
  .ask-button {
    min-width: 76px;
    height: 44px;
    padding: 0 20px;
    border: 0;
    border-radius: 12px;
    background: #ededee;
    color: #161617;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color 150ms ease, color 150ms ease, transform 120ms ease;
  }
  .ask-button:hover { background: #fff; }
  .ask-button:active { transform: scale(0.97); }
  .ask-button:focus-visible { outline: 2px solid #ededee; outline-offset: 2px; }
  .ask-button[aria-disabled="true"] {
    background: #303033;
    color: #9d9da4;
    cursor: default;
    transform: none;
  }

  .ask-result {
    min-height: 56px;
    padding: 16px 20px 0;
    font-size: 16px;
    line-height: 1.6;
  }
  .ask-result p { margin: 0; animation: ask-in 200ms ease-out; }
  .ask-pending { color: #a9a9af; }

  @keyframes ask-in { from { opacity: 0; } }

  @media (prefers-reduced-motion: reduce) {
    .ask *, .ask-result p { animation: none; transition: none; }
    .ask-button:active { transform: none; }
  }
`;function S(){let[a,d]=(0,o.useState)(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);return(0,o.useEffect)(()=>{let r=window.matchMedia("(prefers-reduced-motion: reduce)"),s=c=>d(c.matches);return r.addEventListener("change",s),()=>r.removeEventListener("change",s)},[]),a}function z(a){return a?"\u9019\u662F\u793A\u7BC4\u56DE\u7B54\uFF0C\u63A5\u4E0A\u6A21\u578B\u5F8C\u6703\u986F\u793A\u771F\u6B63\u7684\u5167\u5BB9\u3002":"\u4F60\u9084\u6C92\u8F38\u5165\u554F\u984C\uFF0C\u60F3\u5230\u4EC0\u9EBC\u90FD\u53EF\u4EE5\u76F4\u63A5\u554F\u3002"}function u(){let[a,d]=(0,o.useState)(""),[r,s]=(0,o.useState)("idle"),[c,l]=(0,o.useState)(""),p=(0,o.useRef)(""),b=S(),n=r==="processing";(0,o.useEffect)(()=>{if(!n)return;let t=setTimeout(()=>{l(z(p.current)),s("done")},w);return()=>clearTimeout(t)},[n]);function x(t){t.preventDefault(),!n&&(p.current=a.trim(),l(""),s("processing"))}function y(t){t.nativeEvent.isComposing||t.keyCode===229||t.key==="Enter"&&!t.shiftKey&&(t.preventDefault(),t.repeat||t.currentTarget.form.requestSubmit())}return(0,e.jsxs)("main",{className:"ask-page",children:[(0,e.jsx)("style",{children:N}),(0,e.jsxs)("div",{className:"ask",children:[(0,e.jsxs)("form",{onSubmit:x,children:[(0,e.jsx)("label",{className:"ask-label",htmlFor:"question",children:"\u60F3\u554F\u4EC0\u9EBC\uFF1F"}),(0,e.jsx)(g,{size:"line",theme:"dark",active:n&&!b,children:(0,e.jsxs)("div",{className:"ask-card",children:[(0,e.jsx)("textarea",{id:"question",className:"ask-input",rows:3,placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C",value:a,onChange:t=>d(t.target.value),onKeyDown:y,readOnly:n,"aria-busy":n,enterKeyHint:"send"}),(0,e.jsx)("div",{className:"ask-actions",children:(0,e.jsx)("button",{type:"submit",className:"ask-button","data-testid":"go","aria-disabled":n,children:"\u9001\u51FA"})})]})})]}),(0,e.jsxs)("div",{className:"ask-result",role:"status",children:[n&&(0,e.jsx)("p",{className:"ask-pending",children:"\u8655\u7406\u4E2D\u2026"},"pending"),r==="done"&&(0,e.jsx)("p",{children:c},"answer")]})]})]})}(0,k.createRoot)(document.getElementById("root")).render(h.default.createElement(u));
