import{b as j}from"./c-57MNAJFG.js";import{a as A,b as T}from"./c-K5K75P3W.js";import{b as p}from"./c-427Z5ASM.js";var B=p(A(),1),L=p(j(),1);var r=p(A(),1),t=p(T(),1),C=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],I=C.reduce((e,s)=>e+s.price,0),y=e=>`NT$${e.toLocaleString("en-US")}`,H=1e3,Y=11,J=110;function W(){let e=new Date;return`${[e.getFullYear(),String(e.getMonth()+1).padStart(2,"0"),String(e.getDate()).padStart(2,"0")].join("")}-${Math.floor(1e3+Math.random()*9e3)}`}var X=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  --ink: #12302f;
  --muted: #55706d;
  --deep: #0d4b49;
  --foam: #e9f6f2;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
  background: #d5e0de;
  color: var(--ink);
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.card {
  position: relative;
  display: grid;
  width: 100%;
  max-width: 384px;
  min-height: 432px;
  border-radius: 24px;
  overflow: hidden;
  isolation: isolate;
  background: #fbfdfc;
  box-shadow: 0 1px 2px rgb(13 60 58 / .1), 0 24px 48px -20px rgb(13 60 58 / .35);
}

.layer {
  grid-area: 1 / 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 32px 28px 28px;
}
.layer h1 {
  margin: 0;
  font-weight: 600;
  line-height: 1.3;
}

.checkout h1 { font-size: 22px; }
.lines { margin: 28px 0 0; }
.line {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  padding: 10px 0;
  font-size: 16px;
}
.line dt { color: var(--muted); }
.line dd { margin: 0; font-variant-numeric: tabular-nums; }
.line.total {
  margin-top: 14px;
  padding-top: 22px;
  border-top: 1px solid #d3dfdc;
}
.line.total dt { color: var(--ink); font-weight: 600; }
.line.total dd { font-size: 30px; font-weight: 600; letter-spacing: -.02em; }

.pay {
  width: 100%;
  min-height: 56px;
  margin-top: auto;
  border: 0;
  border-radius: 14px;
  background: var(--deep);
  color: var(--foam);
  font: inherit;
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background-color .16s ease, scale .16s ease;
}
@media (hover: hover) { .pay:hover { background: #125c59; } }
.pay:active { scale: .98; }
.pay:focus-visible { outline: 3px solid #3c9c93; outline-offset: 3px; }

.receipt {
  z-index: 1;
  background: var(--deep);
  color: var(--foam);
}
.check { display: block; width: 52px; height: 52px; }
.receipt h1 { margin-top: 24px; font-size: 32px; outline: none; }
.details { margin: auto 0 0; }
.detail + .detail { margin-top: 20px; }
.detail dt { font-size: 14px; color: #a5cbc4; }
.detail dd {
  margin: 4px 0 0;
  font-size: 22px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

/* \u6CE2\u5CF0\u7684\u4EAE\u9762\u8207\u6697\u9762\uFF0C\u52A0\u4E0A\u5F8C\u65B9\u5169\u9053\u8F03\u5F31\u7684\u9918\u6CE2 */
.wave {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  opacity: var(--fade, 1);
  background: radial-gradient(
    circle at var(--x, 50%) var(--y, 50%),
    transparent max(0px, calc(var(--r, 0px) - 92px)),
    rgb(190 240 229 / .12) max(0px, calc(var(--r, 0px) - 78px)),
    transparent max(0px, calc(var(--r, 0px) - 64px)),
    rgb(190 240 229 / .24) max(0px, calc(var(--r, 0px) - 46px)),
    transparent max(0px, calc(var(--r, 0px) - 30px)),
    rgb(205 248 238 / .75) max(0px, calc(var(--r, 0px) - 3px)),
    rgb(13 75 73 / .28) var(--r, 0px),
    transparent calc(var(--r, 0px) + 26px)
  );
}
`;function v(){let[e,s]=(0,r.useState)("checkout"),[F,E]=(0,r.useState)(""),u=(0,r.useRef)(null),b=(0,r.useRef)(null),k=(0,r.useRef)(null),w=(0,r.useRef)({x:0,y:0});function O(a){if(e!=="checkout")return;let l=u.current.getBoundingClientRect(),i=a.currentTarget.getBoundingClientRect(),c=a.detail>0;w.current={x:(c?a.clientX:i.left+i.width/2)-l.left,y:(c?a.clientY:i.top+i.height/2)-l.top},E(W()),s("moving")}return(0,r.useLayoutEffect)(()=>{if(e!=="moving")return;let a=u.current,l=b.current;if(k.current.focus({preventScroll:!0}),window.matchMedia("(prefers-reduced-motion: reduce)").matches){let n=l.animate([{opacity:0},{opacity:1}],200);return n.onfinish=()=>s("receipt"),()=>{n.onfinish=null,n.cancel()}}let{x:i,y:c}=w.current,f=a.getBoundingClientRect(),q=Math.hypot(Math.max(i,f.width-i),Math.max(c,f.height-c)),M=[...a.querySelectorAll("[data-float]")].map(n=>{let o=n.getBoundingClientRect(),d=o.left+o.width/2-f.left-i,m=o.top+o.height/2-f.top-c,x=Math.hypot(d,m),h=Math.max(x,1);return{el:n,distance:x,ux:d/h,uy:m/h}});a.style.setProperty("--x",`${i}px`),a.style.setProperty("--y",`${c}px`);let N=n=>{let o=1-Math.pow(1-n,1.5),d=o*(q+J),m=Math.min(1,d/50)*(1-.45*o);l.style.clipPath=`circle(${d}px at ${i}px ${c}px)`,a.style.setProperty("--r",`${d}px`),a.style.setProperty("--fade",String(Math.min(1,(1-n)*4)));for(let{el:x,distance:h,ux:D,uy:U}of M){let z=d-h,P=Y*m*Math.cos(z/15)*Math.exp(-((z/44)**2));x.style.transform=`translate(${D*P}px, ${U*P}px)`}},S=()=>{l.style.clipPath="";for(let{el:n}of M)n.style.transform=""},g,R,$=n=>{R??=n;let o=Math.min(1,(n-R)/H);N(o),o<1?g=requestAnimationFrame($):(S(),s("receipt"))};return N(0),g=requestAnimationFrame($),()=>{cancelAnimationFrame(g),S()}},[e]),(0,t.jsxs)("main",{className:"page",children:[(0,t.jsx)("style",{children:X}),(0,t.jsxs)("div",{className:"card",ref:u,children:[e!=="receipt"&&(0,t.jsxs)("section",{className:"layer checkout","aria-labelledby":"checkout-title",inert:e==="moving",children:[(0,t.jsx)("h1",{id:"checkout-title","data-float":!0,children:"\u8A02\u55AE\u6458\u8981"}),(0,t.jsxs)("dl",{className:"lines",children:[C.map(a=>(0,t.jsxs)("div",{className:"line","data-float":!0,children:[(0,t.jsx)("dt",{children:a.name}),(0,t.jsx)("dd",{children:y(a.price)})]},a.name)),(0,t.jsxs)("div",{className:"line total","data-float":!0,children:[(0,t.jsx)("dt",{children:"\u5408\u8A08"}),(0,t.jsx)("dd",{children:y(I)})]})]}),(0,t.jsx)("button",{type:"button",className:"pay","data-testid":"go",onClick:O,children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}),e!=="checkout"&&(0,t.jsxs)("section",{className:"layer receipt",ref:b,"aria-labelledby":"receipt-title",children:[(0,t.jsx)("div",{"data-float":!0,children:(0,t.jsxs)("svg",{className:"check",viewBox:"0 0 52 52",fill:"none","aria-hidden":"true",children:[(0,t.jsx)("circle",{cx:"26",cy:"26",r:"26",fill:"#e9f6f2"}),(0,t.jsx)("path",{d:"M16 27l7 7 14-15",stroke:"#0d4b49",strokeWidth:"4",strokeLinecap:"round",strokeLinejoin:"round"})]})}),(0,t.jsx)("h1",{id:"receipt-title",ref:k,tabIndex:-1,"data-float":!0,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,t.jsxs)("dl",{className:"details",children:[(0,t.jsxs)("div",{className:"detail","data-float":!0,children:[(0,t.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,t.jsx)("dd",{children:F})]}),(0,t.jsxs)("div",{className:"detail","data-float":!0,children:[(0,t.jsx)("dt",{children:"\u4ED8\u6B3E\u91D1\u984D"}),(0,t.jsx)("dd",{children:y(I)})]})]})]}),e==="moving"&&(0,t.jsx)("div",{className:"wave","aria-hidden":"true"})]})]})}(0,L.createRoot)(document.getElementById("root")).render(B.default.createElement(v));
