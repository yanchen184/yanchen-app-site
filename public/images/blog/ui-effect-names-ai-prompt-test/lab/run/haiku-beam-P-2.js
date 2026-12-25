import{b as w}from"./c-57MNAJFG.js";import{a as g,b as u}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var m=o(g(),1),b=o(w(),1);var t=o(g(),1),e=o(u(),1),y=`
  * { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #0f0f17;
    color: #e5e7eb;
    font-family: system-ui, -apple-system, "Microsoft JhengHei", sans-serif;
    padding: 24px;
  }

  .panel {
    width: 100%;
    max-width: 560px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .title {
    margin: 0;
    font-size: 22px;
    font-weight: 600;
  }

  /* \u5916\u5C64\uFF1A\u8CA0\u8CAC\u908A\u6846\uFF1B\u8655\u7406\u4E2D\u6642\u51FA\u73FE\u65CB\u8F49\u7684\u5149 */
  .frame {
    position: relative;
    border-radius: 14px;
    padding: 2px;
    overflow: hidden;
    background: #2a2a3a;
    isolation: isolate;
  }

  .frame.loading::before {
    content: "";
    position: absolute;
    inset: -60%;
    background: conic-gradient(
      from 0deg,
      transparent 0deg,
      transparent 280deg,
      #38bdf8 310deg,
      #ffffff 330deg,
      #a78bfa 350deg,
      transparent 360deg
    );
    animation: spin 1.5s linear infinite;
    z-index: 0;
  }

  .inner {
    position: relative;
    z-index: 1;
    border-radius: 12px;
    background: #171723;
  }

  .textarea {
    display: block;
    width: 100%;
    min-height: 120px;
    resize: vertical;
    border: none;
    outline: none;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 15px;
    line-height: 1.6;
    padding: 14px 16px;
    border-radius: 12px;
  }

  .textarea:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .row {
    display: flex;
    justify-content: flex-end;
  }

  .btn {
    padding: 10px 22px;
    border: none;
    border-radius: 10px;
    background: #6366f1;
    color: #fff;
    font: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s, opacity 0.2s;
  }

  .btn:hover:not(:disabled) {
    background: #4f46e5;
  }

  .btn:disabled {
    opacity: 0.6;
    cursor: wait;
  }

  .answer {
    min-height: 1.6em;
    padding: 12px 16px;
    border-radius: 10px;
    background: #171723;
    border: 1px solid #2a2a3a;
    font-size: 15px;
    line-height: 1.6;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .answer.empty {
    color: #6b7280;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .frame.loading::before {
      animation-duration: 6s;
    }
  }
`,k=5e3;function l(){let[p,x]=(0,t.useState)(""),[i,c]=(0,t.useState)("idle"),[h,f]=(0,t.useState)(""),r=(0,t.useRef)(null);(0,t.useEffect)(()=>()=>clearTimeout(r.current),[]);let v=()=>{if(i==="loading")return;let a=p.trim();c("loading"),f(""),clearTimeout(r.current),r.current=setTimeout(()=>{let s;if(a){let d=a.replace(/\s+/g," ");s=`\u95DC\u65BC\u300C${d.length>30?d.slice(0,30)+"\u2026":d}\u300D\uFF1A\u9019\u662F\u4E00\u500B\u793A\u7BC4\u56DE\u7B54\u3002`}else s="\u4F60\u6C92\u6709\u8F38\u5165\u554F\u984C\uFF0C\u4F46\u6211\u9084\u662F\u56DE\u7B54\u4F60\uFF1A\u9019\u662F\u4E00\u500B\u793A\u7BC4\u56DE\u7B54\u3002";f(s),c("done")},k)},n=i==="loading";return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:y}),(0,e.jsxs)("div",{className:"panel",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u63D0\u554F"}),(0,e.jsx)("div",{className:`frame${n?" loading":""}`,children:(0,e.jsx)("div",{className:"inner",children:(0,e.jsx)("textarea",{className:"textarea",placeholder:"\u8F38\u5165\u4F60\u7684\u554F\u984C\uFF08\u53EF\u591A\u884C\uFF0C\u7A7A\u767D\u4E5F\u80FD\u9001\u51FA\uFF09",value:p,onChange:a=>x(a.target.value),disabled:n,"aria-label":"\u554F\u984C\u8F38\u5165\u6846"})})}),(0,e.jsx)("div",{className:"row",children:(0,e.jsx)("button",{type:"button",className:"btn","data-testid":"go",onClick:v,disabled:n,children:n?"\u8655\u7406\u4E2D\u2026":"\u9001\u51FA"})}),(0,e.jsxs)("div",{className:`answer${i==="idle"||n?" empty":""}`,"aria-live":"polite",children:[i==="idle"&&"\u56DE\u7B54\u6703\u986F\u793A\u5728\u9019\u88E1",n&&"\u601D\u8003\u4E2D\uFF0C\u8ACB\u7A0D\u5019\u2026",i==="done"&&h]})]})]})}(0,b.createRoot)(document.getElementById("root")).render(m.default.createElement(l));
