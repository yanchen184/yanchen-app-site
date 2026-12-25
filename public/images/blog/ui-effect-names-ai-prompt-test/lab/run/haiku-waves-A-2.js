import{b as N}from"./c-57MNAJFG.js";import{a as m,b as g}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var f=r(m(),1),x=r(N(),1);var i=r(m(),1),a=r(g(),1),o=420,p=60,b=o+p,t=e=>`NT$ ${e.toLocaleString("zh-TW")}`;function k(){let e=new Date,s=`${e.getFullYear()}${String(e.getMonth()+1).padStart(2,"0")}${String(e.getDate()).padStart(2,"0")}`,n=Math.random().toString(36).slice(2,8).toUpperCase();return`ORD-${s}-${n}`}var z=`
*{box-sizing:border-box;margin:0;padding:0}
.page{
  min-height:100vh;display:grid;place-items:center;padding:24px;
  background:
    radial-gradient(ellipse at 20% 0%,rgba(201,169,110,.18),transparent 55%),
    radial-gradient(ellipse at 90% 100%,rgba(120,90,255,.12),transparent 50%),
    #0a0a0d;
  font-family:"PingFang TC","Microsoft JhengHei","Noto Sans TC",system-ui,sans-serif;
  color:#f5f1e8;
}
.card{
  width:100%;max-width:420px;border-radius:28px;padding:34px 30px;
  background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.02));
  border:1px solid rgba(255,255,255,.12);
  box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.08);
  backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);
  animation:rise .6s cubic-bezier(.2,.7,.2,1);
}
.view{animation:fade .5s ease}
.eyebrow{font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#c9a96e;margin-bottom:10px}
.title{font-family:Georgia,"Times New Roman",serif;font-size:28px;font-weight:400;letter-spacing:.01em;margin-bottom:26px}
.item{display:flex;justify-content:space-between;align-items:baseline;gap:12px}
.item-name{font-size:16px;font-weight:500}
.item-note{font-size:12px;color:rgba(245,241,232,.5);margin-top:4px}
.item-price{font-size:15px;color:rgba(245,241,232,.85);font-variant-numeric:tabular-nums}
.divider{height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.18),transparent);margin:22px 0}
.dashed{border-top:1px dashed rgba(255,255,255,.18);margin:22px 0;height:0}
.row{display:flex;justify-content:space-between;font-size:14px;color:rgba(245,241,232,.6);margin-bottom:10px}
.row span:last-child{font-variant-numeric:tabular-nums}
.total-row{display:flex;justify-content:space-between;align-items:baseline;margin-top:14px}
.total-label{font-size:14px;color:rgba(245,241,232,.7)}
.total-amount{
  font-family:Georgia,"Times New Roman",serif;font-size:30px;
  background:linear-gradient(135deg,#f3e2bd,#c9a96e);
  -webkit-background-clip:text;background-clip:text;color:transparent;
  font-variant-numeric:tabular-nums;
}
.btn{
  width:100%;margin-top:28px;padding:17px;border:0;border-radius:16px;cursor:pointer;
  background:linear-gradient(135deg,#f0d9ab,#b8925a);color:#1a1208;
  font-size:16px;font-weight:600;letter-spacing:.06em;
  box-shadow:0 12px 32px rgba(201,169,110,.32),inset 0 1px 0 rgba(255,255,255,.5);
  transition:transform .2s ease,box-shadow .2s ease,opacity .2s ease;
  display:flex;align-items:center;justify-content:center;
}
.btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 16px 40px rgba(201,169,110,.42),inset 0 1px 0 rgba(255,255,255,.5)}
.btn:active:not(:disabled){transform:translateY(0) scale(.99)}
.btn:disabled{opacity:.75;cursor:wait}
.btn:focus-visible{outline:2px solid #f0d9ab;outline-offset:3px}
.spinner{
  width:16px;height:16px;border-radius:50%;margin-right:10px;
  border:2px solid rgba(26,18,8,.25);border-top-color:#1a1208;
  animation:spin .8s linear infinite;
}
.check-wrap{display:flex;justify-content:center;margin:6px 0 22px}
.check{
  width:76px;height:76px;border-radius:50%;display:grid;place-items:center;
  background:radial-gradient(circle at 30% 25%,#f6e6c3,#b8925a 70%);
  box-shadow:0 0 0 8px rgba(201,169,110,.12),0 16px 40px rgba(201,169,110,.35);
  animation:pop .6s cubic-bezier(.2,.8,.2,1);
}
.check svg{stroke:#1a1208;stroke-width:3;fill:none;stroke-linecap:round;stroke-linejoin:round;
  stroke-dasharray:30;stroke-dashoffset:30;animation:draw .5s .3s ease forwards}
.done-title{text-align:center;font-family:Georgia,"Times New Roman",serif;font-size:26px;font-weight:400;margin-bottom:6px}
.done-sub{text-align:center;font-size:13px;color:rgba(245,241,232,.5);margin-bottom:6px}
.meta{display:flex;justify-content:space-between;font-size:13px;color:rgba(245,241,232,.55);margin-bottom:10px;gap:12px}
.meta b{font-weight:500;color:#f5f1e8;font-variant-numeric:tabular-nums;letter-spacing:.02em;text-align:right}
.ghost{
  width:100%;margin-top:22px;padding:12px;border-radius:14px;cursor:pointer;
  background:transparent;border:1px solid rgba(255,255,255,.14);color:rgba(245,241,232,.7);
  font-size:14px;transition:background .2s ease,color .2s ease;
}
.ghost:hover{background:rgba(255,255,255,.06);color:#f5f1e8}
@keyframes rise{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pop{0%{transform:scale(.5);opacity:0}70%{transform:scale(1.06);opacity:1}100%{transform:scale(1)}}
@keyframes draw{to{stroke-dashoffset:0}}
`;function d(){let[e,s]=(0,i.useState)("idle"),[n,c]=(0,i.useState)(""),[u,l]=(0,i.useState)("");(0,i.useEffect)(()=>{if(e!=="processing")return;let w=setTimeout(()=>{let y=new Date;c(k()),l(y.toLocaleString("zh-TW",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:!1})),s("paid")},1400);return()=>clearTimeout(w)},[e]);let h=()=>{e==="idle"&&s("processing")},v=()=>{c(""),l(""),s("idle")};return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("style",{children:z}),(0,a.jsx)("main",{className:"page",children:(0,a.jsx)("section",{className:"card","aria-live":"polite",children:e!=="paid"?(0,a.jsxs)("div",{className:"view",children:[(0,a.jsx)("p",{className:"eyebrow",children:"Checkout"}),(0,a.jsx)("h1",{className:"title",children:"\u8A02\u55AE\u6458\u8981"}),(0,a.jsxs)("div",{className:"item",children:[(0,a.jsxs)("div",{children:[(0,a.jsx)("div",{className:"item-name",children:"\u7CBE\u54C1\u5496\u5561\u8C46"}),(0,a.jsx)("div",{className:"item-note",children:"\u8863\u7D22\u6BD4\u4E9E \xB7 \u6DFA\u7119 \xB7 200g"})]}),(0,a.jsx)("div",{className:"item-price",children:t(o)})]}),(0,a.jsx)("div",{className:"divider"}),(0,a.jsxs)("div",{className:"row",children:[(0,a.jsx)("span",{children:"\u5546\u54C1\u5C0F\u8A08"}),(0,a.jsx)("span",{children:t(o)})]}),(0,a.jsxs)("div",{className:"row",children:[(0,a.jsx)("span",{children:"\u904B\u8CBB"}),(0,a.jsx)("span",{children:t(p)})]}),(0,a.jsxs)("div",{className:"total-row",children:[(0,a.jsx)("span",{className:"total-label",children:"\u5408\u8A08"}),(0,a.jsx)("span",{className:"total-amount",children:t(b)})]}),(0,a.jsx)("button",{type:"button","data-testid":"go",className:"btn",onClick:h,disabled:e==="processing",children:e==="processing"?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("span",{className:"spinner"}),"\u4ED8\u6B3E\u8655\u7406\u4E2D\u2026"]}):"\u78BA\u8A8D\u4ED8\u6B3E"})]},"summary"):(0,a.jsxs)("div",{className:"view",children:[(0,a.jsx)("div",{className:"check-wrap",children:(0,a.jsx)("div",{className:"check",children:(0,a.jsx)("svg",{width:"34",height:"34",viewBox:"0 0 24 24","aria-hidden":"true",children:(0,a.jsx)("polyline",{points:"5 12.5 10 17.5 19 7"})})})}),(0,a.jsx)("h1",{className:"done-title",children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,a.jsx)("p",{className:"done-sub",children:"\u611F\u8B1D\u60A8\u7684\u8A02\u8CFC\uFF0C\u6211\u5011\u5C07\u76E1\u5FEB\u70BA\u60A8\u51FA\u8CA8"}),(0,a.jsx)("div",{className:"dashed"}),(0,a.jsxs)("div",{className:"meta",children:[(0,a.jsx)("span",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,a.jsx)("b",{children:n})]}),(0,a.jsxs)("div",{className:"meta",children:[(0,a.jsx)("span",{children:"\u4ED8\u6B3E\u6642\u9593"}),(0,a.jsx)("b",{children:u})]}),(0,a.jsxs)("div",{className:"meta",children:[(0,a.jsx)("span",{children:"\u5546\u54C1"}),(0,a.jsx)("b",{children:"\u7CBE\u54C1\u5496\u5561\u8C46"})]}),(0,a.jsxs)("div",{className:"meta",children:[(0,a.jsx)("span",{children:"\u904B\u8CBB"}),(0,a.jsx)("b",{children:t(p)})]}),(0,a.jsx)("div",{className:"dashed"}),(0,a.jsxs)("div",{className:"total-row",children:[(0,a.jsx)("span",{className:"total-label",children:"\u5BE6\u4ED8\u91D1\u984D"}),(0,a.jsx)("span",{className:"total-amount",children:t(b)})]}),(0,a.jsx)("button",{type:"button",className:"ghost",onClick:v,children:"\u8FD4\u56DE\u6458\u8981"})]},"receipt")})})]})}(0,x.createRoot)(document.getElementById("root")).render(f.default.createElement(d));
