import{b as S}from"./c-57MNAJFG.js";import{a as h,b as u}from"./c-K5K75P3W.js";import{b as s}from"./c-427Z5ASM.js";var b=s(h(),1),v=s(S(),1);var i=s(h(),1),e=s(u(),1),l=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],x=l.reduce((a,n)=>a+n.price,0);function R(){let a=new Date,n=a.getFullYear()+String(a.getMonth()+1).padStart(2,"0")+String(a.getDate()).padStart(2,"0"),o=Math.random().toString(36).slice(2,6).toUpperCase();return`ORD-${n}-${o}`}var M=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: #efe7dc;
    color: #3b2a1e;
    font-family: system-ui, "Noto Sans TC", "Microsoft JhengHei", sans-serif;
  }
  .card {
    position: relative;
    overflow: hidden;
    width: 100%;
    max-width: 380px;
    padding: 28px;
    background: #fdf8f0;
    border-radius: 20px;
    box-shadow: 0 10px 30px rgba(59, 42, 30, 0.15);
  }
  .title { margin: 0 0 16px; font-size: 20px; }
  .row {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    font-size: 15px;
  }
  .total {
    margin-top: 8px;
    padding-top: 12px;
    border-top: 1px dashed #c9b8a3;
    font-size: 18px;
    font-weight: 700;
  }
  .btn {
    width: 100%;
    margin-top: 20px;
    padding: 14px;
    border: 0;
    border-radius: 999px;
    background: #6f4e37;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
  }
  .btn:disabled { opacity: 0.6; cursor: default; }
  .ripple {
    position: absolute;
    border-radius: 50%;
    background: #fdf8f0;
    transform: translate(-50%, -50%) scale(0);
    animation: ripple 0.6s ease-out forwards;
    pointer-events: none;
  }
  @keyframes ripple {
    to { transform: translate(-50%, -50%) scale(1); }
  }
  .receipt {
    text-align: center;
    animation: fadeUp 0.5s ease both;
  }
  .check {
    width: 64px;
    height: 64px;
    margin: 0 auto 12px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: #6f4e37;
    color: #fff;
  }
  .receipt h2 { margin: 0 0 20px; font-size: 22px; }
  .label { font-size: 13px; color: #8a7561; }
  .orderNo {
    margin: 4px 0 20px;
    font-family: ui-monospace, Consolas, monospace;
    font-size: 17px;
    font-weight: 700;
    letter-spacing: 0.5px;
  }
  .receipt .row { font-size: 14px; }
  .receipt .total { font-size: 16px; }
  .thanks { margin-top: 20px; font-size: 13px; color: #8a7561; }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    .ripple, .receipt { animation-duration: 0.01ms; }
  }
`;function f(){let[a,n]=(0,i.useState)("idle"),[o,m]=(0,i.useState)(null),[y,w]=(0,i.useState)(""),[N,k]=(0,i.useState)(""),p=(0,i.useRef)(null),g=(0,i.useRef)(null);(0,i.useEffect)(()=>()=>clearTimeout(g.current),[]);let z=t=>{if(a!=="idle"||!p.current)return;let r=p.current.getBoundingClientRect(),d=t.clientX?t.clientX-r.left:r.width/2,c=t.clientY?t.clientY-r.top:r.height/2,T=Math.hypot(Math.max(d,r.width-d),Math.max(c,r.height-c));w(R()),m({x:d,y:c,size:T*2}),n("rippling"),g.current=setTimeout(()=>{k(new Date().toLocaleString("zh-TW")),m(null),n("paid")},600)};return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:M}),(0,e.jsxs)("div",{className:"card",ref:p,children:[a!=="paid"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("h3",{className:"title",children:"\u8A02\u55AE\u6458\u8981"}),l.map(t=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:t.name}),(0,e.jsxs)("span",{children:["NT$",t.price]})]},t.name)),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsxs)("span",{children:["NT$",x]})]}),(0,e.jsx)("button",{"data-testid":"go",className:"btn",onClick:z,disabled:a==="rippling",children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}),o&&(0,e.jsx)("span",{className:"ripple",style:{left:o.x,top:o.y,width:o.size,height:o.size}}),a==="paid"&&(0,e.jsxs)("div",{className:"receipt",children:[(0,e.jsx)("div",{className:"check","aria-hidden":"true",children:(0,e.jsx)("svg",{width:"30",height:"30",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"3",strokeLinecap:"round",strokeLinejoin:"round",children:(0,e.jsx)("polyline",{points:"20 6 9 17 4 12"})})}),(0,e.jsx)("h2",{children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("div",{className:"label",children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("div",{className:"orderNo",children:y}),l.map(t=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:t.name}),(0,e.jsxs)("span",{children:["NT$",t.price]})]},t.name)),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsxs)("span",{children:["NT$",x]})]}),(0,e.jsxs)("div",{className:"thanks",children:["\u4ED8\u6B3E\u6642\u9593\uFF1A",N,(0,e.jsx)("br",{}),"\u611F\u8B1D\u60A8\u7684\u8CFC\u8CB7"]})]})]})]})}(0,v.createRoot)(document.getElementById("root")).render(b.default.createElement(f));
