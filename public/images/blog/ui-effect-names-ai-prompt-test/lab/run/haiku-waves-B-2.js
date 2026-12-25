import{b as I}from"./c-57MNAJFG.js";import{a as N,b as k}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var S=r(N(),1),z=r(I(),1);var a=r(N(),1),e=r(k(),1),p=[{name:"\u5496\u5561\u8C46",price:420}],l=60,O=p.reduce((n,s)=>n+s.price,0),A=O+l,F=1100,W=90,o=n=>`NT$${n.toLocaleString("zh-TW")}`;function D(){let n=Date.now().toString(36).toUpperCase(),s=Math.random().toString(36).slice(2,6).toUpperCase();return`ORD-${n}-${s}`}var L=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: #f3ede6;
    font-family: system-ui, "Microsoft JhengHei", "PingFang TC", sans-serif;
    color: #3b2a20;
  }
  .card {
    width: 100%;
    max-width: 360px;
    background: #fff;
    border-radius: 18px;
    padding: 28px;
    box-shadow: 0 10px 30px rgba(59, 42, 32, 0.12);
  }
  .card-title {
    margin: 0 0 18px;
    font-size: 20px;
    font-weight: 700;
  }
  .row {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    font-size: 15px;
  }
  .row.total {
    margin-top: 8px;
    padding-top: 14px;
    border-top: 1px dashed #d8cbbd;
    font-size: 18px;
    font-weight: 700;
  }
  .muted { color: #8a7666; }
  .btn {
    width: 100%;
    margin-top: 22px;
    padding: 14px;
    border: none;
    border-radius: 12px;
    background: #6f4a2f;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s, transform 0.1s;
  }
  .btn:hover:not(:disabled) { background: #5a3a23; }
  .btn:active:not(:disabled) { transform: scale(0.98); }
  .btn:disabled { opacity: 0.6; cursor: not-allowed; }
  .btn.ghost {
    background: transparent;
    color: #6f4a2f;
    border: 1px solid #d8cbbd;
  }
  .btn.ghost:hover:not(:disabled) { background: #faf6f1; }
  .receipt { text-align: center; }
  .check {
    width: 64px;
    height: 64px;
    margin: 4px auto 14px;
    border-radius: 50%;
    background: #e6f2e8;
    color: #2e7d4f;
    font-size: 34px;
    line-height: 64px;
    font-weight: 700;
  }
  .receipt h2 { margin: 0 0 16px; font-size: 22px; }
  .order-id {
    display: inline-block;
    padding: 8px 12px;
    border-radius: 8px;
    background: #faf6f1;
    font-family: ui-monospace, Consolas, monospace;
    font-size: 14px;
    letter-spacing: 0.5px;
  }
  .receipt-meta { margin-top: 10px; font-size: 13px; color: #8a7666; }
  .receipt .rows { margin-top: 18px; text-align: left; }
`;function f(){let[n,s]=(0,a.useState)("pay"),[i,m]=(0,a.useState)(!1),[u,g]=(0,a.useState)(null),b=(0,a.useRef)(null),h=(0,a.useRef)(null),c=(0,a.useRef)(0);(0,a.useEffect)(()=>()=>cancelAnimationFrame(c.current),[]);let x=t=>{if(i)return;if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){t();return}m(!0);let R=performance.now(),w=!1,y=C=>{let d=Math.min((C-R)/F,1),E=Math.sin(d*Math.PI);h.current?.setAttribute("scale",(E*W).toFixed(2)),b.current?.setAttribute("seed",String(Math.floor(d*20))),!w&&d>=.5&&(w=!0,t()),d<1?c.current=requestAnimationFrame(y):m(!1)};c.current=requestAnimationFrame(y)},T=()=>{let t=D(),v=new Date().toLocaleString("zh-TW",{hour12:!1});x(()=>{g({id:t,time:v}),s("receipt")})},M=()=>{x(()=>{s("pay"),g(null)})};return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:L}),(0,e.jsx)("svg",{width:"0",height:"0",style:{position:"absolute"},"aria-hidden":"true",children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"distort",x:"-10%",y:"-10%",width:"120%",height:"120%",children:[(0,e.jsx)("feTurbulence",{ref:b,type:"fractalNoise",baseFrequency:"0.005 0.09",numOctaves:"2",seed:"1",result:"noise"}),(0,e.jsx)("feDisplacementMap",{ref:h,in:"SourceGraphic",in2:"noise",scale:"0",xChannelSelector:"R",yChannelSelector:"G"})]})})}),(0,e.jsx)("div",{className:"card",style:{filter:i?"url(#distort)":"none"},children:n==="pay"?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("h3",{className:"card-title",children:"\u8A02\u55AE\u6458\u8981"}),p.map(t=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:t.name}),(0,e.jsx)("span",{children:o(t.price)})]},t.name)),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{className:"muted",children:"\u904B\u8CBB"}),(0,e.jsx)("span",{children:o(l)})]}),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsx)("span",{children:o(A)})]}),(0,e.jsx)("button",{className:"btn","data-testid":"go",onClick:T,disabled:i,children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}):(0,e.jsxs)("div",{className:"receipt",children:[(0,e.jsx)("div",{className:"check",children:"\u2713"}),(0,e.jsx)("h2",{children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("div",{className:"order-id",children:u?.id}),(0,e.jsx)("div",{className:"receipt-meta",children:u?.time}),(0,e.jsxs)("div",{className:"rows",children:[p.map(t=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:t.name}),(0,e.jsx)("span",{children:o(t.price)})]},t.name)),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{className:"muted",children:"\u904B\u8CBB"}),(0,e.jsx)("span",{children:o(l)})]}),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5DF2\u4ED8\u91D1\u984D"}),(0,e.jsx)("span",{children:o(A)})]})]}),(0,e.jsx)("button",{className:"btn ghost",onClick:M,disabled:i,children:"\u8FD4\u56DE\u4ED8\u6B3E\u9801"})]})})]})}(0,z.createRoot)(document.getElementById("root")).render(S.default.createElement(f));
