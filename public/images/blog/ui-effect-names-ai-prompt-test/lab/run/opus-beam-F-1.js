import{a as p}from"./c-XKZE3Q3M.js";import{b as k}from"./c-57MNAJFG.js";import{a as m,b as u}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var f=r(m(),1),g=r(k(),1);var s=r(m(),1);var e=r(u(),1),b=5e3,x="\u9019\u662F\u793A\u7BC4\u56DE\u7B54\uFF0C\u63A5\u4E0A\u6A21\u578B\u5F8C\u6703\u986F\u793A\u771F\u6B63\u7684\u5167\u5BB9\u3002",v=`
  *, *::before, *::after { box-sizing: border-box; }

  html { color-scheme: dark; background: #111213; }
  body { margin: 0; }

  .ask-page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    align-content: center;
    justify-items: center;
    padding: 24px 16px;
    background: #111213;
    color: #ededee;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
    line-height: 1.6;
  }

  .ask {
    width: 100%;
    max-width: 600px;
  }

  .ask-card {
    display: flex;
    flex-direction: column;
    border: 1px solid #343639;
    border-radius: 18px;
    background: #1c1d1f;
    transition: border-color 160ms ease;
  }
  .ask-card:has(.ask-input:focus-visible) { border-color: #7d8187; }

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
  }
  .ask-input::placeholder { color: #979ba1; opacity: 1; }
  .ask-input:read-only { color: #b4b7bc; }

  .ask-actions {
    display: flex;
    justify-content: flex-end;
    padding: 8px 12px 12px;
  }

  .ask-send {
    min-height: 44px;
    padding: 0 22px;
    border: 0;
    border-radius: 10px;
    background: #ededee;
    color: #161718;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 160ms ease, color 160ms ease, transform 120ms ease;
  }
  .ask-send:focus-visible { outline: 2px solid #ededee; outline-offset: 2px; }
  .ask-send[aria-disabled="true"] {
    background: #303235;
    color: #a9adb3;
    cursor: default;
  }
  @media (hover: hover) {
    .ask-send:not([aria-disabled="true"]):hover { background: #ffffff; }
  }
  .ask-send:not([aria-disabled="true"]):active { transform: scale(0.97); }

  .ask-result {
    min-height: 28px;
    margin: 18px 0 0;
    padding: 0 20px;
    font-size: 16px;
  }
  .ask-pending { color: #a9adb3; }
  .ask-answer { animation: ask-in 240ms ease-out; }

  @keyframes ask-in {
    from { opacity: 0; transform: translateY(4px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .ask-card, .ask-send { transition: none; }
    .ask-send:not([aria-disabled="true"]):active { transform: none; }
    .ask-answer { animation: none; }
  }
`;function y(){let[i,d]=(0,s.useState)(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);return(0,s.useEffect)(()=>{let n=window.matchMedia("(prefers-reduced-motion: reduce)"),t=c=>d(c.matches);return n.addEventListener("change",t),()=>n.removeEventListener("change",t)},[]),i}function l(){let[i,d]=(0,s.useState)(""),[n,t]=(0,s.useState)("idle"),c=y(),a=n==="processing";(0,s.useEffect)(()=>{if(!a)return;let o=setTimeout(()=>t("done"),b);return()=>clearTimeout(o)},[a]);function h(o){o.preventDefault(),!a&&t("processing")}return(0,e.jsxs)("main",{className:"ask-page",children:[(0,e.jsx)("style",{children:v}),(0,e.jsxs)("div",{className:"ask",children:[(0,e.jsx)(p,{size:"line",theme:"dark",active:a&&!c,style:{width:"100%"},children:(0,e.jsxs)("form",{className:"ask-card",onSubmit:h,"aria-busy":a,children:[(0,e.jsx)("textarea",{className:"ask-input","aria-label":"\u4F60\u7684\u554F\u984C",placeholder:"\u60F3\u554F\u4EC0\u9EBC\uFF1F",rows:3,value:i,readOnly:a,onChange:o=>d(o.target.value)}),(0,e.jsx)("div",{className:"ask-actions",children:(0,e.jsx)("button",{type:"submit",className:"ask-send","data-testid":"go","aria-disabled":a,children:"\u9001\u51FA"})})]})}),(0,e.jsxs)("div",{className:"ask-result",role:"status",children:[a&&(0,e.jsx)("span",{className:"ask-pending",children:"\u8655\u7406\u4E2D\u2026"}),n==="done"&&(0,e.jsx)("div",{className:"ask-answer",children:x})]})]})]})}(0,g.createRoot)(document.getElementById("root")).render(f.default.createElement(l));
