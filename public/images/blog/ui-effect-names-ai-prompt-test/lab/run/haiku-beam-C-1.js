import{b as w}from"./c-57MNAJFG.js";import{a as m,b as f}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var g=n(m(),1),b=n(w(),1);var t=n(m(),1),e=n(f(),1),v=`
@property --beam-angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  background: #f5f5f7;
  font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
}

.page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.panel {
  width: 100%;
  max-width: 560px;
}

.beam-wrap {
  position: relative;
  border-radius: 14px;
}

.box {
  position: relative;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* \u7D30\u7684\u65CB\u8F49\u5149\u675F\uFF0C\u53EA\u756B\u5728\u908A\u6846\u4E0A */
.beam {
  position: absolute;
  inset: -1px;
  border-radius: 15px;
  padding: 1.5px;
  pointer-events: none;
  background: conic-gradient(
    from var(--beam-angle),
    transparent 0deg,
    transparent 280deg,
    #60a5fa 320deg,
    #a78bfa 345deg,
    #f0abfc 360deg
  );
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0;
  transition: opacity 0.6s ease;
  animation: beam-spin 3s linear infinite;
  animation-play-state: paused;
}

.beam.on {
  opacity: 1;
  animation-play-state: running;
}

@keyframes beam-spin {
  to { --beam-angle: 360deg; }
}

.textarea {
  width: 100%;
  min-height: 96px;
  resize: vertical;
  border: none;
  outline: none;
  background: transparent;
  font: inherit;
  font-size: 15px;
  line-height: 1.6;
  color: #111827;
  padding: 4px;
}

.textarea::placeholder {
  color: #9ca3af;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.hint {
  font-size: 12px;
  color: #9ca3af;
}

.btn {
  border: none;
  border-radius: 10px;
  padding: 9px 20px;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  background: #111827;
  cursor: pointer;
  transition: background 0.2s, opacity 0.2s;
}

.btn:hover:not(:disabled) {
  background: #374151;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.answer {
  margin-top: 20px;
  min-height: 24px;
  font-size: 15px;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.answer-label {
  color: #6b7280;
  margin-right: 8px;
  font-weight: 600;
}
`;function s(){let[d,u]=(0,t.useState)(""),[i,l]=(0,t.useState)("idle"),[x,p]=(0,t.useState)(""),o=(0,t.useRef)(null);(0,t.useEffect)(()=>()=>clearTimeout(o.current),[]);let c=()=>{if(i==="loading")return;let a=d.trim();l("loading"),p(""),clearTimeout(o.current),o.current=setTimeout(()=>{let y=a.split(`
`)[0];p(a?`\u95DC\u65BC\u300C${y}\u300D\uFF0C\u9019\u662F\u6A21\u64EC\u7684\u56DE\u7B54\uFF0C\u50C5\u4F9B\u793A\u7BC4\u3002`:"\u4F60\u6C92\u6709\u8F38\u5165\u4EFB\u4F55\u5167\u5BB9\uFF0C\u9019\u662F\u6A21\u64EC\u7684\u56DE\u7B54\uFF0C\u50C5\u4F9B\u793A\u7BC4\u3002"),l("done")},5e3)},h=a=>{a.key==="Enter"&&(a.ctrlKey||a.metaKey)&&(a.preventDefault(),c())},r=i==="loading";return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:v}),(0,e.jsx)("div",{className:"page",children:(0,e.jsxs)("div",{className:"panel",children:[(0,e.jsxs)("div",{className:"beam-wrap",children:[(0,e.jsx)("div",{className:`beam ${r?"on":""}`,"aria-hidden":"true"}),(0,e.jsxs)("div",{className:"box",children:[(0,e.jsx)("textarea",{className:"textarea",placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\u2026\uFF08\u53EF\u591A\u884C\uFF09",value:d,onChange:a=>u(a.target.value),onKeyDown:h,rows:4,"aria-label":"\u554F\u984C\u8F38\u5165\u6846"}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{className:"hint",children:"Ctrl / \u2318 + Enter \u9001\u51FA"}),(0,e.jsx)("button",{type:"button",className:"btn","data-testid":"go",onClick:c,disabled:r,children:r?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})]})]})]}),i==="done"&&(0,e.jsxs)("div",{className:"answer","data-testid":"answer",children:[(0,e.jsx)("span",{className:"answer-label",children:"\u56DE\u7B54"}),x]})]})})]})}(0,b.createRoot)(document.getElementById("root")).render(g.default.createElement(s));
