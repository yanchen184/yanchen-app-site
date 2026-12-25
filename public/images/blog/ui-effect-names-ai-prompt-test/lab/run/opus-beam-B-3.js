import{b as h}from"./c-57MNAJFG.js";import{a as c,b as u}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var b=o(c(),1),m=o(h(),1);var t=o(c(),1),e=o(u(),1),k=5e3,v=`
  *, *::before, *::after { box-sizing: border-box; }

  body { margin: 0; background: #e8ecf0; }

  .ask {
    --ink: #14202c;
    --muted: #566473;
    --blue: #1f4bff;
    --coral: #ff5a3c;
    --radius: 20px;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px;
    color: var(--ink);
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .ask__column { width: 100%; max-width: 620px; }

  .ask__label {
    display: block;
    margin: 0 0 16px 4px;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.35;
  }

  .ask__box {
    position: relative;
    border-radius: var(--radius);
    background: #fff;
    box-shadow:
      0 0 0 1px rgba(20, 32, 44, .1),
      0 18px 40px -22px rgba(20, 32, 44, .35);
    transition: box-shadow .25s ease;
  }

  .ask__box:focus-within {
    box-shadow:
      0 0 0 1px rgba(20, 32, 44, .42),
      0 18px 40px -22px rgba(20, 32, 44, .35);
  }

  .ask__box[data-busy="true"] {
    box-shadow:
      0 0 0 1px rgba(20, 32, 44, .06),
      0 18px 40px -22px rgba(31, 75, 255, .4);
  }

  .ask__input {
    display: block;
    width: 100%;
    height: 128px;
    padding: 20px 22px 8px;
    border: 0;
    outline: 0;
    resize: none;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 17px;
    line-height: 1.65;
    transition: color .25s ease;
  }

  .ask__input::placeholder { color: #6b7886; opacity: 1; }
  .ask__box[data-busy="true"] .ask__input { color: var(--muted); }

  .ask__bar {
    display: flex;
    justify-content: flex-end;
    padding: 8px 12px 12px;
  }

  .ask__go {
    min-width: 96px;
    height: 44px;
    padding: 0 22px;
    border: 0;
    border-radius: 12px;
    background: var(--ink);
    color: #fff;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color .2s ease, color .2s ease, transform .12s ease;
  }

  .ask__go:hover { background: #2a3a4a; }
  .ask__go:active { transform: scale(.97); }
  .ask__go:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }

  .ask__go[aria-disabled="true"] {
    background: #e8ecf0;
    color: var(--muted);
    cursor: default;
    transform: none;
  }

  /* Border beam\uFF1A\u906E\u7F69\u53EA\u7559\u4E0B\u908A\u6846\uFF0C\u5149\u675F\u6CBF\u5713\u89D2\u77E9\u5F62\u8DEF\u5F91\u79FB\u52D5 */
  .beam {
    position: absolute;
    inset: 0;
    z-index: 1;
    overflow: hidden;
    padding: 2px;
    border-radius: inherit;
    pointer-events: none;
    opacity: 0;
    visibility: hidden;
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
    transition: opacity .45s ease, visibility 0s linear .45s;
  }

  .beam--glow { padding: 12px; }

  .ask__box[data-busy="true"] .beam {
    opacity: 1;
    visibility: visible;
    transition: opacity .35s ease, visibility 0s;
  }

  .ask__box[data-busy="true"] .beam--glow { opacity: .28; }

  .beam__light {
    position: absolute;
    top: 0;
    left: 0;
    width: 190px;
    aspect-ratio: 1;
    background: linear-gradient(to left, var(--coral), #c13fd0 30%, var(--blue) 58%, transparent);
    offset-path: rect(0 auto auto 0 round var(--radius));
    offset-anchor: 90% 50%;
    animation: beam-travel 2.5s linear infinite;
  }

  .beam--glow .beam__light { filter: blur(10px); }

  @keyframes beam-travel {
    from { offset-distance: 0%; }
    to { offset-distance: 100%; }
  }

  .ask__answer {
    min-height: 56px;
    margin: 20px 4px 0;
    font-size: 17px;
    line-height: 1.65;
  }

  .ask__answer p { margin: 0; animation: answer-in .4s cubic-bezier(.2, .7, .2, 1); }

  @keyframes answer-in {
    from { opacity: 0; transform: translateY(6px); }
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    .beam__light {
      inset: 0;
      width: 100%;
      height: 100%;
      aspect-ratio: auto;
      offset-path: none;
      animation: none;
      background: linear-gradient(100deg, var(--blue), #c13fd0, var(--coral));
    }
    .ask__answer p { animation: none; }
    .ask__go { transition: none; }
  }
`;function y(s){return s.trim()?"\u9019\u662F\u793A\u7BC4\u56DE\u7B54\uFF0C\u63A5\u4E0A\u6A21\u578B\u5F8C\u6703\u986F\u793A\u771F\u6B63\u7684\u56DE\u8986\u3002":"\u4F60\u9084\u6C92\u5BEB\u4E0B\u554F\u984C\uFF0C\u60F3\u5230\u4EC0\u9EBC\u90FD\u53EF\u4EE5\u554F\u6211\u3002"}function r(){let[s,f]=(0,t.useState)(""),[d,l]=(0,t.useState)("idle"),[g,p]=(0,t.useState)(""),n=(0,t.useRef)(null),i=d==="busy";(0,t.useEffect)(()=>()=>clearTimeout(n.current),[]);function _(a){a.preventDefault(),!i&&(p(""),l("busy"),clearTimeout(n.current),n.current=setTimeout(()=>{p(y(s)),l("done")},k))}function x(a){a.key==="Enter"&&(a.metaKey||a.ctrlKey)&&!a.nativeEvent.isComposing&&(a.preventDefault(),a.currentTarget.form.requestSubmit())}return(0,e.jsxs)("main",{className:"ask",children:[(0,e.jsx)("style",{children:v}),(0,e.jsxs)("div",{className:"ask__column",children:[(0,e.jsxs)("form",{onSubmit:_,children:[(0,e.jsx)("label",{className:"ask__label",htmlFor:"question",children:"\u60F3\u554F\u4EC0\u9EBC\uFF1F"}),(0,e.jsxs)("div",{className:"ask__box","data-busy":i,children:[(0,e.jsx)("textarea",{id:"question",className:"ask__input",placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C",value:s,readOnly:i,onChange:a=>f(a.target.value),onKeyDown:x}),(0,e.jsx)("div",{className:"ask__bar",children:(0,e.jsx)("button",{type:"submit",className:"ask__go","data-testid":"go","aria-disabled":i,children:i?"\u8655\u7406\u4E2D":"\u9001\u51FA"})}),(0,e.jsx)("div",{className:"beam beam--glow","aria-hidden":"true",children:(0,e.jsx)("div",{className:"beam__light"})}),(0,e.jsx)("div",{className:"beam","aria-hidden":"true",children:(0,e.jsx)("div",{className:"beam__light"})})]})]}),(0,e.jsxs)("div",{className:"ask__answer",role:"status",children:[i&&(0,e.jsx)("span",{className:"sr-only",children:"\u8655\u7406\u4E2D"}),d==="done"&&(0,e.jsx)("p",{children:g})]})]})]})}(0,m.createRoot)(document.getElementById("root")).render(b.default.createElement(r));
