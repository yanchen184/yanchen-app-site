import{b as j}from"./c-57MNAJFG.js";import{a as D,b as T}from"./c-K5K75P3W.js";import{b as w}from"./c-427Z5ASM.js";var U=w(D(),1),$=w(j(),1);var r=w(D(),1),e=w(T(),1),F=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],E=F.reduce((t,i)=>t+i.price,0),z=t=>`NT$${t.toLocaleString("en-US")}`,G=1e3,q=17,O=.86,R=70;function H(){let i=document.createElement("canvas");i.width=i.height=512;let g=i.getContext("2d"),c=g.createImageData(512,512),f=512/2,u=.42,m=.98;for(let l=0;l<512;l++)for(let p=0;p<512;p++){let x=(p+.5-f)/f,v=(l+.5-f)/f,n=Math.hypot(x,v),b=0;if(n>u&&n<m){let s=(n-u)/(m-u);b=Math.sin(Math.PI*Math.pow(s,1.7))**2*Math.cos((n-O)/.22*Math.PI*2)}let a=(l*512+p)*4;c.data[a]=Math.round(128+127*b*(x/(n||1))),c.data[a+1]=Math.round(128+127*b*(v/(n||1))),c.data[a+2]=128,c.data[a+3]=255}return g.putImageData(c,0,0),i.toDataURL("image/png")}function J(){let t=new Date;return`${[t.getFullYear(),t.getMonth()+1,t.getDate()].map(g=>String(g).padStart(2,"0")).join("")}-${Math.floor(1e5+Math.random()*9e5)}`}function S(){let[t,i]=(0,r.useState)("pay"),[g,c]=(0,r.useState)(""),[f]=(0,r.useState)(H),u=(0,r.useRef)(!1),m=(0,r.useRef)(null),l=(0,r.useRef)(null),p=(0,r.useRef)(null),x=(0,r.useRef)(null),v=(0,r.useRef)(null),n=(0,r.useRef)(null);function b(){if(u.current)return;u.current=!0,c(J());let a=window.matchMedia("(prefers-reduced-motion: reduce)").matches;i(a?"done":"wave")}return(0,r.useLayoutEffect)(()=>{if(t!=="wave")return;let a=m.current,s=a.getBoundingClientRect(),y=l.current.getBoundingClientRect(),M=y.left+y.width/2-s.left,k=y.top+y.height/2-s.top,B=Math.hypot(Math.max(M,s.width-M),Math.max(k,s.height-k))+50,A=(h,d)=>{for(let[o,N]of Object.entries(d))h.setAttribute(o,String(N))};A(x.current,{x:-R,y:-R,width:s.width+R*2,height:s.height+R*2}),a.style.setProperty("--x",`${M}px`),a.style.setProperty("--y",`${k}px`);let I=h=>{let d=Math.max(1,B*(1-Math.pow(1-h,1.5))),o=d/O,N=h<.55?1:Math.cos((h-.55)/.45*(Math.PI/2)),L=Math.min(q,d*.08)*N;A(v.current,{x:M-o,y:k-o,width:o*2,height:o*2}),n.current.setAttribute("scale",String(L*2)),a.style.setProperty("--r",`${d}px`),a.style.setProperty("--glow",String(N))};I(0);let P,C=requestAnimationFrame(function h(d){P??=d;let o=Math.min(1,(d-P)/G);I(o),o<1?C=requestAnimationFrame(h):i("done")});return()=>cancelAnimationFrame(C)},[t]),(0,r.useLayoutEffect)(()=>{t==="done"&&p.current.focus({preventScroll:!0})},[t]),(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:W}),(0,e.jsx)("svg",{className:"defs",width:"0",height:"0","aria-hidden":"true",children:(0,e.jsxs)("filter",{id:"distortion-waves",ref:x,filterUnits:"userSpaceOnUse",primitiveUnits:"userSpaceOnUse",colorInterpolationFilters:"sRGB",x:"-70",y:"-70",width:"600",height:"700",children:[(0,e.jsx)("feFlood",{floodColor:"rgb(128,128,128)",result:"neutral"}),(0,e.jsx)("feImage",{ref:v,href:f,preserveAspectRatio:"none",x:"0",y:"0",width:"2",height:"2",result:"ring"}),(0,e.jsxs)("feMerge",{result:"map",children:[(0,e.jsx)("feMergeNode",{in:"neutral"}),(0,e.jsx)("feMergeNode",{in:"ring"})]}),(0,e.jsx)("feDisplacementMap",{ref:n,in:"SourceGraphic",in2:"map",scale:"0",xChannelSelector:"R",yChannelSelector:"G"})]})}),(0,e.jsxs)("div",{className:"card",ref:m,"data-phase":t,children:[(0,e.jsxs)("section",{className:"face pay","aria-labelledby":"pay-title",inert:t!=="pay",children:[(0,e.jsx)("h1",{id:"pay-title",children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsx)("dl",{className:"rows",children:F.map(a=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("dt",{children:a.name}),(0,e.jsx)("dd",{children:z(a.price)})]},a.name))}),(0,e.jsxs)("dl",{className:"total",children:[(0,e.jsx)("dt",{children:"\u5408\u8A08"}),(0,e.jsx)("dd",{children:z(E)})]}),(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go",ref:l,onClick:b,children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}),(0,e.jsxs)("section",{className:"face receipt","aria-labelledby":"done-title",inert:t!=="done",children:[(0,e.jsx)("svg",{className:"check",viewBox:"0 0 48 48","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M8 25.5 19.5 37 41 12"})}),(0,e.jsx)("h1",{id:"done-title",ref:p,tabIndex:-1,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsxs)("dl",{className:"details",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("dd",{className:"order",children:g||"\xA0"})]}),(0,e.jsxs)("div",{children:[(0,e.jsx)("dt",{children:"\u4ED8\u6B3E\u91D1\u984D"}),(0,e.jsx)("dd",{children:z(E)})]})]})]}),(0,e.jsx)("div",{className:"crest","aria-hidden":"true"})]})]})}var W=`
  body { margin: 0; }

  .page {
    --ink: #12382e;
    --paper: #fbfdfc;
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 32px 20px;
    overflow-x: clip;
    background: #c5d5cd;
    color: var(--ink);
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page *, .page *::before { box-sizing: border-box; }
  .page h1, .page dl, .page dd { margin: 0; }

  .defs { position: absolute; }

  .card {
    --x: 50%;
    --y: 85%;
    --r: 0px;
    --glow: 0;
    position: relative;
    display: grid;
    width: 100%;
    max-width: 384px;
  }
  .card[data-phase="wave"] { filter: url(#distortion-waves); }

  /* \u5169\u500B\u756B\u9762\u758A\u5728\u540C\u4E00\u683C\uFF0C\u5207\u63DB\u6642\u5361\u7247\u5C3A\u5BF8\u4E0D\u8B8A */
  .face {
    grid-area: 1 / 1;
    min-width: 0;
    min-height: 432px;
    display: flex;
    flex-direction: column;
    padding: 32px 28px 28px;
    border-radius: 24px;
  }

  .pay {
    background: var(--paper);
    box-shadow: 0 18px 40px -18px rgb(18 56 46 / 0.4);
  }
  .card[data-phase="done"] .pay { visibility: hidden; }

  .pay h1 { font-size: 24px; line-height: 1.3; font-weight: 700; }

  .rows { padding-top: 28px; }
  .row {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding: 10px 0;
    font-size: 17px;
    line-height: 1.5;
  }
  .page dd { font-variant-numeric: tabular-nums; }

  .total {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 16px;
    margin-top: auto !important;
    padding: 20px 0 24px;
    border-top: 1px solid rgb(18 56 46 / 0.2);
  }
  .total dt { font-size: 17px; }
  .total dd { font-size: 34px; line-height: 1.2; font-weight: 700; }

  .go {
    width: 100%;
    min-height: 56px;
    border: 0;
    border-radius: 14px;
    background: var(--ink);
    color: var(--paper);
    font: inherit;
    font-size: 18px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color 0.15s;
  }
  .go:hover { background: #1c5243; }
  .go:active { background: #0b271f; }
  .go:focus-visible { outline: 3px solid #3f9478; outline-offset: 3px; }

  .receipt {
    visibility: hidden;
    background: var(--ink);
    color: var(--paper);
  }
  .card[data-phase="wave"] .receipt {
    visibility: visible;
    -webkit-mask-image: radial-gradient(circle at var(--x) var(--y), #000 calc(var(--r) - 28px), transparent var(--r));
    mask-image: radial-gradient(circle at var(--x) var(--y), #000 calc(var(--r) - 28px), transparent var(--r));
  }
  .card[data-phase="done"] .receipt {
    visibility: visible;
    box-shadow: 0 18px 40px -18px rgb(18 56 46 / 0.6);
  }

  .check {
    width: 52px;
    height: 52px;
    margin-left: -4px;
    fill: none;
    stroke: #9fe3c4;
    stroke-width: 5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .receipt h1 {
    margin-top: 20px;
    font-size: 38px;
    line-height: 1.25;
    font-weight: 700;
    outline: none;
  }
  .details {
    display: grid;
    gap: 20px;
    margin-top: auto !important;
    padding-top: 32px;
  }
  .details dt { font-size: 15px; line-height: 1.5; color: #b4d3c6; }
  .details dd { font-size: 20px; line-height: 1.4; font-weight: 600; }
  .details .order { overflow-wrap: anywhere; user-select: all; }

  /* \u6CE2\u5CF0\u7684\u53CD\u5149\uFF0C\u8DDF\u8457\u6CE2\u524D\u4E00\u8D77\u79FB\u52D5 */
  .crest {
    display: none;
    position: absolute;
    inset: 0;
    border-radius: 24px;
    pointer-events: none;
    opacity: var(--glow);
    background: radial-gradient(
      circle at var(--x) var(--y),
      transparent calc(var(--r) * 0.62),
      rgb(159 227 196 / 0.16) calc(var(--r) * 0.72),
      transparent calc(var(--r) * 0.8),
      rgb(159 227 196 / 0.5) calc(var(--r) * 0.96),
      transparent calc(var(--r) * 1.08)
    );
  }
  .card[data-phase="wave"] .crest { display: block; }
`;(0,$.createRoot)(document.getElementById("root")).render(U.default.createElement(S));
