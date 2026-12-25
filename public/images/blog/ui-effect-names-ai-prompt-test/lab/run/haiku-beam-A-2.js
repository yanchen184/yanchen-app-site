import{b as C}from"./c-57MNAJFG.js";import{a as h,b as w}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var v=i(h(),1),N=i(C(),1);var t=i(h(),1),a=i(w(),1),y=5e3,D=`
  * { box-sizing: border-box; }

  .ask-root {
    min-height: 100vh;
    width: 100%;
    display: grid;
    place-items: center;
    padding: 24px;
    font-family: "Segoe UI", "Noto Sans TC", "Microsoft JhengHei", system-ui, -apple-system, sans-serif;
    color: #e8e8f2;
    background:
      radial-gradient(900px 600px at 12% -10%, rgba(124, 92, 255, 0.32), transparent 60%),
      radial-gradient(800px 600px at 108% 110%, rgba(34, 211, 238, 0.22), transparent 60%),
      #07070d;
  }

  .ask-card {
    width: min(640px, 100%);
    padding: 32px;
    border-radius: 24px;
    background: linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02));
    border: 1px solid rgba(255,255,255,0.1);
    box-shadow:
      0 30px 80px -20px rgba(0,0,0,0.65),
      inset 0 1px 0 rgba(255,255,255,0.08);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    animation: ask-rise 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }

  @keyframes ask-rise {
    from { opacity: 0; transform: translateY(16px) scale(0.98); }
    to   { opacity: 1; transform: none; }
  }

  .ask-head {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 24px;
  }

  .ask-logo {
    width: 42px;
    height: 42px;
    flex-shrink: 0;
    border-radius: 13px;
    display: grid;
    place-items: center;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.5px;
    color: #fff;
    background: linear-gradient(135deg, #7c5cff, #22d3ee);
    box-shadow: 0 10px 26px -8px rgba(124, 92, 255, 0.75);
  }

  .ask-title {
    margin: 0;
    font-size: 18px;
    font-weight: 650;
    letter-spacing: 0.2px;
  }

  .ask-sub {
    margin: 3px 0 0;
    font-size: 13px;
    color: #8b8ba3;
  }

  .ask-input {
    width: 100%;
    min-height: 130px;
    resize: vertical;
    padding: 16px 18px;
    border-radius: 16px;
    border: 1px solid rgba(255,255,255,0.1);
    background: rgba(0,0,0,0.35);
    color: #f2f2fa;
    font: inherit;
    font-size: 15px;
    line-height: 1.6;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s, opacity 0.2s;
  }

  .ask-input::placeholder { color: #5d5d75; }

  .ask-input:focus {
    border-color: rgba(124, 92, 255, 0.7);
    box-shadow: 0 0 0 4px rgba(124, 92, 255, 0.18);
  }

  .ask-input:disabled { opacity: 0.55; }

  .ask-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 14px;
  }

  .ask-hint {
    font-size: 12px;
    color: #6b6b85;
  }

  .ask-hint kbd {
    display: inline-block;
    padding: 1px 6px;
    margin: 0 2px;
    border-radius: 6px;
    border: 1px solid rgba(255,255,255,0.12);
    background: rgba(255,255,255,0.05);
    font: inherit;
    font-size: 11px;
    color: #a0a0b8;
  }

  .ask-btn {
    position: relative;
    overflow: hidden;
    min-width: 136px;
    height: 44px;
    padding: 0 22px;
    border: 0;
    border-radius: 14px;
    font: inherit;
    font-size: 14px;
    font-weight: 600;
    color: #fff;
    cursor: pointer;
    background: linear-gradient(135deg, #7c5cff, #22d3ee);
    box-shadow: 0 10px 30px -8px rgba(124, 92, 255, 0.8);
    transition: transform 0.15s, box-shadow 0.2s, filter 0.2s;
  }

  .ask-btn:hover:not(:disabled) {
    transform: translateY(-1px);
    filter: brightness(1.08);
    box-shadow: 0 14px 36px -8px rgba(124, 92, 255, 0.9);
  }

  .ask-btn:active:not(:disabled) {
    transform: translateY(0) scale(0.98);
  }

  .ask-btn:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 3px;
  }

  .ask-btn:disabled {
    cursor: progress;
    filter: saturate(0.8);
  }

  .ask-btn-fill {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    background: rgba(255,255,255,0.22);
    transition: width 0.1s linear;
  }

  .ask-btn-label {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .ask-spinner {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.35);
    border-top-color: #fff;
    animation: ask-spin 0.8s linear infinite;
  }

  @keyframes ask-spin { to { transform: rotate(360deg); } }

  .ask-result {
    position: relative;
    margin-top: 24px;
    padding: 18px 20px 18px 22px;
    border-radius: 16px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    animation: ask-fade 0.4s ease both;
  }

  .ask-result::before {
    content: "";
    position: absolute;
    left: 0;
    top: 14px;
    bottom: 14px;
    width: 3px;
    border-radius: 3px;
    background: linear-gradient(180deg, #7c5cff, #22d3ee);
  }

  @keyframes ask-fade {
    from { opacity: 0; transform: translateY(6px); }
    to   { opacity: 1; transform: none; }
  }

  .ask-answer {
    margin: 0;
    font-size: 15px;
    line-height: 1.6;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    animation: ask-fade 0.6s ease both;
  }

  .ask-loading-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
    font-size: 13px;
    color: #8b8ba3;
  }

  .ask-shimmer {
    height: 14px;
    width: 72%;
    border-radius: 7px;
    background: linear-gradient(90deg,
      rgba(255,255,255,0.05),
      rgba(255,255,255,0.18),
      rgba(255,255,255,0.05));
    background-size: 200% 100%;
    animation: ask-shimmer 1.4s linear infinite;
  }

  @keyframes ask-shimmer {
    from { background-position: 200% 0; }
    to   { background-position: -200% 0; }
  }

  .ask-track {
    margin-top: 14px;
    height: 4px;
    border-radius: 4px;
    background: rgba(255,255,255,0.08);
    overflow: hidden;
  }

  .ask-track-fill {
    height: 100%;
    border-radius: 4px;
    background: linear-gradient(90deg, #7c5cff, #22d3ee);
    transition: width 0.05s linear;
  }

  @media (prefers-reduced-motion: reduce) {
    .ask-card, .ask-result, .ask-answer, .ask-shimmer, .ask-spinner {
      animation: none !important;
    }
  }

  @media (max-width: 520px) {
    .ask-card { padding: 24px; }
    .ask-hint { display: none; }
    .ask-foot { justify-content: flex-end; }
  }
`;function F(n){let r=n.replace(/\s+/g," ").trim();return r?`\u95DC\u65BC\u300C${r.length>28?r.slice(0,28)+"\u2026":r}\u300D\uFF0C\u5EFA\u8B70\u5148\u62C6\u6210\u4E00\u500B\u6700\u5C0F\u53EF\u884C\u7684\u6B65\u9A5F\uFF0C\u518D\u9010\u6B65\u9A57\u8B49\u3002`:"\u4F60\u9084\u6C92\u6709\u8F38\u5165\u4EFB\u4F55\u5167\u5BB9\uFF0C\u4E0D\u904E\u6211\u9084\u662F\u5728\u9019\u88E1\uFF0C\u96A8\u6642\u6B61\u8FCE\u4F60\u63D0\u554F\u3002"}function l(){let[n,r]=(0,t.useState)(""),[o,c]=(0,t.useState)("idle"),[b,z]=(0,t.useState)(""),[g,f]=(0,t.useState)(""),[d,m]=(0,t.useState)(0),e=o==="loading";(0,t.useEffect)(()=>{if(!e)return;let s=performance.now(),p,k=E=>{let u=Math.min((E-s)/y,1);m(u),u<1?p=requestAnimationFrame(k):(f(F(b)),c("done"))};return p=requestAnimationFrame(k),()=>cancelAnimationFrame(p)},[e,b]);let x=()=>{e||(z(n),f(""),m(0),c("loading"))},A=s=>{(s.ctrlKey||s.metaKey)&&s.key==="Enter"&&(s.preventDefault(),x())},I=Math.max(0,(1-d)*y/1e3).toFixed(1);return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("style",{children:D}),(0,a.jsx)("main",{className:"ask-root",children:(0,a.jsxs)("section",{className:"ask-card",children:[(0,a.jsxs)("header",{className:"ask-head",children:[(0,a.jsx)("div",{className:"ask-logo",children:"AI"}),(0,a.jsxs)("div",{children:[(0,a.jsx)("h1",{className:"ask-title",children:"\u554F AI \u4EFB\u4F55\u554F\u984C"}),(0,a.jsx)("p",{className:"ask-sub",children:"\u5BEB\u4E0B\u4F60\u7684\u60F3\u6CD5\uFF0C\u6309\u4E0B\u9001\u51FA\u5373\u53EF\u53D6\u5F97\u56DE\u7B54"})]})]}),(0,a.jsx)("textarea",{className:"ask-input",placeholder:"\u5728\u9019\u88E1\u8F38\u5165\u4F60\u7684\u554F\u984C\u2026\u2026",value:n,onChange:s=>r(s.target.value),onKeyDown:A,disabled:e,rows:5,"aria-label":"\u554F\u984C\u8F38\u5165\u6846"}),(0,a.jsxs)("div",{className:"ask-foot",children:[(0,a.jsxs)("span",{className:"ask-hint",children:[(0,a.jsx)("kbd",{children:"Ctrl"})," / ",(0,a.jsx)("kbd",{children:"\u2318"})," + ",(0,a.jsx)("kbd",{children:"Enter"})," \u5FEB\u901F\u9001\u51FA"]}),(0,a.jsxs)("button",{"data-testid":"go",className:"ask-btn",onClick:x,disabled:e,"aria-busy":e,children:[(0,a.jsx)("span",{className:"ask-btn-fill",style:{width:e?`${d*100}%`:"0%"}}),(0,a.jsx)("span",{className:"ask-btn-label",children:e?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("span",{className:"ask-spinner"}),"\u8655\u7406\u4E2D"]}):"\u9001\u51FA"})]})]}),e&&(0,a.jsxs)("div",{className:"ask-result",role:"status","aria-live":"polite",children:[(0,a.jsxs)("div",{className:"ask-loading-row",children:[(0,a.jsx)("span",{children:"AI \u6B63\u5728\u601D\u8003\u2026"}),(0,a.jsxs)("span",{children:["\u5269\u9918 ",I," \u79D2"]})]}),(0,a.jsx)("div",{className:"ask-shimmer"}),(0,a.jsx)("div",{className:"ask-track",children:(0,a.jsx)("div",{className:"ask-track-fill",style:{width:`${d*100}%`}})})]}),o==="done"&&(0,a.jsx)("div",{className:"ask-result",role:"region","aria-label":"\u56DE\u7B54",children:(0,a.jsx)("p",{className:"ask-answer",title:g,children:g})})]})})]})}(0,N.createRoot)(document.getElementById("root")).render(v.default.createElement(l));
