import{b as g}from"./c-57MNAJFG.js";import{a as d,b as l}from"./c-K5K75P3W.js";import{b as e}from"./c-427Z5ASM.js";var p=e(d(),1),c=e(g(),1);var t=e(d(),1),a=e(l(),1),f=`
.ai-app{
  position:fixed;inset:0;display:grid;place-items:center;padding:24px;overflow:auto;
  background:
    radial-gradient(900px 600px at 15% -10%,rgba(139,92,246,.35),transparent 60%),
    radial-gradient(800px 600px at 110% 110%,rgba(236,72,153,.25),transparent 60%),
    #07070d;
  color:#f5f5fa;
  font-family:"Segoe UI",system-ui,-apple-system,"Noto Sans TC","Microsoft JhengHei",sans-serif;
}
.ai-card{
  width:368px;padding:24px;border-radius:28px;
  display:flex;flex-direction:column;gap:20px;
  background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.02));
  border:1px solid rgba(255,255,255,.12);
  box-shadow:0 30px 80px -20px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.08);
  backdrop-filter:blur(24px);
  -webkit-backdrop-filter:blur(24px);
}
.ai-head{display:flex;justify-content:space-between;align-items:center}
.ai-title{font-size:15px;font-weight:600;letter-spacing:.02em}
.ai-badge{
  font-size:11px;letter-spacing:.12em;text-transform:uppercase;
  padding:5px 10px;border-radius:999px;
  background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);
  color:#c9c6e0;
}
.ai-frame{
  position:relative;width:320px;height:320px;margin:0 auto;
  border-radius:20px;overflow:hidden;
  background:#11111c;
  border:1px solid rgba(255,255,255,.08);
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.3),0 20px 50px -25px rgba(139,92,246,.5);
}
.ai-idle{
  position:absolute;inset:0;display:flex;flex-direction:column;
  align-items:center;justify-content:center;gap:16px;
  color:#8d8aa8;font-size:14px;letter-spacing:.03em;
}
.ai-orb-idle{
  width:64px;height:64px;border-radius:50%;opacity:.45;filter:blur(.5px);
  background:conic-gradient(from 0deg,#8b5cf6,#ec4899,#f59e0b,#8b5cf6);
  animation:ai-spin 8s linear infinite;
}
.ai-loading{
  position:absolute;inset:0;display:flex;flex-direction:column;
  align-items:center;justify-content:center;gap:18px;
  background:radial-gradient(circle at 50% 45%,rgba(139,92,246,.25),transparent 65%);
}
.ai-loading::before{
  content:"";position:absolute;inset:0;
  background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.08) 50%,transparent 70%);
  background-size:200% 100%;
  animation:ai-shine 1.6s linear infinite;
}
.ai-orb{
  width:76px;height:76px;border-radius:50%;
  background:conic-gradient(from 0deg,#8b5cf6,#ec4899,#f59e0b,#8b5cf6);
  box-shadow:0 0 40px rgba(236,72,153,.45);
  animation:ai-spin 1.6s linear infinite;
}
.ai-hint{position:relative;font-size:13px;color:#b9b5d6;letter-spacing:.06em}
.ai-bar{position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,.06)}
.ai-bar span{
  display:block;height:100%;width:0;
  background:linear-gradient(90deg,#8b5cf6,#ec4899);
  box-shadow:0 0 12px #ec4899;
  animation:ai-fill 4s linear forwards;
}
.ai-img{
  width:100%;height:100%;display:block;object-fit:cover;
  animation:ai-reveal .9s cubic-bezier(.2,.7,.2,1) both;
}
.ai-btn{
  position:relative;width:100%;height:52px;border:0;border-radius:16px;
  display:flex;align-items:center;justify-content:center;
  font-family:inherit;font-size:15px;font-weight:600;letter-spacing:.06em;
  color:#fff;cursor:pointer;
  background:linear-gradient(135deg,#8b5cf6,#ec4899 60%,#f59e0b);
  background-size:200% 200%;
  box-shadow:0 12px 32px -10px rgba(236,72,153,.7),inset 0 1px 0 rgba(255,255,255,.25);
  transition:transform .2s,box-shadow .2s,filter .2s,background-position .6s;
}
.ai-btn:hover:not(:disabled){
  transform:translateY(-2px);
  background-position:100% 50%;
  box-shadow:0 16px 40px -10px rgba(236,72,153,.8),inset 0 1px 0 rgba(255,255,255,.3);
}
.ai-btn:active:not(:disabled){transform:scale(.98)}
.ai-btn:focus-visible{outline:2px solid #fff;outline-offset:3px}
.ai-btn:disabled{cursor:wait;filter:saturate(.6) brightness(.9)}
.ai-spinner{
  width:16px;height:16px;margin-right:10px;border-radius:50%;
  border:2px solid rgba(255,255,255,.35);border-top-color:#fff;
  animation:ai-spin .8s linear infinite;
}
@keyframes ai-spin{to{transform:rotate(360deg)}}
@keyframes ai-shine{from{background-position:200% 0}to{background-position:-200% 0}}
@keyframes ai-fill{to{width:100%}}
@keyframes ai-reveal{
  from{opacity:0;transform:scale(1.08);filter:blur(14px)}
  to{opacity:1;transform:none;filter:none}
}
`;function r(){let[i,n]=(0,t.useState)("idle"),[o,s]=(0,t.useState)(!1);return(0,t.useEffect)(()=>{if(i!=="loading")return;let b=setTimeout(()=>n("done"),4e3);return()=>clearTimeout(b)},[i]),(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("style",{children:f}),(0,a.jsx)("main",{className:"ai-app",children:(0,a.jsxs)("section",{className:"ai-card",children:[(0,a.jsxs)("header",{className:"ai-head",children:[(0,a.jsx)("span",{className:"ai-title",children:"AI \u5F71\u50CF\u751F\u6210"}),(0,a.jsx)("span",{className:"ai-badge",children:i==="loading"?"Generating":i==="done"?"Ready":"Idle"})]}),(0,a.jsxs)("div",{className:"ai-frame","aria-busy":i==="loading","aria-live":"polite",children:[i==="idle"&&(0,a.jsxs)("div",{className:"ai-idle",children:[(0,a.jsx)("div",{className:"ai-orb-idle"}),(0,a.jsx)("span",{children:"\u6309\u4E0B\u6309\u9215\uFF0C\u958B\u59CB\u5275\u4F5C"})]}),i==="loading"&&(0,a.jsxs)("div",{className:"ai-loading",children:[(0,a.jsx)("div",{className:"ai-orb"}),(0,a.jsx)("span",{className:"ai-hint",children:"AI \u6B63\u5728\u7E6A\u88FD\u4E2D\u2026"}),(0,a.jsx)("div",{className:"ai-bar",children:(0,a.jsx)("span",{})})]}),i==="done"&&!o&&(0,a.jsx)("img",{className:"ai-img",src:"./photo.jpg",alt:"AI \u7522\u751F\u7684\u5716\u7247",onError:()=>s(!0)}),i==="done"&&o&&(0,a.jsx)("div",{className:"ai-idle",children:(0,a.jsx)("span",{children:"\u5716\u7247\u8F09\u5165\u5931\u6557"})})]}),(0,a.jsxs)("button",{"data-testid":"go",className:"ai-btn",onClick:()=>{i!=="loading"&&(s(!1),n("loading"))},disabled:i==="loading",children:[i==="loading"&&(0,a.jsx)("span",{className:"ai-spinner"}),i==="loading"?"\u7522\u751F\u4E2D\u2026":i==="done"?"\u91CD\u65B0\u7522\u751F":"\u7522\u751F"]})]})})]})}(0,c.createRoot)(document.getElementById("root")).render(p.default.createElement(r));
