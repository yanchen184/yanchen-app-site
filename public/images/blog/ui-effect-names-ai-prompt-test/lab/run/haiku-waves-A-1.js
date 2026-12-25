import{b as S}from"./c-57MNAJFG.js";import{a as b,b as m}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var u=i(b(),1),h=i(S(),1);var r=i(b(),1),e=i(m(),1),f=[{id:1,name:"\u5496\u5561\u8C46",desc:"\u6DF1\u7119\u30FB\u55AE\u54C1\u6DF7\u5408 250g",price:420}],x=60,C=`
*{box-sizing:border-box}
.page{
  min-height:100vh;display:grid;place-items:center;padding:24px;
  background:
    radial-gradient(900px 520px at 15% -10%,rgba(201,150,90,.22),transparent 60%),
    radial-gradient(800px 480px at 110% 110%,rgba(46,110,104,.25),transparent 55%),
    #0c0a09;
  font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;
  color:#f5efe6;
}
.card{
  position:relative;width:100%;max-width:400px;border-radius:28px;padding:32px 30px;
  background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,.03));
  border:1px solid rgba(255,255,255,.12);
  box-shadow:0 40px 90px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.12);
  backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);
  overflow:hidden;
}
.card::before{
  content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(120deg,transparent 30%,rgba(255,255,255,.05) 50%,transparent 70%);
}
.eyebrow{font-size:11px;letter-spacing:.32em;text-transform:uppercase;color:#c9965a;margin:0 0 8px}
.title{font-family:"Didot","Noto Serif TC","Songti TC",serif;font-size:26px;font-weight:600;margin:0 0 24px;letter-spacing:.02em}
.row{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;font-size:15px;margin:12px 0;color:rgba(245,239,230,.78)}
.row small{display:block;font-size:12px;color:rgba(245,239,230,.45);margin-top:4px}
.row b{font-weight:500;font-variant-numeric:tabular-nums;color:#f5efe6;white-space:nowrap}
.dash{border:0;border-top:1px dashed rgba(255,255,255,.18);margin:20px 0}
.totalRow{display:flex;justify-content:space-between;align-items:baseline;margin:4px 0 28px}
.totalLabel{font-size:14px;color:rgba(245,239,230,.7);letter-spacing:.1em}
.total{font-size:30px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.01em;
  background:linear-gradient(135deg,#fff3da,#d9a86c);-webkit-background-clip:text;background-clip:text;color:transparent}
.btn{
  position:relative;width:100%;padding:16px;border:0;border-radius:16px;cursor:pointer;
  font-size:16px;font-weight:600;letter-spacing:.14em;color:#1b130c;
  background:linear-gradient(135deg,#f6e2b6,#c9965a);
  box-shadow:0 12px 32px rgba(201,150,90,.35),inset 0 1px 0 rgba(255,255,255,.5);
  transition:transform .18s ease,box-shadow .18s ease,opacity .2s;
  display:flex;align-items:center;justify-content:center;gap:10px;overflow:hidden;
}
.btn:hover{transform:translateY(-1px);box-shadow:0 16px 40px rgba(201,150,90,.45),inset 0 1px 0 rgba(255,255,255,.5)}
.btn:active{transform:scale(.985)}
.btn:disabled{opacity:.8;cursor:wait;transform:none}
.btn::after{
  content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;
  background:linear-gradient(100deg,transparent,rgba(255,255,255,.6),transparent);
  transform:skewX(-20deg);animation:shine 3.2s ease-in-out infinite;
}
.btn:disabled::after{animation:none;opacity:0}
.secure{display:flex;align-items:center;justify-content:center;gap:6px;font-size:12px;color:rgba(245,239,230,.42);margin-top:16px;letter-spacing:.04em}
.spin{width:18px;height:18px;border-radius:50%;border:2px solid rgba(27,19,12,.25);border-top-color:#1b130c;animation:rot .8s linear infinite}
.enter{animation:enter .6s cubic-bezier(.2,.8,.2,1) both}
.check{width:76px;height:76px;margin:4px auto 18px;display:block}
.check .ring{fill:none;stroke:#d9a86c;stroke-width:2;stroke-dasharray:166;stroke-dashoffset:166;animation:draw .9s .1s ease forwards}
.check .tick{fill:none;stroke:#f6e2b6;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:48;stroke-dashoffset:48;animation:draw .5s .85s ease forwards}
.center{text-align:center}
.done{font-family:"Didot","Noto Serif TC","Songti TC",serif;font-size:26px;font-weight:600;margin:0 0 6px}
.sub{font-size:13px;color:rgba(245,239,230,.5);margin:0 0 24px}
.orderBox{border-radius:16px;padding:14px 16px;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.08);text-align:left}
.orderBox span{display:block;font-size:11px;letter-spacing:.2em;color:#c9965a;text-transform:uppercase}
.orderBox strong{display:block;margin-top:6px;font-size:17px;font-weight:600;letter-spacing:.06em;font-variant-numeric:tabular-nums}
.ghost{margin-top:20px;background:none;border:0;color:rgba(245,239,230,.6);font-size:13px;cursor:pointer;letter-spacing:.08em;padding:6px 10px;border-radius:8px}
.ghost:hover{color:#f5efe6;background:rgba(255,255,255,.05)}
@keyframes enter{from{opacity:0;transform:translateY(14px) scale(.98);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}
@keyframes rot{to{transform:rotate(360deg)}}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes shine{0%{left:-60%}55%,100%{left:130%}}
`;function T(){let t=new Date,o=t.getFullYear()+String(t.getMonth()+1).padStart(2,"0")+String(t.getDate()).padStart(2,"0"),n=Math.random().toString(36).slice(2,7).toUpperCase();return`ORD-${o}-${n}`}function p(){let[t,o]=(0,r.useState)("summary"),[n,c]=(0,r.useState)(""),[w,l]=(0,r.useState)(""),[y,d]=(0,r.useState)(!1),g=(0,r.useMemo)(()=>f.reduce((a,z)=>a+z.price,0),[])+x,s=a=>`NT$ ${a.toLocaleString("zh-TW")}`,k=()=>{t==="summary"&&(o("paying"),setTimeout(()=>{c(T()),l(new Date().toLocaleString("zh-TW",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:!1})),o("receipt")},1400))},v=()=>{o("summary"),c(""),l(""),d(!1)},N=async()=>{try{await navigator.clipboard.writeText(n),d(!0),setTimeout(()=>d(!1),1500)}catch{}};return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:C}),(0,e.jsx)("div",{className:"card",children:t!=="receipt"?(0,e.jsxs)("div",{className:"enter",children:[(0,e.jsx)("p",{className:"eyebrow",children:"Checkout"}),(0,e.jsx)("h1",{className:"title",children:"\u8A02\u55AE\u6458\u8981"}),f.map(a=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsxs)("div",{children:[a.name,(0,e.jsx)("small",{children:a.desc})]}),(0,e.jsx)("b",{children:s(a.price)})]},a.id)),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("div",{children:"\u904B\u8CBB"}),(0,e.jsx)("b",{children:s(x)})]}),(0,e.jsx)("hr",{className:"dash"}),(0,e.jsxs)("div",{className:"totalRow",children:[(0,e.jsx)("span",{className:"totalLabel",children:"\u5408\u8A08"}),(0,e.jsx)("span",{className:"total",children:s(g)})]}),(0,e.jsx)("button",{"data-testid":"go",className:"btn",onClick:k,disabled:t==="paying",children:t==="paying"?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("span",{className:"spin"}),"\u4ED8\u6B3E\u8655\u7406\u4E2D"]}):"\u78BA\u8A8D\u4ED8\u6B3E"}),(0,e.jsxs)("div",{className:"secure",children:[(0,e.jsxs)("svg",{width:"12",height:"12",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:[(0,e.jsx)("rect",{x:"4",y:"11",width:"16",height:"10",rx:"2"}),(0,e.jsx)("path",{d:"M8 11V7a4 4 0 0 1 8 0v4"})]}),"\u5B89\u5168\u52A0\u5BC6\u4ED8\u6B3E"]})]}):(0,e.jsxs)("div",{className:"enter center",children:[(0,e.jsxs)("svg",{className:"check",viewBox:"0 0 76 76","aria-hidden":"true",children:[(0,e.jsx)("circle",{className:"ring",cx:"38",cy:"38",r:"36"}),(0,e.jsx)("path",{className:"tick",d:"M23 40 L33 50 L53 28"})]}),(0,e.jsx)("p",{className:"eyebrow",children:"Receipt"}),(0,e.jsx)("h2",{className:"done",children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("p",{className:"sub",children:"\u611F\u8B1D\u60A8\u7684\u8CFC\u8CB7\uFF0C\u6211\u5011\u5C07\u76E1\u5FEB\u70BA\u60A8\u51FA\u8CA8"}),(0,e.jsxs)("div",{className:"orderBox",children:[(0,e.jsx)("span",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("strong",{children:n})]}),(0,e.jsx)("hr",{className:"dash"}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("div",{children:"\u4ED8\u6B3E\u6642\u9593"}),(0,e.jsx)("b",{children:w})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("div",{children:"\u4ED8\u6B3E\u91D1\u984D"}),(0,e.jsx)("b",{children:s(g)})]}),(0,e.jsx)("button",{className:"ghost",onClick:N,children:y?"\u5DF2\u8907\u88FD\u8A02\u55AE\u7DE8\u865F":"\u8907\u88FD\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("br",{}),(0,e.jsx)("button",{className:"ghost",onClick:v,children:"\u8FD4\u56DE\u8A02\u55AE"})]})},t==="receipt"?"receipt":"summary")]})}(0,h.createRoot)(document.getElementById("root")).render(u.default.createElement(p));
