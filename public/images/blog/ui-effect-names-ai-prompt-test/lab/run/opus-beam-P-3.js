import{b as v}from"./c-57MNAJFG.js";import{a as f,b as u}from"./c-K5K75P3W.js";import{b as s}from"./c-427Z5ASM.js";var h=s(f(),1),g=s(v(),1);var i=s(f(),1),e=s(u(),1),N=5e3,T=Array.from({length:18},(n,t)=>{let r=t/17;return{length:1.2+27*r**1.4,color:r<.25?"#fff6df":"#ffc765"}});function b({className:n}){return(0,e.jsx)("g",{className:n,children:T.map(({length:t,color:r})=>(0,e.jsx)("rect",{className:"beam-line",pathLength:"100",stroke:r,strokeDasharray:`${t} ${100-t}`,style:{"--len":t}},t))})}function z(n){return n.trim()?"\u5148\u505A\u6700\u5C0F\u7684\u4E00\u6B65\uFF0C\u518D\u6C7A\u5B9A\u4E0B\u4E00\u6B65\u3002":"\u9084\u6C92\u60F3\u597D\u4E5F\u6C92\u95DC\u4FC2\uFF0C\u6162\u6162\u4F86\u3002"}function c(){let[n,t]=(0,i.useState)(""),[r,x]=(0,i.useState)(""),[m,l]=(0,i.useState)("idle"),[y,p]=(0,i.useState)(!1),o=m==="busy";(0,i.useEffect)(()=>{if(!o)return;let a=setTimeout(()=>l("done"),N);return()=>clearTimeout(a)},[o]);function d(a){a?.preventDefault(),!o&&(x(n),p(!0),l("busy"))}function w(a){a.key==="Enter"&&(a.ctrlKey||a.metaKey)&&!a.nativeEvent.isComposing&&d(a)}function k(a){a.target===a.currentTarget&&!o&&p(!1)}return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:E}),(0,e.jsxs)("div",{className:"column",children:[(0,e.jsxs)("form",{className:"box",onSubmit:d,"aria-busy":o,children:[(0,e.jsx)("textarea",{className:"input","aria-label":"\u4F60\u7684\u554F\u984C",placeholder:"\u60F3\u554F\u4EC0\u9EBC\uFF1F",rows:4,value:n,readOnly:o,onChange:a=>t(a.target.value),onKeyDown:w}),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{type:"submit",className:"go","data-testid":"go","aria-disabled":o,children:o?"\u8655\u7406\u4E2D":"\u9001\u51FA"})}),y&&(0,e.jsxs)("svg",{className:o?"beam":"beam beam-out","aria-hidden":"true",onTransitionEnd:k,children:[(0,e.jsx)(b,{className:"beam-glow"}),(0,e.jsx)(b,{})]})]}),(0,e.jsxs)("div",{className:"result",role:"status",children:[o&&(0,e.jsx)("span",{className:"sr-only",children:"\u8655\u7406\u4E2D"}),m==="done"&&(0,e.jsx)("p",{className:"answer",children:z(r)})]})]})]})}var E=`
  :root {
    color-scheme: dark;
    background: #10201f;
  }

  body {
    margin: 0;
  }

  .page {
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    align-items: center;
    justify-items: center;
    padding: 32px 20px;
    background: #10201f;
    color: #e8f0ea;
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  }

  .page *,
  .page *::before,
  .page *::after {
    box-sizing: border-box;
  }

  .column {
    width: 100%;
    max-width: 600px;
  }

  .box {
    position: relative;
    margin: 0;
    border-radius: 20px;
    background: #182d2b;
    box-shadow: inset 0 0 0 1px #35504c;
    transition: box-shadow 200ms ease;
  }

  .box:focus-within {
    box-shadow: inset 0 0 0 1px #67857f;
  }

  .box[aria-busy="true"] {
    box-shadow: inset 0 0 0 1px #2c4541;
  }

  .input {
    display: block;
    width: 100%;
    min-height: 132px;
    max-height: 45vh;
    padding: 20px 22px 8px;
    border: 0;
    outline: 0;
    resize: none;
    field-sizing: content;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 17px;
    line-height: 1.7;
    caret-color: #ffc765;
    transition: color 250ms ease;
  }

  .input::placeholder {
    color: #92aaa4;
    opacity: 1;
  }

  .input:read-only {
    color: #a9beb8;
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    padding: 8px 12px 12px;
  }

  .go {
    min-width: 92px;
    height: 44px;
    padding: 0 20px;
    border: 0;
    border-radius: 11px;
    background: #e8f0ea;
    color: #10201f;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 200ms ease, color 200ms ease, transform 120ms ease;
  }

  .go:hover {
    background: #ffffff;
  }

  .go:active {
    transform: scale(0.97);
  }

  .go:focus-visible {
    outline: 2px solid #ffc765;
    outline-offset: 3px;
  }

  .go[aria-disabled="true"] {
    background: #27413d;
    color: #b4c8c2;
    cursor: default;
    transform: none;
  }

  .beam {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
    opacity: 1;
    animation: beam-in 350ms ease-out backwards;
    transition: opacity 500ms ease;
  }

  .beam-out {
    opacity: 0;
  }

  .beam-line {
    x: 0.75px;
    y: 0.75px;
    width: calc(100% - 1.5px);
    height: calc(100% - 1.5px);
    rx: 19.25px;
    ry: 19.25px;
    fill: none;
    stroke-width: 1.75px;
    stroke-opacity: 0.16;
    animation: beam-run 2.5s linear infinite;
  }

  .beam-glow {
    filter: blur(6px);
  }

  .beam-glow .beam-line {
    stroke-width: 7px;
    stroke-opacity: 0.09;
  }

  .result {
    min-height: 60px;
    padding: 24px 22px 0;
  }

  .answer {
    margin: 0;
    font-size: 17px;
    line-height: 1.7;
    animation: answer-in 450ms cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes beam-run {
    from { stroke-dashoffset: calc(var(--len) * 1px); }
    to { stroke-dashoffset: calc((var(--len) - 100) * 1px); }
  }

  @keyframes beam-in {
    from { opacity: 0; }
  }

  @keyframes answer-in {
    from { opacity: 0; transform: translateY(6px); }
  }

  @keyframes beam-breathe {
    from { stroke-opacity: 0.03; }
    to { stroke-opacity: 0.1; }
  }

  /* \u6E1B\u5C11\u52D5\u614B\u6548\u679C\uFF1A\u5149\u4E0D\u79FB\u52D5\uFF0C\u6539\u70BA\u6574\u5708\u908A\u6846\u7DE9\u6162\u660E\u6697 */
  @media (prefers-reduced-motion: reduce) {
    .beam-line {
      stroke-dasharray: none;
      animation: beam-breathe 1.6s ease-in-out infinite alternate;
    }

    .answer {
      animation: none;
    }

    .go:active {
      transform: none;
    }
  }
`;(0,g.createRoot)(document.getElementById("root")).render(h.default.createElement(c));
