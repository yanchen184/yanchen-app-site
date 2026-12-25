import{b as z}from"./c-57MNAJFG.js";import{a as g,b as f}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var x=o(g(),1),h=o(z(),1);var t=o(g(),1),e=o(f(),1),A=`
*{box-sizing:border-box;margin:0;padding:0}
html,body,#root{height:100%}
body{background:#07080f}

.app{
  min-height:100vh;display:grid;place-items:center;padding:32px 20px;
  background:#07080f;color:#e8eaf6;
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;
  position:relative;overflow:hidden;
}
.blob{position:absolute;border-radius:50%;filter:blur(90px);opacity:.45;pointer-events:none;animation:drift 22s ease-in-out infinite alternate}
.grain{position:absolute;inset:0;pointer-events:none;opacity:.05;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}

.card{
  position:relative;z-index:1;width:min(660px,100%);padding:30px;border-radius:28px;
  background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.025));
  border:1px solid rgba(255,255,255,.12);
  box-shadow:0 40px 100px -20px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.12);
  backdrop-filter:blur(22px) saturate(140%);-webkit-backdrop-filter:blur(22px) saturate(140%);
  animation:enter .8s cubic-bezier(.2,.7,.2,1) both;
}

.head{display:flex;align-items:center;gap:12px;margin-bottom:22px}
.logo{
  width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex-shrink:0;
  background:linear-gradient(135deg,#818cf8,#c084fc 60%,#67e8f9);
  box-shadow:0 8px 24px -6px rgba(129,140,248,.7);font-weight:700;color:#fff;font-size:16px;
}
.title{font-size:20px;font-weight:650;letter-spacing:.2px}
.sub{font-size:13px;color:rgba(232,234,246,.55);margin-top:2px}

.field{position:relative}
.textarea{
  width:100%;min-height:132px;resize:vertical;padding:18px 18px 40px;border-radius:18px;
  background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1);color:inherit;
  font:inherit;font-size:16px;line-height:1.65;outline:none;
  transition:border-color .25s,box-shadow .25s,background .25s;
}
.textarea::placeholder{color:rgba(232,234,246,.35)}
.textarea:focus{border-color:rgba(129,140,248,.75);box-shadow:0 0 0 4px rgba(129,140,248,.16);background:rgba(0,0,0,.36)}
.count{position:absolute;right:14px;bottom:11px;font-size:12px;color:rgba(232,234,246,.4);pointer-events:none;font-variant-numeric:tabular-nums}

.foot{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px;flex-wrap:wrap}
.hint{font-size:12.5px;color:rgba(232,234,246,.5)}
kbd{
  font-family:inherit;font-size:11px;padding:2px 6px;border-radius:6px;margin:0 2px;
  background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:rgba(232,234,246,.8);
}

.btn{
  position:relative;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;gap:10px;
  min-width:132px;height:46px;padding:0 24px;border:none;border-radius:14px;cursor:pointer;
  font:inherit;font-size:15px;font-weight:600;color:#fff;letter-spacing:.3px;
  background:linear-gradient(135deg,#6366f1,#a855f7 55%,#ec4899);
  box-shadow:0 12px 30px -10px rgba(168,85,247,.8),inset 0 1px 0 rgba(255,255,255,.25);
  transition:transform .2s,box-shadow .2s,opacity .2s;
}
.btn::after{
  content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);
  transform:translateX(-120%);transition:transform .7s;
}
.btn:not(:disabled):hover{transform:translateY(-2px);box-shadow:0 18px 40px -10px rgba(168,85,247,.95),inset 0 1px 0 rgba(255,255,255,.3)}
.btn:not(:disabled):hover::after{transform:translateX(120%)}
.btn:not(:disabled):active{transform:translateY(0) scale(.97)}
.btn:focus-visible{outline:none;box-shadow:0 0 0 3px #07080f,0 0 0 5px #a78bfa}
.btn:disabled{cursor:wait;opacity:.85}

.spinner{width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;animation:spin .8s linear infinite}

.progress{position:absolute;left:0;right:0;bottom:0;height:2px;background:rgba(255,255,255,.06);overflow:hidden;border-radius:0 0 28px 28px}
.progress span{
  display:block;height:100%;transform-origin:left;transform:scaleX(0);
  background:linear-gradient(90deg,#818cf8,#c084fc,#67e8f9);animation:fill 5s linear forwards;
}

.answer{
  margin-top:24px;padding:18px 20px;border-radius:18px;position:relative;
  background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);
  animation:fadeUp .5s cubic-bezier(.2,.7,.2,1) both;
}
.label{display:flex;align-items:center;gap:8px;font-size:12px;letter-spacing:.8px;text-transform:uppercase;color:rgba(165,180,252,.85);margin-bottom:10px;font-weight:600}
.dot-ai{width:6px;height:6px;border-radius:50%;background:#a5b4fc;box-shadow:0 0 10px #a5b4fc}
.reply{font-size:16px;line-height:1.7;color:#f1f2fb;word-break:break-word}

.thinking{display:flex;align-items:center;gap:6px;height:24px}
.thinking i{
  width:7px;height:7px;border-radius:50%;background:linear-gradient(135deg,#a5b4fc,#f0abfc);
  animation:bounce 1.1s ease-in-out infinite;
}
.thinking i:nth-child(2){animation-delay:.15s}
.thinking i:nth-child(3){animation-delay:.3s}
.thinking-text{margin-left:8px;font-size:14px;color:rgba(232,234,246,.6)}

@keyframes spin{to{transform:rotate(360deg)}}
@keyframes fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes enter{from{opacity:0;transform:translateY(18px) scale(.985);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}
@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes bounce{0%,100%{transform:translateY(0);opacity:.5}50%{transform:translateY(-6px);opacity:1}}
@keyframes drift{from{transform:translate(0,0) scale(1)}to{transform:translate(60px,-40px) scale(1.15)}}

@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}
}
`,m=["\u9019\u662F\u500B\u597D\u554F\u984C\uFF0C\u5EFA\u8B70\u5148\u62C6\u6210\u4E09\u500B\u5C0F\u6B65\u9A5F\uFF0C\u518D\u9010\u4E00\u8655\u7406\u3002","\u7B54\u6848\u53EF\u80FD\u6BD4\u4F60\u60F3\u50CF\u7684\u7C21\u55AE\uFF0C\u5148\u5F9E\u6700\u5C0F\u7684\u53EF\u884C\u7248\u672C\u958B\u59CB\u3002","\u76EE\u524D\u8CC7\u8A0A\u9084\u4E0D\u8DB3\u4EE5\u7D66\u51FA\u5B8C\u6574\u7D50\u8AD6\uFF0C\u4F46\u65B9\u5411\u5927\u81F4\u6E05\u695A\u4E86\u3002","\u6211\u7684\u5EFA\u8B70\u662F\uFF1A\u5148\u52D5\u624B\u505A\uFF0C\u518D\u6839\u64DA\u7D50\u679C\u8ABF\u6574\u65B9\u5411\u3002","\u9019\u503C\u5F97\u6DF1\u5165\u601D\u8003\uFF0C\u4E0D\u59A8\u5148\u5217\u51FA\u4F60\u6700\u5728\u610F\u7684\u4E09\u500B\u689D\u4EF6\u3002"];function I(a){if(!a)return"\u4F60\u6C92\u6709\u8F38\u5165\u4EFB\u4F55\u5167\u5BB9\uFF0C\u4F46\u6709\u6642\u6C89\u9ED8\u672C\u8EAB\u4E5F\u662F\u4E00\u7A2E\u7B54\u6848\u3002";let n=0;for(let l of a)n=n*31+l.charCodeAt(0)>>>0;return`\u95DC\u65BC\u300C${a.length>18?a.slice(0,18)+"\u2026":a}\u300D\uFF1A${m[n%m.length]}`}function p(){let[a,n]=(0,t.useState)(""),[s,l]=(0,t.useState)("idle"),[u,c]=(0,t.useState)(""),[y,v]=(0,t.useState)(0),d=(0,t.useRef)(null),k=(0,t.useRef)(null);(0,t.useEffect)(()=>()=>clearTimeout(d.current),[]);let b=()=>{if(s==="loading")return;let i=a.trim();clearTimeout(d.current),l("loading"),c(""),v(N=>N+1),d.current=setTimeout(()=>{c(I(i)),l("done")},5e3)},w=i=>{i.key==="Enter"&&(i.ctrlKey||i.metaKey)&&(i.preventDefault(),b())},r=s==="loading";return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:A}),(0,e.jsxs)("div",{className:"app",children:[(0,e.jsx)("div",{className:"blob",style:{width:420,height:420,top:"-10%",left:"-8%",background:"#6366f1"}}),(0,e.jsx)("div",{className:"blob",style:{width:380,height:380,bottom:"-12%",right:"-6%",background:"#ec4899",animationDelay:"-6s"}}),(0,e.jsx)("div",{className:"blob",style:{width:300,height:300,top:"40%",left:"55%",background:"#22d3ee",opacity:.25,animationDelay:"-12s"}}),(0,e.jsx)("div",{className:"grain"}),(0,e.jsxs)("main",{className:"card",children:[(0,e.jsxs)("header",{className:"head",children:[(0,e.jsx)("div",{className:"logo",children:"AI"}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"title",children:"\u5411 AI \u63D0\u554F"}),(0,e.jsx)("div",{className:"sub",children:"\u8F38\u5165\u4EFB\u4F55\u554F\u984C\uFF0C\u53D6\u5F97\u4E00\u500B\u7C21\u6F54\u7684\u56DE\u7B54"})]})]}),(0,e.jsxs)("div",{className:"field",children:[(0,e.jsx)("textarea",{ref:k,className:"textarea",placeholder:"\u5728\u9019\u88E1\u8F38\u5165\u4F60\u7684\u554F\u984C\u2026\uFF08\u53EF\u7559\u7A7A\uFF09",value:a,onChange:i=>n(i.target.value),onKeyDown:w,disabled:r,"aria-label":"\u554F\u984C\u8F38\u5165\u6846"}),(0,e.jsxs)("span",{className:"count",children:[a.length," \u5B57"]})]}),(0,e.jsxs)("div",{className:"foot",children:[(0,e.jsxs)("div",{className:"hint",children:["\u6309 ",(0,e.jsx)("kbd",{children:"Ctrl"})," + ",(0,e.jsx)("kbd",{children:"Enter"})," \u5FEB\u901F\u9001\u51FA"]}),(0,e.jsx)("button",{type:"button",className:"btn","data-testid":"go",onClick:b,disabled:r,"aria-busy":r,children:r?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("span",{className:"spinner"}),"\u8655\u7406\u4E2D"]}):"\u9001\u51FA"})]}),s!=="idle"&&(0,e.jsxs)("section",{className:"answer","aria-live":"polite",children:[(0,e.jsxs)("div",{className:"label",children:[(0,e.jsx)("span",{className:"dot-ai"}),"AI \u56DE\u7B54"]}),r?(0,e.jsxs)("div",{className:"thinking",role:"status",children:[(0,e.jsx)("i",{}),(0,e.jsx)("i",{}),(0,e.jsx)("i",{}),(0,e.jsx)("span",{className:"thinking-text",children:"\u6B63\u5728\u601D\u8003\u4E2D\u2026"})]}):(0,e.jsx)("p",{className:"reply",children:u})]}),r&&(0,e.jsx)("div",{className:"progress",children:(0,e.jsx)("span",{})},y)]})]})]})}(0,h.createRoot)(document.getElementById("root")).render(x.default.createElement(p));
