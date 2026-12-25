import{b as h}from"./c-57MNAJFG.js";import{a as b,b as g}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var m=i(b(),1),u=i(h(),1);var o=i(b(),1),e=i(g(),1),w=`
*, *::before, *::after { box-sizing: border-box; }

.page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #f4f6fb;
  font-family: system-ui, "Microsoft JhengHei", "PingFang TC", sans-serif;
  color: #1f2937;
}

.card {
  width: min(520px, 92vw);
  background: #fff;
  padding: 28px;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
}

.title {
  margin: 0 0 16px;
  font-size: 20px;
  font-weight: 700;
}

/* Border beam wrapper: 2px ring = the beam track */
.beam {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  border-radius: 14px;
  padding: 2px;
  background: #d0d5dd;
  transition: background 0.3s ease;
}

.beam:focus-within {
  background: #8fa6ff;
}

/* Rotating light arc, only visible while .on */
.beam::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 200%;
  aspect-ratio: 1 / 1;
  translate: -50% -50%;
  background: conic-gradient(
    from 0deg,
    transparent 0deg,
    transparent 290deg,
    rgba(91, 127, 255, 0.35) 325deg,
    #5b7fff 345deg,
    #ffffff 360deg
  );
  opacity: 0;
  transition: opacity 0.6s ease;
  animation: beam-spin 3s linear infinite;
  z-index: 0;
  pointer-events: none;
}

.beam.on::before {
  opacity: 1;
}

.beam-inner {
  position: relative;
  z-index: 1;
  background: #fff;
  border-radius: 12px;
}

.box {
  display: block;
  width: 100%;
  min-height: 120px;
  resize: vertical;
  border: none;
  outline: none;
  border-radius: 12px;
  padding: 14px;
  background: transparent;
  font: inherit;
  font-size: 15px;
  line-height: 1.6;
  color: #1f2937;
}

.box:disabled {
  color: #4b5563;
  cursor: wait;
}

.row {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}

.go {
  padding: 10px 22px;
  border: none;
  border-radius: 10px;
  background: #3b5bdb;
  color: #fff;
  font: inherit;
  font-size: 15px;
  cursor: pointer;
}

.go:hover:not(:disabled) {
  background: #3049c4;
}

.go:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.answer {
  margin: 18px 0 0;
  min-height: 24px;
  font-size: 15px;
  line-height: 24px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  animation: fade-in 0.4s ease;
}

.hint {
  margin-top: 8px;
  font-size: 12px;
  color: #6b7280;
}

@keyframes beam-spin {
  to { transform: rotate(360deg); }
}

@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
`;function y(n){return n?`\u95DC\u65BC\u300C${n.length>30?n.slice(0,30)+"\u2026":n}\u300D\uFF1A\u9019\u662F\u793A\u7BC4\u56DE\u7B54\uFF0C\u63A5\u4E0A\u771F\u6B63\u7684 AI \u670D\u52D9\u5F8C\u6703\u986F\u793A\u5BE6\u969B\u5167\u5BB9\u3002`:"\u4F60\u9084\u6C92\u6709\u8F38\u5165\u554F\u984C\u5594\uFF0C\u4E0B\u6B21\u8A66\u8457\u554F\u6211\u9EDE\u4EC0\u9EBC\u5427\uFF01"}function s(){let[n,d]=(0,o.useState)(""),[l,p]=(0,o.useState)("idle"),[x,c]=(0,o.useState)(""),r=(0,o.useRef)(null),a=l==="loading";(0,o.useEffect)(()=>()=>clearTimeout(r.current),[]);let f=()=>{if(a)return;let t=n.replace(/\s+/g," ").trim();clearTimeout(r.current),c(""),p("loading"),r.current=setTimeout(()=>{c(y(t)),p("done")},5e3)};return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:w}),(0,e.jsxs)("main",{className:"card",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u63D0\u554F"}),(0,e.jsx)("div",{className:`beam ${a?"on":""}`,children:(0,e.jsx)("div",{className:"beam-inner",children:(0,e.jsx)("textarea",{className:"box",placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\uFF08Ctrl + Enter \u53EF\u5FEB\u901F\u9001\u51FA\uFF09",value:n,onChange:t=>d(t.target.value),onKeyDown:t=>{t.key==="Enter"&&(t.ctrlKey||t.metaKey)&&(t.preventDefault(),f())},disabled:a,rows:5})})}),(0,e.jsx)("div",{className:"row",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go",onClick:f,disabled:a,children:a?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})}),(0,e.jsx)("p",{className:"answer","aria-live":"polite",children:l==="done"?x:""})]})]})}(0,u.createRoot)(document.getElementById("root")).render(m.default.createElement(s));
