import{b as w}from"./c-57MNAJFG.js";import{a as l,b as u}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var f=i(l(),1),g=i(w(),1);var s=i(l(),1),e=i(u(),1),m=5e3;function v(n){return n.trim()?"\u9019\u662F\u793A\u7BC4\u56DE\u7B54\uFF0C\u63A5\u4E0A\u6A21\u578B\u5F8C\u6703\u63DB\u6210\u771F\u6B63\u7684\u56DE\u8986\u3002":"\u4F60\u9084\u6C92\u5BEB\u4E0B\u554F\u984C\uFF0C\u60F3\u5230\u4EC0\u9EBC\u90FD\u53EF\u4EE5\u554F\u3002"}var y=`
  html, body { margin: 0; background: #dadfe0; }

  .ask {
    --ink: #221a1c;
    --muted: #665d60;
    --wine: #84202f;
    --wine-deep: #6b1725;
    --ease: cubic-bezier(.2, .7, .2, 1);
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    padding: clamp(56px, 20vh, 200px) 20px 48px;
    background: linear-gradient(180deg, #e6eaea 0%, #d3d9db 100%);
    color: var(--ink);
    font-family: "PingFang TC", "Microsoft JhengHei UI", "Microsoft JhengHei",
      "Noto Sans TC", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .ask *, .ask *::before { box-sizing: border-box; }

  .ask-inner { width: 100%; max-width: 660px; margin: 0 auto; }

  .ask-title { margin: 0 0 24px; font-size: clamp(30px, 6vw, 42px);
    font-weight: 300; line-height: 1.25; letter-spacing: .02em; }

  .ask-box {
    position: relative;
    border-radius: 20px;
    background: #fdfefe;
    box-shadow:
      0 0 0 1px rgba(34, 26, 28, .09),
      0 1px 2px rgba(40, 50, 56, .08),
      0 24px 48px -20px rgba(40, 50, 56, .3);
    transition: box-shadow .25s var(--ease);
  }
  .ask-box:focus-within {
    box-shadow:
      0 0 0 1px rgba(34, 26, 28, .42),
      0 1px 2px rgba(40, 50, 56, .08),
      0 28px 56px -20px rgba(40, 50, 56, .38);
  }

  .ask-input {
    display: block;
    width: 100%;
    min-height: 148px;
    max-height: 40vh;
    field-sizing: content;
    padding: 24px 26px 12px;
    border: 0;
    border-radius: 20px 20px 0 0;
    outline: 0;
    resize: none;
    background: transparent;
    color: var(--ink);
    caret-color: var(--wine);
    font: inherit;
    font-size: 18px;
    line-height: 1.7;
    transition: color .3s;
  }
  .ask-input::placeholder { color: #746b6e; opacity: 1; }
  .ask-input::selection { background: #ecd3d6; }
  .is-busy .ask-input { color: var(--muted); }

  .ask-bar { display: flex; align-items: center; justify-content: space-between;
    gap: 16px; padding: 8px 12px 12px 26px; }
  .ask-hint { font-size: 13px; color: var(--muted); }

  .ask-go {
    min-width: 108px;
    height: 46px;
    margin-left: auto;
    padding: 0 24px;
    border: 0;
    border-radius: 12px;
    background: var(--wine);
    color: #fff;
    font: inherit;
    font-size: 16px;
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;
    transition: background .2s, color .2s, transform .15s var(--ease);
  }
  .ask-go:hover { background: var(--wine-deep); }
  .ask-go:active { transform: scale(.975); }
  .ask-go:focus-visible { outline: 2px solid var(--wine); outline-offset: 3px; }
  .ask-go[aria-disabled="true"] {
    background: #eceeee; color: var(--muted); cursor: default; transform: none;
  }

  /* \u5916\u6846\u7DDA\u689D\u5728\u8655\u7406\u671F\u9593\u8D70\u5B8C\u4E00\u5708 */
  .ask-trace { position: absolute; inset: 0; width: 100%; height: 100%;
    overflow: visible; pointer-events: none; }
  .ask-trace rect {
    width: 100%;
    height: 100%;
    fill: none;
    stroke: var(--wine);
    stroke-width: 2;
    stroke-dasharray: 1 1;
    stroke-dashoffset: 1;
    animation: ask-trace ${m}ms linear forwards;
  }
  @keyframes ask-trace { to { stroke-dashoffset: 0; } }

  .ask-result { min-height: 96px; padding: 30px 26px 0; }
  .ask-result p { margin: 0; line-height: 1.6; overflow-wrap: anywhere; }
  .ask-wait { font-size: 15px; color: var(--muted); }
  .ask-answer { font-size: clamp(17px, 2.8vw, 20px); font-weight: 500;
    animation: ask-in .6s var(--ease) both; }
  @keyframes ask-in {
    from { opacity: 0; transform: translateY(-8px); }
  }

  @media (max-width: 480px) {
    .ask-input { padding: 20px 20px 10px; }
    .ask-bar { padding-left: 20px; }
    .ask-result { padding: 26px 20px 0; }
  }
  @media (hover: none) { .ask-hint { display: none; } }
  @media (prefers-reduced-motion: reduce) {
    .ask *, .ask-box { transition: none; }
    .ask-answer { animation: none; }
    .ask-trace rect { animation-timing-function: steps(5, end); }
  }
`;function o(){let[n,k]=(0,s.useState)(""),[r,p]=(0,s.useState)("idle"),[x,d]=(0,s.useState)(""),c=(0,s.useRef)(""),t=r==="busy";(0,s.useEffect)(()=>{if(r!=="busy")return;let a=setTimeout(()=>{d(v(c.current)),p("done")},m);return()=>clearTimeout(a)},[r]);function h(a){a.preventDefault(),!t&&(c.current=n,d(""),p("busy"))}function b(a){a.key==="Enter"&&(a.ctrlKey||a.metaKey)&&!a.nativeEvent.isComposing&&(a.preventDefault(),a.currentTarget.form.requestSubmit())}return(0,e.jsxs)("main",{className:"ask",children:[(0,e.jsx)("style",{children:y}),(0,e.jsxs)("div",{className:"ask-inner",children:[(0,e.jsx)("h1",{className:"ask-title",children:(0,e.jsx)("label",{htmlFor:"ask-question",children:"\u60F3\u554F\u4EC0\u9EBC\uFF1F"})}),(0,e.jsxs)("form",{className:`ask-box${t?" is-busy":""}`,onSubmit:h,"aria-busy":t,children:[(0,e.jsx)("textarea",{id:"ask-question",className:"ask-input",rows:4,value:n,onChange:a=>k(a.target.value),onKeyDown:b,readOnly:t,placeholder:"\u5BEB\u4E0B\u4F60\u7684\u554F\u984C"}),(0,e.jsxs)("div",{className:"ask-bar",children:[(0,e.jsx)("span",{className:"ask-hint",children:"Ctrl \u6216 \u2318 + Enter \u9001\u51FA"}),(0,e.jsx)("button",{type:"submit",className:"ask-go","data-testid":"go","aria-disabled":t,children:t?"\u8655\u7406\u4E2D":"\u9001\u51FA"})]}),t&&(0,e.jsx)("svg",{className:"ask-trace","aria-hidden":"true",children:(0,e.jsx)("rect",{rx:"20",ry:"20",pathLength:"1"})})]}),(0,e.jsxs)("div",{className:"ask-result",role:"status",children:[t&&(0,e.jsx)("p",{className:"ask-wait",children:"\u6B63\u5728\u6574\u7406\u56DE\u7B54\uFF0C\u7D04\u9700 5 \u79D2"}),r==="done"&&(0,e.jsx)("p",{className:"ask-answer",children:x})]})]})]})}(0,g.createRoot)(document.getElementById("root")).render(f.default.createElement(o));
