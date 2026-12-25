import{b as v}from"./c-57MNAJFG.js";import{a as c,b as l}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var f=r(c(),1),x=r(v(),1);var s=r(c(),1),a=r(l(),1),m=420,g=60,d=m+g,k=1600,i=e=>`NT$${e.toLocaleString("zh-TW")}`,t=e=>String(e).padStart(2,"0"),w=()=>{let e=new Date,n=`${e.getFullYear()}${t(e.getMonth()+1)}${t(e.getDate())}`,o=Math.random().toString(36).slice(2,8).toUpperCase().padEnd(6,"0");return`ORD-${n}-${o}`},y=e=>`${e.getFullYear()}/${t(e.getMonth()+1)}/${t(e.getDate())} ${t(e.getHours())}:${t(e.getMinutes())}`,N=`
*{box-sizing:border-box}
body{margin:0;background:#0a0a0c}
.page{
  min-height:100vh;display:grid;place-items:center;padding:24px;
  font-family:"Noto Sans TC","Microsoft JhengHei","PingFang TC",system-ui,-apple-system,sans-serif;
  color:#f5f1ea;
  background:
    radial-gradient(1000px 600px at 0% -10%,#3b2a19 0%,transparent 60%),
    radial-gradient(900px 560px at 110% 110%,#17263a 0%,transparent 60%),
    #0a0a0c;
}
.card{
  position:relative;width:min(420px,100%);padding:36px 32px 32px;border-radius:28px;
  background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.03));
  border:1px solid rgba(255,255,255,.12);
  backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);
  box-shadow:0 30px 80px -20px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.08);
  animation:rise .7s cubic-bezier(.2,.8,.2,1) both;
}
.eyebrow{font-size:11px;letter-spacing:.32em;text-transform:uppercase;color:#c8a27a}
.title{margin:8px 0 0;font-size:24px;font-weight:600;letter-spacing:.02em}
.divider{height:1px;margin:24px 0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.18),transparent)}
.row{display:flex;justify-content:space-between;align-items:center;gap:16px;font-size:15px;color:rgba(245,241,234,.72);margin:12px 0}
.val{font-variant-numeric:tabular-nums;color:#f5f1ea}
.item-name small{display:block;margin-top:4px;font-size:12px;color:rgba(245,241,234,.45)}
.total{display:flex;justify-content:space-between;align-items:baseline;margin-top:6px}
.total .label{font-size:14px;color:rgba(245,241,234,.72)}
.amount{
  font-size:32px;font-weight:600;letter-spacing:-.01em;font-variant-numeric:tabular-nums;
  background:linear-gradient(120deg,#f5e6c8,#c8a27a);-webkit-background-clip:text;background-clip:text;color:transparent;
}
.btn{
  width:100%;height:54px;margin-top:28px;border:0;border-radius:16px;cursor:pointer;
  display:flex;align-items:center;justify-content:center;gap:10px;
  background:linear-gradient(135deg,#e8c99a,#b8895a);color:#1a120a;
  font:inherit;font-size:16px;font-weight:600;letter-spacing:.06em;
  box-shadow:0 12px 30px -10px rgba(200,162,122,.6);
  transition:transform .2s,box-shadow .2s,filter .2s;
}
.btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 18px 40px -12px rgba(200,162,122,.75)}
.btn:active:not(:disabled){transform:translateY(0) scale(.99)}
.btn:focus-visible{outline:2px solid #e8c99a;outline-offset:3px}
.btn:disabled{cursor:default;filter:saturate(.7) brightness(.95)}
.spinner{width:18px;height:18px;border-radius:50%;border:2px solid rgba(26,18,10,.25);border-top-color:#1a120a;animation:spin .8s linear infinite}
.secure{margin:14px 0 0;text-align:center;font-size:12px;color:rgba(245,241,234,.45);letter-spacing:.04em}
.receipt{text-align:center;animation:fadeIn .6s ease both}
.check{width:76px;height:76px;margin:8px auto 18px;display:block}
.check circle{stroke:#c8a27a;stroke-width:2;fill:none;stroke-dasharray:157;stroke-dashoffset:157;animation:draw .8s ease forwards}
.check path{stroke:#e8c99a;stroke-width:3;fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:50;stroke-dashoffset:50;animation:draw .5s .7s ease forwards}
.receipt h2{margin:0;font-size:26px;font-weight:600;letter-spacing:.02em}
.sub{margin:8px 0 0;font-size:14px;color:rgba(245,241,234,.55)}
.meta{margin-top:26px;padding:6px 18px;text-align:left;border-radius:16px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.08)}
.meta .row{margin:12px 0}
.order-no{font-family:ui-monospace,Consolas,monospace;font-size:13px;letter-spacing:.04em;color:#e8c99a}
@keyframes rise{from{opacity:0;transform:translateY(24px) scale(.98)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;animation-delay:0ms!important}}
`;function p(){let[e,n]=(0,s.useState)("idle"),[o,b]=(0,s.useState)(null);(0,s.useEffect)(()=>{if(e!=="processing")return;let h=setTimeout(()=>{b({no:w(),time:y(new Date)}),n("paid")},k);return()=>clearTimeout(h)},[e]);let u=()=>{e==="idle"&&n("processing")};return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("style",{children:N}),(0,a.jsx)("main",{className:"page",children:(0,a.jsx)("section",{className:"card",children:e!=="paid"?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("div",{className:"eyebrow",children:"Checkout"}),(0,a.jsx)("h1",{className:"title",children:"\u4ED8\u6B3E\u78BA\u8A8D"}),(0,a.jsx)("div",{className:"divider"}),(0,a.jsxs)("div",{className:"row",children:[(0,a.jsxs)("span",{className:"item-name",children:["\u5496\u5561\u8C46",(0,a.jsx)("small",{children:"\u7CBE\u9078\u55AE\u54C1 \xB7 227g"})]}),(0,a.jsx)("span",{className:"val",children:i(m)})]}),(0,a.jsxs)("div",{className:"row",children:[(0,a.jsx)("span",{children:"\u904B\u8CBB"}),(0,a.jsx)("span",{className:"val",children:i(g)})]}),(0,a.jsx)("div",{className:"divider"}),(0,a.jsxs)("div",{className:"total",children:[(0,a.jsx)("span",{className:"label",children:"\u5408\u8A08"}),(0,a.jsx)("span",{className:"amount",children:i(d)})]}),(0,a.jsx)("button",{"data-testid":"go",className:"btn",onClick:u,disabled:e==="processing",children:e==="processing"?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("span",{className:"spinner"}),"\u8655\u7406\u4E2D\u2026"]}):"\u78BA\u8A8D\u4ED8\u6B3E"}),(0,a.jsx)("p",{className:"secure",children:"\u5B89\u5168\u52A0\u5BC6\u4ED8\u6B3E"})]}):(0,a.jsxs)("div",{className:"receipt",children:[(0,a.jsxs)("svg",{className:"check",viewBox:"0 0 80 80","aria-hidden":"true",children:[(0,a.jsx)("circle",{cx:"40",cy:"40",r:"25"}),(0,a.jsx)("path",{d:"M28 41 L37 50 L53 32"})]}),(0,a.jsx)("h2",{children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,a.jsx)("p",{className:"sub",children:"\u611F\u8B1D\u60A8\u7684\u8CFC\u8CB7\uFF0C\u6211\u5011\u5C07\u76E1\u5FEB\u70BA\u60A8\u51FA\u8CA8"}),(0,a.jsxs)("div",{className:"meta",children:[(0,a.jsxs)("div",{className:"row",children:[(0,a.jsx)("span",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,a.jsx)("span",{className:"order-no",children:o.no})]}),(0,a.jsxs)("div",{className:"row",children:[(0,a.jsx)("span",{children:"\u4ED8\u6B3E\u6642\u9593"}),(0,a.jsx)("span",{className:"val",children:o.time})]}),(0,a.jsxs)("div",{className:"row",children:[(0,a.jsx)("span",{children:"\u4ED8\u6B3E\u91D1\u984D"}),(0,a.jsx)("span",{className:"val",children:i(d)})]})]})]})})})]})}(0,x.createRoot)(document.getElementById("root")).render(f.default.createElement(p));
