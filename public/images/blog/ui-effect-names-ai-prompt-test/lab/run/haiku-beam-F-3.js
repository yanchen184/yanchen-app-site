import{a as u}from"./c-XKZE3Q3M.js";import{b as w}from"./c-57MNAJFG.js";import{a as f,b as p}from"./c-K5K75P3W.js";import{b as s}from"./c-427Z5ASM.js";var g=s(f(),1),h=s(w(),1);var r=s(f(),1);var e=s(p(),1),y=`
* { box-sizing: border-box; }
body { margin: 0; }
.page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0f0f12;
  color: #eee;
  font-family: system-ui, -apple-system, "Segoe UI", "Noto Sans TC", sans-serif;
  padding: 24px;
}
.panel {
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.title { margin: 0; font-size: 22px; font-weight: 600; }
.composer {
  margin: 0;
  border-radius: 16px;
  background: #1b1b22;
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.textarea {
  width: 100%;
  min-height: 110px;
  resize: vertical;
  background: transparent;
  border: none;
  outline: none;
  color: #f2f2f5;
  font: inherit;
  font-size: 15px;
  line-height: 1.5;
}
.textarea::placeholder { color: #6b6b78; }
.row { display: flex; justify-content: flex-end; }
.btn {
  border: none;
  border-radius: 10px;
  padding: 8px 18px;
  background: #6d5cff;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  min-width: 96px;
}
.btn:disabled { opacity: 0.6; cursor: wait; }
.answer {
  margin: 0;
  min-height: 24px;
  font-size: 15px;
  color: #cfcfd8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
`;function v(){let[o,a]=(0,r.useState)(!1);return(0,r.useEffect)(()=>{let t=window.matchMedia("(prefers-reduced-motion: reduce)");a(t.matches);let i=c=>a(c.matches);return t.addEventListener("change",i),()=>t.removeEventListener("change",i)},[]),o}function N(o){if(!o)return"\u4F60\u6C92\u6709\u8F38\u5165\u4EFB\u4F55\u554F\u984C\uFF0C\u9019\u662F\u4E00\u5247\u9810\u8A2D\u56DE\u7B54\u3002";let a=o.replace(/\s+/g," ").slice(0,30),t=o.length>30?"\u2026":"";return`\u95DC\u65BC\u300C${a}${t}\u300D\uFF1A\u9019\u662F\u6A21\u64EC\u56DE\u7B54\uFF0C\u53EF\u4EE5\u518D\u88DC\u5145\u7D30\u7BC0\u8B93\u56DE\u7B54\u66F4\u7CBE\u6E96\u3002`}function d(){let[o,a]=(0,r.useState)(""),[t,i]=(0,r.useState)(!1),[c,m]=(0,r.useState)(""),l=(0,r.useRef)(null),x=v();return(0,r.useEffect)(()=>()=>clearTimeout(l.current),[]),(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:y}),(0,e.jsxs)("section",{className:"panel",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u63D0\u554F"}),(0,e.jsx)(u,{size:"md",active:t&&!x,strength:.9,children:(0,e.jsxs)("form",{className:"composer",onSubmit:n=>{if(n.preventDefault(),t)return;let b=o.trim();i(!0),m(""),clearTimeout(l.current),l.current=setTimeout(()=>{m(N(b)),i(!1)},5e3)},children:[(0,e.jsx)("textarea",{className:"textarea",value:o,onChange:n=>a(n.target.value),onKeyDown:n=>{n.key==="Enter"&&(n.ctrlKey||n.metaKey)&&(n.preventDefault(),n.currentTarget.form?.requestSubmit())},placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\uFF08\u53EF\u7559\u7A7A\u76F4\u63A5\u9001\u51FA\uFF09","aria-busy":t,"aria-label":"\u554F\u984C\u8F38\u5165\u6846"}),(0,e.jsx)("div",{className:"row",children:(0,e.jsx)("button",{type:"submit",className:"btn","data-testid":"go",disabled:t,children:t?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})})]})}),(0,e.jsx)("p",{className:"answer",role:"status","aria-live":"polite",children:c})]})]})}(0,h.createRoot)(document.getElementById("root")).render(g.default.createElement(d));
