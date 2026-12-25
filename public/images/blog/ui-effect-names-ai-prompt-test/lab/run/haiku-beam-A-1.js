import{b as E}from"./c-57MNAJFG.js";import{a as x,b as m}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var h=n(x(),1),w=n(E(),1);var a=n(x(),1),e=n(m(),1),I=5e3,u=["\u9019\u662F\u500B\u597D\u554F\u984C\u3002\u5EFA\u8B70\u5148\u5F9E\u6700\u5C0F\u53EF\u884C\u7684\u7248\u672C\u958B\u59CB\u9A57\u8B49\uFF0C\u518D\u6839\u64DA\u7D50\u679C\u8ABF\u6574\u65B9\u5411\u3002","\u4F9D\u76EE\u524D\u7684\u8CC7\u8A0A\u4F86\u770B\uFF0C\u7B54\u6848\u53D6\u6C7A\u65BC\u4F60\u6700\u5728\u610F\u7684\u662F\u901F\u5EA6\uFF0C\u9084\u662F\u9577\u671F\u7684\u7A69\u5B9A\u6027\u3002","\u7C21\u55AE\u8AAA\uFF1A\u5148\u52D5\u624B\u505A\uFF0C\u518D\u6301\u7E8C\u4FEE\u6B63\uFF0C\u901A\u5E38\u6BD4\u4E00\u76F4\u7A7A\u60F3\u66F4\u6709\u6548\u3002","\u6211\u7684\u5224\u65B7\u662F\u53EF\u4EE5\u8A66\u8A66\u770B\uFF0C\u4E26\u5728\u904E\u7A0B\u4E2D\u8A18\u9304\u95DC\u9375\u6578\u64DA\uFF0C\u8B93\u6C7A\u7B56\u6709\u4F9D\u64DA\u3002","\u9019\u4EF6\u4E8B\u6709\u53D6\u6368\uFF0C\u6211\u50BE\u5411\u9078\u64C7\u98A8\u96AA\u8F03\u4F4E\u3001\u53EF\u4EE5\u56DE\u982D\u4FEE\u6B63\u7684\u90A3\u4E00\u689D\u8DEF\u3002","\u5F9E\u4F60\u63CF\u8FF0\u7684\u60C5\u5883\u4F86\u770B\uFF0C\u628A\u554F\u984C\u62C6\u6210\u4E09\u500B\u5C0F\u6B65\u9A5F\uFF0C\u6703\u6BD4\u4E00\u6B21\u89E3\u6C7A\u66F4\u5BB9\u6613\u63A8\u9032\u3002"],R="\u4F60\u597D\u50CF\u9084\u6C92\u5BEB\u4E0B\u554F\u984C\uFF0C\u6C92\u95DC\u4FC2\uFF0C\u6E96\u5099\u597D\u4E86\u96A8\u6642\u518D\u554F\u6211\u3002";function T(i){if(!i.trim())return R;let r=0;for(let o of i)r=r*31+o.codePointAt(0)>>>0;return u[r%u.length]}var Y=`
*{box-sizing:border-box}
.shell{
  min-height:100vh;width:100%;display:flex;align-items:center;justify-content:center;
  padding:40px 16px;color:#e5e7eb;
  font-family:"Segoe UI","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif;
  background:
    radial-gradient(900px 560px at 8% -10%,rgba(124,58,237,.35),transparent 60%),
    radial-gradient(820px 560px at 108% 110%,rgba(8,145,178,.3),transparent 55%),
    #0a0a12;
}
.card{
  width:100%;max-width:660px;padding:28px;border-radius:26px;
  background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));
  border:1px solid rgba(255,255,255,.1);
  backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);
  box-shadow:0 40px 90px -30px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.08);
  animation:rise .6s cubic-bezier(.2,.7,.2,1) both;
}
.head{display:flex;align-items:center;gap:14px;margin-bottom:22px}
.logo{
  width:42px;height:42px;border-radius:14px;display:grid;place-items:center;
  background:linear-gradient(135deg,#a78bfa,#22d3ee);color:#0b0b14;font-weight:800;font-size:16px;
  box-shadow:0 10px 30px -10px rgba(167,139,250,.8);
}
.title{margin:0;font-size:18px;font-weight:600;letter-spacing:.2px}
.sub{margin:3px 0 0;font-size:13px;color:#9ca3af}

.field{position:relative;border-radius:18px;padding:1px;
  background:linear-gradient(135deg,rgba(255,255,255,.14),rgba(255,255,255,.04));
  transition:background .4s,box-shadow .4s}
.field:focus-within{background:linear-gradient(135deg,#a78bfa,#22d3ee);box-shadow:0 0 0 6px rgba(167,139,250,.12)}
.input{
  width:100%;min-height:140px;max-height:360px;resize:vertical;border:0;outline:none;
  border-radius:17px;padding:16px 18px 34px;background:#11111b;color:#f3f4f6;
  font:inherit;font-size:15px;line-height:1.7;
}
.input::placeholder{color:#5b6070}
.count{position:absolute;right:16px;bottom:11px;font-size:12px;color:#5b6070;font-variant-numeric:tabular-nums;pointer-events:none}

.row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px}
.hint{font-size:12px;color:#6b7280}
kbd{font:inherit;font-size:11px;padding:2px 6px;border-radius:6px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.05);color:#9ca3af}

.btn{
  position:relative;display:inline-flex;align-items:center;gap:8px;min-width:112px;justify-content:center;
  height:44px;padding:0 22px;border:0;border-radius:14px;cursor:pointer;color:#0b0b14;
  font:inherit;font-size:15px;font-weight:600;letter-spacing:.4px;
  background:linear-gradient(135deg,#c4b5fd 0%,#a78bfa 40%,#22d3ee 100%);
  box-shadow:0 12px 30px -12px rgba(167,139,250,.9),inset 0 1px 0 rgba(255,255,255,.5);
  transition:transform .2s,box-shadow .2s,filter .2s;
}
.btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 18px 36px -12px rgba(167,139,250,1)}
.btn:active:not(:disabled){transform:translateY(0) scale(.98)}
.btn:focus-visible{outline:2px solid #fff;outline-offset:3px}
.btn:disabled{cursor:progress;filter:saturate(.6) brightness(.9)}
.spinner{width:16px;height:16px;border-radius:50%;border:2px solid rgba(11,11,20,.25);border-top-color:#0b0b14;animation:spin .8s linear infinite}

.out{margin-top:24px;padding-top:22px;border-top:1px solid rgba(255,255,255,.08);min-height:118px}
.label{display:flex;align-items:center;gap:8px;font-size:12px;color:#9ca3af;margin-bottom:10px}
.badge{padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;color:#0b0b14;background:linear-gradient(135deg,#a78bfa,#22d3ee)}
.asked{font-size:13px;color:#9ca3af;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:12px}
.asked b{color:#c4b5fd;font-weight:600;margin-right:6px}

.loading{display:flex;flex-direction:column;gap:14px}
.dots{display:flex;align-items:center;gap:6px;font-size:14px;color:#c4b5fd}
.dots i{width:6px;height:6px;border-radius:50%;background:#a78bfa;animation:pulse 1.2s ease-in-out infinite}
.dots i:nth-child(2){animation-delay:.15s}
.dots i:nth-child(3){animation-delay:.3s}
.track{height:3px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden}
.fill{height:100%;width:0;border-radius:3px;background:linear-gradient(90deg,#a78bfa,#22d3ee);animation:fill 5s linear forwards}

.answer{
  font-size:17px;line-height:1.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#f5f3ff;
  animation:reveal .6s cubic-bezier(.2,.7,.2,1) both;
}
.empty{font-size:14px;color:#6b7280}

@keyframes rise{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pulse{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1.2)}}
@keyframes fill{from{width:0}to{width:100%}}
@keyframes reveal{from{opacity:0;transform:translateY(6px);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}
@media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;animation-iteration-count:1!important;transition:none!important}}
`;function p(){let[i,r]=(0,a.useState)(""),[o,l]=(0,a.useState)("idle"),[c,v]=(0,a.useState)(""),[y,b]=(0,a.useState)(""),[f,k]=(0,a.useState)(0),d=(0,a.useRef)(null);(0,a.useEffect)(()=>()=>clearTimeout(d.current),[]);let g=()=>{if(o==="loading")return;let t=i;clearTimeout(d.current),v(t),b(""),l("loading"),k(A=>A+1),d.current=setTimeout(()=>{b(T(t)),l("done")},I)},N=t=>{t.key==="Enter"&&(t.ctrlKey||t.metaKey)&&(t.preventDefault(),g())},s=o==="loading",z=i.length;return(0,e.jsxs)("div",{className:"shell",children:[(0,e.jsx)("style",{children:Y}),(0,e.jsxs)("main",{className:"card",children:[(0,e.jsxs)("header",{className:"head",children:[(0,e.jsx)("div",{className:"logo",children:"AI"}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h1",{className:"title",children:"\u5411 AI \u63D0\u554F"}),(0,e.jsx)("p",{className:"sub",children:"\u8F38\u5165\u4F60\u7684\u554F\u984C\uFF0C\u6211\u6703\u76E1\u529B\u7D66\u51FA\u4E00\u500B\u7C21\u77ED\u56DE\u7B54"})]})]}),(0,e.jsxs)("div",{className:"field",children:[(0,e.jsx)("textarea",{className:"input",placeholder:"\u5728\u9019\u88E1\u8F38\u5165\u4F60\u7684\u554F\u984C\u2026\u2026\uFF08\u53EF\u591A\u884C\uFF09",value:i,onChange:t=>r(t.target.value),onKeyDown:N,"aria-label":"\u63D0\u554F\u5167\u5BB9"}),(0,e.jsxs)("span",{className:"count",children:[z," \u5B57"]})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsxs)("span",{className:"hint",children:[(0,e.jsx)("kbd",{children:"Ctrl"})," / ",(0,e.jsx)("kbd",{children:"\u2318"})," + ",(0,e.jsx)("kbd",{children:"Enter"})," \u5FEB\u901F\u9001\u51FA"]}),(0,e.jsx)("button",{type:"button",className:"btn","data-testid":"go",onClick:g,disabled:s,"aria-busy":s,children:s?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("span",{className:"spinner"}),"\u8655\u7406\u4E2D"]}):"\u9001\u51FA"})]}),(0,e.jsxs)("section",{className:"out","aria-live":"polite",children:[s&&(0,e.jsxs)("div",{className:"loading",children:[(0,e.jsxs)("div",{className:"dots",children:["\u601D\u8003\u4E2D",(0,e.jsx)("i",{}),(0,e.jsx)("i",{}),(0,e.jsx)("i",{})]}),(0,e.jsx)("div",{className:"track",children:(0,e.jsx)("div",{className:"fill"})})]},`l-${f}`),o==="done"&&(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{className:"label",children:[(0,e.jsx)("span",{className:"badge",children:"AI"}),"\u56DE\u7B54"]}),c.trim()&&(0,e.jsxs)("div",{className:"asked",children:[(0,e.jsx)("b",{children:"\u4F60\u554F"}),c.replace(/\s+/g," ")]}),(0,e.jsx)("p",{className:"answer",children:y})]},`d-${f}`),o==="idle"&&(0,e.jsx)("p",{className:"empty",children:"\u56DE\u7B54\u6703\u986F\u793A\u5728\u9019\u88E1\u3002"})]})]})]})}(0,w.createRoot)(document.getElementById("root")).render(h.default.createElement(p));
