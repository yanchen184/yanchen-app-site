import{b as k}from"./c-57MNAJFG.js";import{a as b,b as p}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var c=o(b(),1),f=o(k(),1);var i=o(b(),1),e=o(p(),1),y=5e3,w=`
  :root { color-scheme: dark; }
  body { margin: 0; background: #111315; }

  .ask-page {
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 16px;
    color: #eceef0;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }
  .ask-page *, .ask-page *::before { box-sizing: border-box; }

  .ask-form { width: 100%; max-width: 600px; margin: 0; }

  .ask-box {
    --radius: 20px;
    position: relative;
    isolation: isolate;
    border-radius: var(--radius);
    background: #1a1d20;
    box-shadow: 0 16px 40px -16px rgb(0 0 0 / .6);
  }
  /* \u975C\u614B\u908A\u6846 */
  .ask-box::before {
    content: "";
    position: absolute;
    inset: 0;
    border: 1px solid #33383d;
    border-radius: inherit;
    pointer-events: none;
    transition: border-color .2s ease;
  }
  .ask-box:focus-within::before { border-color: #596068; }
  .ask-box[data-busy="true"]::before { border-color: #2a2e32; }

  /* Border beam:\u5149\u675F\u6CBF\u5713\u89D2\u77E9\u5F62\u7B49\u901F\u79FB\u52D5,\u906E\u7F69\u53EA\u9732\u51FA\u908A\u6846 */
  .beam, .beam-glow {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    overflow: hidden;
    pointer-events: none;
    opacity: 0;
    visibility: hidden;
    transition: opacity .45s ease, visibility 0s linear .45s;
  }
  .beam {
    z-index: 2;
    padding: 1.5px;
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  }
  .beam-glow { z-index: -1; }
  [data-busy="true"] > .beam,
  [data-busy="true"] > .beam-glow {
    visibility: visible;
    transition: opacity .45s ease, visibility 0s;
  }
  [data-busy="true"] > .beam { opacity: 1; }
  [data-busy="true"] > .beam-glow { opacity: .3; }

  .beam i, .beam-glow i {
    position: absolute;
    top: 0;
    left: 0;
    width: 170px;
    height: 110px;
    background: linear-gradient(to left, #fff3d6, #ffb35c 18%, #ff5f7e 48%, #7a6bff 74%, transparent);
    offset-path: rect(0 auto auto 0 round var(--radius));
    offset-anchor: 80% 50%;
    animation: beam-travel 2.5s linear infinite;
  }
  .beam-glow i { height: 56px; filter: blur(22px); }

  @keyframes beam-travel {
    from { offset-distance: 0%; }
    to { offset-distance: 100%; }
  }

  .ask-input {
    display: block;
    width: 100%;
    min-height: 108px;
    max-height: 40vh;
    field-sizing: content;
    padding: 20px 20px 8px;
    border: 0;
    outline: 0;
    resize: none;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 17px;
    line-height: 1.6;
    transition: color .25s ease;
  }
  .ask-input::placeholder { color: #8b939b; opacity: 1; }
  .ask-input:read-only { color: #a3aab1; }

  .ask-actions { display: flex; justify-content: flex-end; padding: 8px 12px 12px; }

  .ask-send {
    min-width: 92px;
    min-height: 44px;
    padding: 0 20px;
    border: 0;
    border-radius: 12px;
    background: #eceef0;
    color: #15181a;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color .2s ease, color .2s ease, transform .12s ease;
  }
  .ask-send:hover { background: #fff; }
  .ask-send:active { transform: scale(.97); }
  .ask-send:focus-visible { outline: 2px solid #ffb35c; outline-offset: 2px; }
  .ask-send[aria-disabled="true"] {
    background: #2a2e32;
    color: #a3aab1;
    cursor: default;
    transform: none;
  }

  /* \u9810\u7559\u9AD8\u5EA6,\u56DE\u7B54\u51FA\u73FE\u6642\u7248\u9762\u4E0D\u6703\u8DF3\u52D5 */
  .ask-answer { min-height: 60px; padding: 20px 20px 0; font-size: 17px; line-height: 1.6; }
  .ask-answer p { margin: 0; animation: answer-in .4s cubic-bezier(.2, .7, .2, 1) both; }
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
    .beam { background: linear-gradient(100deg, #ffb35c, #ff5f7e, #7a6bff); }
    .beam i, .beam-glow { display: none; }
    .ask-answer p { animation: none; }
    .ask-send { transition: none; }
  }
`;function n(){let[r,u]=(0,i.useState)(""),[s,d]=(0,i.useState)("idle"),[m,g]=(0,i.useState)(""),l=(0,i.useRef)(""),t=s==="busy";(0,i.useEffect)(()=>{if(s!=="busy")return;let a=setTimeout(()=>{g(l.current?"\u53EF\u4EE5\uFF0C\u5148\u5F9E\u6700\u5C0F\u7684\u4E00\u6B65\u958B\u59CB\u8A66\u3002":"\u4F60\u9084\u6C92\u5BEB\u554F\u984C\uFF0C\u60F3\u5230\u4EC0\u9EBC\u90FD\u53EF\u4EE5\u554F\u3002"),d("done")},y);return()=>clearTimeout(a)},[s]);function h(a){a.preventDefault(),!t&&(l.current=r.trim(),d("busy"))}function x(a){a.nativeEvent.isComposing||a.keyCode===229||a.key==="Enter"&&!a.shiftKey&&(a.preventDefault(),a.currentTarget.form.requestSubmit())}return(0,e.jsxs)("main",{className:"ask-page",children:[(0,e.jsx)("style",{children:w}),(0,e.jsxs)("form",{className:"ask-form",onSubmit:h,children:[(0,e.jsxs)("div",{className:"ask-box","data-busy":t,children:[(0,e.jsx)("div",{className:"beam-glow","aria-hidden":"true",children:(0,e.jsx)("i",{})}),(0,e.jsx)("textarea",{className:"ask-input","aria-label":"\u4F60\u7684\u554F\u984C",placeholder:"\u60F3\u554F\u4EC0\u9EBC\uFF1F",rows:3,value:r,readOnly:t,onChange:a=>u(a.target.value),onKeyDown:x}),(0,e.jsx)("div",{className:"ask-actions",children:(0,e.jsx)("button",{className:"ask-send",type:"submit","data-testid":"go","aria-disabled":t,children:t?"\u8655\u7406\u4E2D":"\u9001\u51FA"})}),(0,e.jsx)("div",{className:"beam","aria-hidden":"true",children:(0,e.jsx)("i",{})})]}),(0,e.jsxs)("div",{className:"ask-answer",role:"status",children:[t&&(0,e.jsx)("span",{className:"sr-only",children:"\u8655\u7406\u4E2D"}),s==="done"&&(0,e.jsx)("p",{children:m})]})]})]})}(0,f.createRoot)(document.getElementById("root")).render(c.default.createElement(n));
