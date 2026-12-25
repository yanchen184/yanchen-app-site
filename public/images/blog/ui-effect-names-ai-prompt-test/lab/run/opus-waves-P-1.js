import{b as O}from"./c-57MNAJFG.js";import{a as S,b as z}from"./c-K5K75P3W.js";import{b as f}from"./c-427Z5ASM.js";var C=f(S(),1),B=f(O(),1);var o=f(S(),1),t=f(z(),1),$=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],q=$.reduce((e,r)=>e+r.price,0),A=e=>`NT$${e}`,H=950,j=8,F=34;function U(){let e=new Date;return`${[e.getFullYear(),String(e.getMonth()+1).padStart(2,"0"),String(e.getDate()).padStart(2,"0")].join("")}-${Math.floor(1e3+Math.random()*9e3)}`}var Y=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.pay-page {
  --green: #14463d;
  --ink: #18231f;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
  background: #d9e2de;
  color: var(--ink);
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.pay-card {
  --x: 50%;
  --y: 85%;
  --r: 0px;
  --crest: 0;
  position: relative;
  isolation: isolate;
  display: grid;
  width: 100%;
  max-width: 384px;
  overflow: hidden;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(20, 70, 61, .1), 0 18px 40px -16px rgba(20, 70, 61, .32);
}

.pay-layer {
  grid-area: 1 / 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 32px 28px 28px;
}
.pay-order { background: #fff; }
.pay-receipt {
  z-index: 1;
  background: var(--green);
  color: #f3f8f5;
  clip-path: circle(var(--r) at var(--x) var(--y));
}
.pay-card[data-phase="done"] .pay-receipt { clip-path: none; }
.pay-card[data-phase="done"] .pay-order { visibility: hidden; }

.pay-crest {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  opacity: var(--crest);
  background: radial-gradient(
    circle at var(--x) var(--y),
    transparent calc(var(--r) - 46px),
    rgba(190, 235, 215, .16) calc(var(--r) - 24px),
    rgba(225, 250, 238, .6) calc(var(--r) - 5px),
    rgba(20, 70, 61, .26) var(--r),
    transparent calc(var(--r) + 26px)
  );
}

.pay-title {
  margin: 0 0 28px;
  font-size: 26px;
  line-height: 1.3;
  font-weight: 700;
  outline: none;
}
.pay-title span, .pay-row span, .pay-number span { display: inline-block; }

.pay-rows { margin: 0; }
.pay-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  padding: 7px 0;
  font-size: 16px;
  line-height: 1.5;
}
.pay-row dt, .pay-row dd { margin: 0; }
.pay-row dd { font-variant-numeric: tabular-nums; }
.pay-total {
  margin-top: 13px;
  padding-top: 19px;
  border-top: 1px solid #d5dfda;
  font-weight: 700;
}
.pay-total dd { font-size: 24px; line-height: 1.25; }
.pay-receipt .pay-total { border-color: rgba(243, 248, 245, .24); }

.pay-foot {
  height: 56px;
  margin-top: 28px;
}
.pay-button {
  width: 100%;
  height: 100%;
  border: 0;
  border-radius: 12px;
  background: var(--green);
  color: #fff;
  font: inherit;
  font-size: 17px;
  font-weight: 700;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform .14s ease-out, background-color .14s ease-out;
}
.pay-button:hover { background: #1b5a4e; }
.pay-button:active { transform: scale(.98); background: #103a32; }
.pay-button:focus-visible { outline: 3px solid #5fa58f; outline-offset: 3px; }

.pay-number {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-size: 16px;
}
.pay-number strong {
  display: inline-block;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  user-select: all;
}

@media (max-width: 340px) {
  .pay-layer { padding-inline: 20px; }
  .pay-number { font-size: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .pay-button { transition: none; }
  .pay-button:active { transform: none; }
}
`;function T({totalLabel:e}){return(0,t.jsxs)("dl",{className:"pay-rows",children:[$.map(r=>(0,t.jsxs)("div",{className:"pay-row",children:[(0,t.jsx)("dt",{children:(0,t.jsx)("span",{"data-wave":!0,children:r.name})}),(0,t.jsx)("dd",{children:(0,t.jsx)("span",{"data-wave":!0,children:A(r.price)})})]},r.name)),(0,t.jsxs)("div",{className:"pay-row pay-total",children:[(0,t.jsx)("dt",{children:(0,t.jsx)("span",{"data-wave":!0,children:e})}),(0,t.jsx)("dd",{children:(0,t.jsx)("span",{"data-wave":!0,children:A(q)})})]})]})}function w(){let[e,r]=(0,o.useState)("order"),[I,D]=(0,o.useState)(""),h=(0,o.useRef)(null),N=(0,o.useRef)(null),k=(0,o.useRef)(null),M=(0,o.useRef)({x:0,y:0});function E(a){if(e!=="order")return;let m=h.current.getBoundingClientRect(),i=a.currentTarget.getBoundingClientRect(),p=a.detail>0,c=p?a.clientX:i.left+i.width/2,g=p?a.clientY:i.top+i.height/2;M.current={x:c-m.left,y:g-m.top},D(U()),r("moving")}return(0,o.useLayoutEffect)(()=>{if(e!=="moving")return;let a=h.current,m=N.current;if(k.current.focus({preventScroll:!0}),window.matchMedia("(prefers-reduced-motion: reduce)").matches){a.style.setProperty("--r","200vmax");let n=m.animate([{opacity:0},{opacity:1}],{duration:180,easing:"ease-out"});return n.onfinish=()=>r("done"),()=>{n.onfinish=null,n.cancel()}}let{x:i,y:p}=M.current,c=a.getBoundingClientRect(),g=Math.hypot(Math.max(i,c.width-i),Math.max(p,c.height-p)),L=g+F*2.5,R=Array.from(a.querySelectorAll("[data-wave]"),n=>{let s=n.getBoundingClientRect(),l=s.left+s.width/2-c.left-i,y=s.top+s.height/2-c.top-p,d=Math.hypot(l,y),u=Math.max(d,1);return{el:n,dist:d,ux:l/u,uy:y/u}});a.style.setProperty("--x",`${i}px`),a.style.setProperty("--y",`${p}px`);let x=0,b,P=n=>{b===void 0&&(b=n);let s=Math.min((n-b)/H,1),l=L*(1-Math.pow(1-s,1.8)),y=1-.45*Math.min(l/g,1);a.style.setProperty("--r",`${l.toFixed(2)}px`),a.style.setProperty("--crest",(Math.min(s*12,1)*y).toFixed(3));for(let d of R){let u=(d.dist-l)/F,v=j*y*Math.exp(-u*u);d.el.style.translate=v>.05?`${(d.ux*v).toFixed(2)}px ${(d.uy*v).toFixed(2)}px`:"none"}s<1?x=requestAnimationFrame(P):r("done")};return x=requestAnimationFrame(P),()=>{cancelAnimationFrame(x),a.style.setProperty("--crest","0");for(let n of R)n.el.style.translate=""}},[e]),(0,t.jsxs)("main",{className:"pay-page",children:[(0,t.jsx)("style",{children:Y}),(0,t.jsxs)("div",{className:"pay-card","data-phase":e,ref:h,children:[(0,t.jsxs)("section",{className:"pay-layer pay-order","aria-labelledby":"order-title",inert:e!=="order",children:[(0,t.jsx)("h1",{className:"pay-title",id:"order-title",children:(0,t.jsx)("span",{"data-wave":!0,children:"\u8A02\u55AE\u6458\u8981"})}),(0,t.jsx)(T,{totalLabel:"\u5408\u8A08"}),(0,t.jsx)("div",{className:"pay-foot",children:(0,t.jsx)("button",{type:"button",className:"pay-button","data-testid":"go",onClick:E,children:"\u78BA\u8A8D\u4ED8\u6B3E"})})]}),(0,t.jsxs)("section",{className:"pay-layer pay-receipt","aria-labelledby":"receipt-title",inert:e==="order",ref:N,children:[(0,t.jsx)("h1",{className:"pay-title",id:"receipt-title",tabIndex:-1,ref:k,children:(0,t.jsx)("span",{"data-wave":!0,children:"\u4ED8\u6B3E\u5B8C\u6210"})}),(0,t.jsx)(T,{totalLabel:"\u5408\u8A08"}),(0,t.jsxs)("div",{className:"pay-foot pay-number",children:[(0,t.jsx)("span",{"data-wave":!0,children:"\u8A02\u55AE\u7DE8\u865F"}),(0,t.jsx)("strong",{"data-wave":!0,children:I})]})]}),(0,t.jsx)("div",{className:"pay-crest","aria-hidden":"true"})]})]})}(0,B.createRoot)(document.getElementById("root")).render(C.default.createElement(w));
