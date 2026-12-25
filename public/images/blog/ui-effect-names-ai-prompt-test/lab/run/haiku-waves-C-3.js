import{b as D}from"./c-57MNAJFG.js";import{a as P,b as S}from"./c-K5K75P3W.js";import{b as g}from"./c-427Z5ASM.js";var C=g(P(),1),I=g(D(),1);var a=g(P(),1),e=g(S(),1),E=1e3,T=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],A=T.reduce((t,n)=>t+n.price,0),R=t=>`NT$${t.toLocaleString("zh-TW")}`;function L(){let t=new Date,n=t.getFullYear()+String(t.getMonth()+1).padStart(2,"0")+String(t.getDate()).padStart(2,"0"),o=Math.random().toString(36).slice(2,7).toUpperCase();return`ORD-${n}-${o}`}function Y(t,n,o,c){let f=t||1,l=48;return Array.from({length:l+1},(v,m)=>{let s=f*m/l;return[s,n+o*Math.sin(s/f*Math.PI*3+c)]})}var F=t=>`polygon(${t.map(([n,o])=>`${n.toFixed(1)}px ${o.toFixed(1)}px`).join(", ")})`;function $(){let[t,n]=(0,a.useState)("idle"),[o,c]=(0,a.useState)(null),[f,l]=(0,a.useState)(""),v=(0,a.useRef)(null),m=(0,a.useRef)(null),s=(0,a.useRef)(0);(0,a.useEffect)(()=>()=>cancelAnimationFrame(s.current),[]);let O=()=>{if(t!=="idle")return;if(l(L()),window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches){n("done");return}let d=v.current.getBoundingClientRect(),x=m.current.getBoundingClientRect(),b=d.width,y=d.height,r=x.top-d.top+x.height/2,k=-40;c({w:b,h:y,y:r,amp:0,phase:0}),n("animating");let M=performance.now(),w=z=>{let p=Math.min((z-M)/E,1),B=1-Math.pow(1-p,3);c({w:b,h:y,y:r+(k-r)*B,amp:18*Math.sin(p*Math.PI)*(1-p*.4),phase:p*Math.PI*8}),p<1?s.current=requestAnimationFrame(w):(c(null),n("done"))};s.current=requestAnimationFrame(w)},j=()=>{n("idle"),l("")},u,h,N=null;if(t==="idle")u={},h={visibility:"hidden"};else if(t==="done"||!o)u={visibility:"hidden"},h={};else{let{w:i,h:d,y:x,amp:b,phase:y}=o,r=Y(i,x,b,y),k=[[0,-60],[i,-60],...[...r].reverse()],M=[...r,[i,d+60],[0,d+60]];u={clipPath:F(k)},h={clipPath:F(M)},N="M "+r.map(([w,z])=>`${w.toFixed(1)} ${z.toFixed(1)}`).join(" L ")}return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:q}),(0,e.jsxs)("div",{className:"card",ref:v,children:[(0,e.jsxs)("section",{className:"layer",style:u,"aria-hidden":t!=="idle",children:[(0,e.jsx)("h1",{className:"title",children:"\u4ED8\u6B3E\u78BA\u8A8D"}),(0,e.jsx)("ul",{className:"items",children:T.map(i=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{children:i.name}),(0,e.jsx)("span",{children:R(i.price)})]},i.name))}),(0,e.jsxs)("div",{className:"total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsx)("strong",{children:R(A)})]}),(0,e.jsx)("button",{ref:m,"data-testid":"go",className:"pay",onClick:O,disabled:t!=="idle",children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}),(0,e.jsxs)("section",{className:"layer",style:h,"aria-hidden":t==="idle",children:[(0,e.jsx)("div",{className:"check",children:"\u2713"}),(0,e.jsx)("h2",{className:"done-title",children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("p",{className:"label",children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("code",{className:"order",children:f}),(0,e.jsxs)("div",{className:"total",children:[(0,e.jsx)("span",{children:"\u5DF2\u4ED8\u91D1\u984D"}),(0,e.jsx)("strong",{children:R(A)})]}),(0,e.jsx)("button",{className:"ghost",onClick:j,children:"\u91CD\u65B0\u9AD4\u9A57"})]}),N&&(0,e.jsx)("svg",{className:"glow",viewBox:`0 0 ${o.w} ${o.h}`,preserveAspectRatio:"none","aria-hidden":"true",children:(0,e.jsx)("path",{d:N})})]})]})}var q=`
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    background: #f3efe8;
    font-family: system-ui, "Microsoft JhengHei", "PingFang TC", sans-serif;
    color: #2b2118;
    padding: 24px;
    box-sizing: border-box;
  }
  .card {
    position: relative;
    width: 100%;
    max-width: 360px;
    display: grid;
    overflow: hidden;
    border-radius: 18px;
    background: #fff;
    box-shadow: 0 12px 32px rgba(60, 40, 20, 0.12);
  }
  .layer {
    grid-area: 1 / 1;
    padding: 28px 24px;
    box-sizing: border-box;
    background: #fff;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .title { margin: 0; font-size: 20px; }
  .items { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
  .items li { display: flex; justify-content: space-between; font-size: 15px; }
  .total {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    border-top: 1px dashed #d8cbb8;
    padding-top: 14px;
  }
  .total strong { font-size: 22px; color: #6b4226; }
  .pay {
    margin-top: 6px;
    width: 100%;
    padding: 14px;
    border: 0;
    border-radius: 12px;
    background: #6b4226;
    color: #fff;
    font-size: 17px;
    cursor: pointer;
  }
  .pay:hover:not(:disabled) { background: #55331c; }
  .pay:disabled { opacity: 0.6; cursor: default; }
  .check {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: #2e7d4f;
    color: #fff;
    font-size: 30px;
    display: grid;
    place-items: center;
    align-self: center;
  }
  .done-title { margin: 0; text-align: center; font-size: 22px; color: #2e7d4f; }
  .label { margin: 8px 0 0; text-align: center; font-size: 13px; color: #8a7a68; }
  .order {
    display: block;
    text-align: center;
    font-size: 16px;
    letter-spacing: 0.5px;
    background: #f7f2ea;
    padding: 10px;
    border-radius: 8px;
  }
  .ghost {
    margin-top: auto;
    align-self: center;
    background: none;
    border: 1px solid #c9b8a2;
    border-radius: 999px;
    padding: 8px 18px;
    color: #6b4226;
    cursor: pointer;
  }
  .glow {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    overflow: visible;
  }
  .glow path {
    fill: none;
    stroke: #f0b35a;
    stroke-width: 3;
    stroke-linejoin: round;
    filter: drop-shadow(0 0 6px rgba(240, 179, 90, 0.9));
  }
`;(0,I.createRoot)(document.getElementById("root")).render(C.default.createElement($));
