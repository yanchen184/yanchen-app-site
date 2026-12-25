import{b as I}from"./c-57MNAJFG.js";import{a as y,b}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var v=r(y(),1),N=r(I(),1);var n=r(y(),1),e=r(b(),1),o={name:"\u5496\u5561\u8C46",price:420},g=60,w=o.price+g,i=a=>`NT$${a.toLocaleString("zh-TW")}`;function A(){let a=new Date,s=a.getFullYear().toString()+String(a.getMonth()+1).padStart(2,"0")+String(a.getDate()).padStart(2,"0"),t=Math.floor(1e3+Math.random()*9e3);return`CF${s}-${t}`}function u(){let[a,s]=(0,n.useState)("idle"),[t,d]=(0,n.useState)(null),[k,T]=(0,n.useState)(""),[h,z]=(0,n.useState)(null),x=(0,n.useRef)([]);(0,n.useEffect)(()=>{let c=x.current;return()=>c.forEach(clearTimeout)},[]);let S=c=>{if(a!=="idle")return;let p=c.currentTarget.getBoundingClientRect(),m=p.left+p.width/2,l=p.top+p.height/2,C=Math.hypot(Math.max(m,window.innerWidth-m),Math.max(l,window.innerHeight-l));d({x:m,y:l,r:C,fading:!1}),s("paying"),x.current.push(setTimeout(()=>{T(A()),z(new Date),s("paid"),d(f=>f&&{...f,fading:!0})},600),setTimeout(()=>d(null),1e3))},M=h?h.toLocaleString("zh-TW",{hour12:!1}):"";return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:E}),(0,e.jsx)("main",{className:"card",children:a!=="paid"?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("h1",{className:"title",children:"\u4ED8\u6B3E\u78BA\u8A8D"}),(0,e.jsxs)("section",{className:"summary",children:[(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:o.name}),(0,e.jsx)("span",{children:i(o.price)})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u904B\u8CBB"}),(0,e.jsx)("span",{children:i(g)})]}),(0,e.jsx)("div",{className:"divider"}),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsx)("span",{children:i(w)})]})]}),(0,e.jsx)("button",{"data-testid":"go",className:"primary",onClick:S,disabled:a!=="idle",children:a==="paying"?"\u8655\u7406\u4E2D\u2026":"\u78BA\u8A8D\u4ED8\u6B3E"})]}):(0,e.jsxs)("section",{className:"receipt",children:[(0,e.jsx)("div",{className:"check","aria-hidden":"true",children:"\u2713"}),(0,e.jsx)("h1",{className:"title",children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("p",{className:"muted",children:"\u611F\u8B1D\u60A8\u7684\u8CFC\u8CB7"}),(0,e.jsxs)("div",{className:"receipt-info",children:[(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("span",{className:"mono",children:k})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u4ED8\u6B3E\u6642\u9593"}),(0,e.jsx)("span",{children:M})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:o.name}),(0,e.jsx)("span",{children:i(o.price)})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u904B\u8CBB"}),(0,e.jsx)("span",{children:i(g)})]}),(0,e.jsx)("div",{className:"divider"}),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5BE6\u4ED8\u91D1\u984D"}),(0,e.jsx)("span",{children:i(w)})]})]})]})}),t&&(0,e.jsx)("div",{className:`ripple${t.fading?" fade":""}`,style:{left:t.x-t.r,top:t.y-t.r,width:t.r*2,height:t.r*2}})]})}var E=`
  * { box-sizing: border-box; }

  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: #faf6f0;
    font-family: "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    color: #3b2a1e;
  }

  .card {
    width: 100%;
    max-width: 380px;
    background: #ffffff;
    border-radius: 20px;
    padding: 28px 24px;
    box-shadow: 0 10px 30px rgba(59, 42, 30, 0.12);
    animation: cardIn 400ms ease both;
  }

  .title {
    margin: 0 0 16px;
    font-size: 22px;
    font-weight: 700;
    text-align: center;
  }

  .summary { display: flex; flex-direction: column; gap: 10px; }

  .row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 15px;
  }

  .row.total { font-size: 18px; font-weight: 700; }

  .divider {
    height: 1px;
    background: #eadfd2;
    margin: 6px 0;
  }

  .primary {
    margin-top: 24px;
    width: 100%;
    padding: 14px;
    border: none;
    border-radius: 12px;
    background: #6f4e37;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 120ms ease, background 200ms ease;
  }
  .primary:hover:not(:disabled) { background: #5a3e2b; }
  .primary:active:not(:disabled) { transform: scale(0.98); }
  .primary:disabled { opacity: 0.7; cursor: default; }

  .receipt {
    text-align: center;
    animation: fadeUp 450ms ease both;
  }

  .check {
    width: 56px;
    height: 56px;
    margin: 0 auto 12px;
    border-radius: 50%;
    background: #e6f4ea;
    color: #2e7d4f;
    font-size: 30px;
    line-height: 56px;
    font-weight: 700;
  }

  .muted { margin: -8px 0 18px; color: #8a7666; font-size: 14px; }

  .receipt-info {
    display: flex;
    flex-direction: column;
    gap: 10px;
    text-align: left;
    padding: 16px;
    border-radius: 12px;
    background: #faf6f0;
  }

  .mono {
    font-family: ui-monospace, Consolas, monospace;
    font-weight: 600;
    letter-spacing: 0.5px;
  }

  .ripple {
    position: fixed;
    border-radius: 50%;
    background: #6f4e37;
    pointer-events: none;
    z-index: 50;
    transform-origin: center;
    animation: grow 600ms cubic-bezier(0.5, 0, 0.2, 1) forwards;
  }
  .ripple.fade {
    animation: fade 400ms ease forwards;
  }

  @keyframes grow {
    from { transform: scale(0); }
    to { transform: scale(1); }
  }
  @keyframes fade {
    from { opacity: 1; }
    to { opacity: 0; }
  }
  @keyframes cardIn {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: none; }
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    .ripple, .card, .receipt { animation-duration: 1ms !important; }
  }
`;(0,N.createRoot)(document.getElementById("root")).render(v.default.createElement(u));
