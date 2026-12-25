import{b as S}from"./c-57MNAJFG.js";import{a as x,b as y}from"./c-K5K75P3W.js";import{b as s}from"./c-427Z5ASM.js";var k=s(x(),1),N=s(S(),1);var n=s(x(),1),e=s(y(),1),w=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],v=w.reduce((t,a)=>t+a.price,0);function C(){let t=new Date,a=t.getFullYear().toString()+String(t.getMonth()+1).padStart(2,"0")+String(t.getDate()).padStart(2,"0"),c=Math.random().toString(36).slice(2,7).toUpperCase();return`ORD-${a}-${c}`}var $=`
  * { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: #efe7dc;
    font-family: system-ui, "Microsoft JhengHei", "PingFang TC", sans-serif;
    color: #3b2f25;
  }

  .card {
    position: relative;
    overflow: hidden;
    width: 100%;
    max-width: 360px;
    border-radius: 20px;
    background: #ffffff;
    padding: 28px;
    box-shadow: 0 10px 30px rgba(59, 47, 37, 0.12);
    transition: background-color 0.2s ease;
  }
  .card.done { background: #fbf6ee; }

  .title {
    margin: 0 0 20px;
    font-size: 20px;
    font-weight: 700;
  }

  .row {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    font-size: 15px;
    color: #6b5a4b;
  }

  .divider {
    height: 1px;
    background: #e6dccf;
    margin: 12px 0;
  }

  .total {
    display: flex;
    justify-content: space-between;
    font-size: 18px;
    font-weight: 700;
  }

  .btn {
    margin-top: 24px;
    width: 100%;
    padding: 14px;
    border: 0;
    border-radius: 12px;
    background: #6f4e37;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
  }
  .btn:hover:not(:disabled) { background: #5a3e2b; }
  .btn:disabled { opacity: 0.6; cursor: default; }

  .ripple {
    position: absolute;
    border-radius: 50%;
    background: #fbf6ee;
    transform: translate(-50%, -50%) scale(0);
    pointer-events: none;
    z-index: 2;
    animation: ripple-expand 700ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
  }
  @keyframes ripple-expand {
    to { transform: translate(-50%, -50%) scale(1); }
  }

  .receipt {
    text-align: center;
    animation: fade-up 0.45s ease both;
  }

  .check {
    width: 64px;
    height: 64px;
    margin: 8px auto 16px;
    border-radius: 50%;
    background: #4caf7d;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    font-weight: 700;
  }

  .receipt h2 {
    margin: 0 0 20px;
    font-size: 22px;
  }

  .order-label {
    font-size: 13px;
    color: #8a7868;
  }

  .order-no {
    margin-top: 4px;
    font-family: ui-monospace, Consolas, monospace;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.5px;
    word-break: break-all;
  }

  .paid-amount {
    margin-top: 16px;
    font-size: 15px;
    color: #6b5a4b;
  }

  .ghost {
    margin-top: 24px;
    padding: 10px 16px;
    border: 1px solid #cbbba8;
    border-radius: 12px;
    background: none;
    color: #6f4e37;
    font-size: 14px;
    font-family: inherit;
    cursor: pointer;
  }
  .ghost:hover { background: #f3ebe0; }

  @keyframes fade-up {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    .receipt { animation: none; }
  }
`;function u(){let[t,a]=(0,n.useState)("idle"),[c,g]=(0,n.useState)(""),[r,p]=(0,n.useState)(null),l=(0,n.useRef)(null),d=(0,n.useRef)(null);(0,n.useEffect)(()=>()=>clearTimeout(d.current),[]);let z=o=>{if(t!=="idle"||!l.current)return;let i=l.current.getBoundingClientRect(),h=o.clientX||o.clientY,f=h?o.clientX-i.left:i.width/2,m=h?o.clientY-i.top:i.height/2,M=Math.hypot(Math.max(f,i.width-f),Math.max(m,i.height-m))*2,R=typeof window<"u"&&window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;g(C()),p({x:f,y:m,size:M}),a("rippling"),clearTimeout(d.current),d.current=setTimeout(()=>{a("done"),p(null)},R?0:700)},T=()=>{clearTimeout(d.current),a("idle"),p(null),g("")},b=t==="done";return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:$}),(0,e.jsx)("div",{className:"page",children:(0,e.jsxs)("div",{ref:l,className:`card${b?" done":""}`,children:[b?(0,e.jsxs)("div",{className:"receipt",role:"status",children:[(0,e.jsx)("div",{className:"check","aria-hidden":"true",children:"\u2713"}),(0,e.jsx)("h2",{children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("div",{className:"order-label",children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("div",{className:"order-no",children:c}),(0,e.jsxs)("div",{className:"paid-amount",children:["\u5DF2\u4ED8\u91D1\u984D NT$ ",v]}),(0,e.jsx)("button",{className:"ghost",onClick:T,children:"\u8FD4\u56DE\u4ED8\u6B3E\u9801"})]}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("h1",{className:"title",children:"\u8A02\u55AE\u6458\u8981"}),w.map(o=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:o.name}),(0,e.jsxs)("span",{children:["NT$ ",o.price]})]},o.name)),(0,e.jsx)("div",{className:"divider"}),(0,e.jsxs)("div",{className:"total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsxs)("span",{children:["NT$ ",v]})]}),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"btn",onClick:z,disabled:t!=="idle",children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}),t==="rippling"&&r&&(0,e.jsx)("span",{className:"ripple",style:{left:r.x,top:r.y,width:r.size,height:r.size}})]})})]})}(0,N.createRoot)(document.getElementById("root")).render(k.default.createElement(u));
