import{b as S}from"./c-57MNAJFG.js";import{a as w,b as v}from"./c-K5K75P3W.js";import{b as p}from"./c-427Z5ASM.js";var M=p(w(),1),N=p(S(),1);var o=p(w(),1),e=p(v(),1),k=5e3,y=48,z=n=>n.trim()?"\u7B54\u6848\u53D6\u6C7A\u65BC\u4F60\u6700\u5728\u610F\u7684\u662F\u4EC0\u9EBC\u3002":"\u9084\u6C92\u6709\u554F\u984C\u4E5F\u7121\u59A8\uFF0C\u60F3\u5230\u518D\u554F\u3002";function C({active:n}){let m=(0,o.useRef)([]),u=(0,o.useRef)({amp:0,glow:0,progress:0});return(0,o.useEffect)(()=>{let i=window.matchMedia("(prefers-reduced-motion: reduce)").matches,t=u.current,s=performance.now(),c=s,a,l=d=>{let r=Math.min(Math.max(d-c,0),50);c=d;let x=1-Math.exp(-r/220);t.amp+=((n&&!i?1:0)-t.amp)*x,t.glow+=((n?1:0)-t.glow)*x,n&&(t.progress=Math.min(Math.max(d-s,0)/k,1));let f=d/1e3;m.current.forEach((g,h)=>{if(!g)return;let E=.5+.3*Math.sin(h*.34-f*4.2)+.2*Math.sin(h*.13+f*2.3),A=Math.min(Math.max(t.progress*(y+1)-h,0),1);g.style.transform=`scaleY(${.16+.84*E*t.amp})`,g.style.opacity=.24+.76*A*t.glow}),(n||t.amp>.004||t.glow>.004)&&(a=requestAnimationFrame(l))};return a=requestAnimationFrame(l),()=>cancelAnimationFrame(a)},[n]),(0,e.jsx)("div",{className:"ticks","aria-hidden":"true",children:Array.from({length:y},(i,t)=>(0,e.jsx)("i",{ref:s=>{m.current[t]=s}},t))})}function b(){let[n,m]=(0,o.useState)(""),[u,i]=(0,o.useState)("idle"),[t,s]=(0,o.useState)(""),c=(0,o.useRef)(""),a=u==="processing";(0,o.useEffect)(()=>{if(!a)return;let r=setTimeout(()=>{s(z(c.current)),i("done")},k);return()=>clearTimeout(r)},[a]);let l=r=>{r?.preventDefault(),!a&&(c.current=n,s(""),i("processing"))};return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:K}),(0,e.jsxs)("div",{className:"stage",children:[(0,e.jsxs)("form",{className:"slab",onSubmit:l,"aria-busy":a,children:[(0,e.jsx)("label",{className:"sr",htmlFor:"question",children:"\u4F60\u7684\u554F\u984C"}),(0,e.jsx)("textarea",{id:"question",rows:4,value:n,placeholder:"\u60F3\u554F\u4EC0\u9EBC\uFF1F",readOnly:a,"aria-keyshortcuts":"Control+Enter Meta+Enter",onChange:r=>m(r.target.value),onKeyDown:r=>{r.key==="Enter"&&(r.ctrlKey||r.metaKey)&&!r.nativeEvent.isComposing&&l(r)}}),(0,e.jsxs)("div",{className:"bar",children:[(0,e.jsx)(C,{active:a}),(0,e.jsx)("button",{type:"submit","data-testid":"go","aria-disabled":a,children:a?"\u8655\u7406\u4E2D":"\u9001\u51FA"})]})]}),(0,e.jsxs)("div",{className:"result",role:"status",children:[a&&(0,e.jsx)("span",{className:"sr",children:"\u8655\u7406\u4E2D\uFF0C\u8ACB\u7A0D\u5019"}),u==="done"&&(0,e.jsx)("p",{className:"answer",children:t})]})]})]})}var K=`
  :root {
    --ground: #d5dcd9;
    --ink: #13211d;
    --slab: #14231f;
    --text: #edf2ef;
    --muted: #93a59e;
    --glow: #f4bd8e;
    --ease: cubic-bezier(.2, .75, .2, 1);
  }

  *, *::before, *::after { box-sizing: border-box; }

  body {
    margin: 0;
    background: var(--ground);
  }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    align-items: center;
    padding: 32px clamp(16px, 5vw, 64px);
    color: var(--ink);
    background: linear-gradient(180deg, #e3e8e6, #cad3cf);
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei UI",
      "Microsoft JhengHei", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .stage {
    width: 100%;
    max-width: 720px;
    margin: 0 auto;
  }

  .slab {
    padding: clamp(24px, 5vw, 40px);
    padding-bottom: clamp(18px, 3.4vw, 26px);
    border-radius: 22px;
    background: linear-gradient(170deg, #1b2e28, var(--slab) 60%);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / .09),
      0 2px 4px rgb(19 33 29 / .16),
      0 28px 56px -20px rgb(19 33 29 / .5);
    transition: box-shadow .35s var(--ease);
  }

  .slab:has(textarea:focus-visible) {
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / .09),
      0 0 0 2px var(--ground),
      0 0 0 4px #3d6456,
      0 28px 56px -20px rgb(19 33 29 / .5);
  }

  textarea {
    display: block;
    width: 100%;
    min-height: 6.4em;
    max-height: 46vh;
    padding: 0;
    border: 0;
    outline: 0;
    resize: none;
    field-sizing: content;
    background: transparent;
    color: var(--text);
    caret-color: var(--glow);
    font: inherit;
    font-size: clamp(20px, 3.4vw, 26px);
    line-height: 1.6;
    scrollbar-width: thin;
    scrollbar-color: #3d574e transparent;
    transition: color .4s var(--ease);
  }

  textarea::placeholder { color: var(--muted); opacity: 1; }
  textarea::selection { background: var(--glow); color: var(--ink); }
  textarea:read-only { color: #a9b9b2; cursor: default; }

  .bar {
    display: flex;
    align-items: center;
    gap: clamp(20px, 5vw, 40px);
    margin-top: 24px;
  }

  .ticks {
    flex: 1;
    min-width: 0;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .ticks i {
    width: 2px;
    height: 100%;
    border-radius: 1px;
    background: var(--glow);
    opacity: .24;
    transform: scaleY(.16);
  }

  button {
    flex: none;
    width: 112px;
    height: 48px;
    border: 0;
    border-radius: 12px;
    background: var(--text);
    color: var(--ink);
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color .25s var(--ease), color .25s var(--ease),
      transform .2s var(--ease);
  }

  @media (hover: hover) {
    button:not([aria-disabled="true"]):hover { background: var(--glow); }
  }

  button:not([aria-disabled="true"]):active { transform: scale(.97); }

  button:focus-visible {
    outline: 2px solid var(--glow);
    outline-offset: 3px;
  }

  button[aria-disabled="true"] {
    background: #2a4038;
    color: #c3d0ca;
    cursor: default;
  }

  .result {
    min-height: 96px;
    padding: 32px clamp(4px, 5vw, 40px) 0;
  }

  .answer {
    margin: 0;
    font-size: clamp(18px, 4.2vw, 30px);
    font-weight: 500;
    line-height: 1.5;
    white-space: nowrap;
    animation: reveal .9s var(--ease) both;
  }

  @keyframes reveal {
    from { clip-path: inset(0 100% 0 0); transform: translateY(-8px); }
    to { clip-path: inset(0 0 0 0); transform: none; }
  }

  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    .answer { animation: none; }
    .slab, textarea, button { transition: none; }
  }
`;(0,N.createRoot)(document.getElementById("root")).render(M.default.createElement(b));
