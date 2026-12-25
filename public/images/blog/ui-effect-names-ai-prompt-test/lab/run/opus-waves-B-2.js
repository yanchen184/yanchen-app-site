import{b as q}from"./c-57MNAJFG.js";import{a as F,b as R}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var I=o(F(),1),C=o(q(),1);var r=o(F(),1),e=o(R(),1),z=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],$=z.reduce((t,s)=>t+s.price,0),f=t=>`NT$${t.toLocaleString("en-US")}`,B=1300,G=110,l=5,u=t=>t*t*(3-2*t),T=t=>Math.min(1,Math.max(0,t));function j(){let t=new Date;return`${[t.getFullYear(),String(t.getMonth()+1).padStart(2,"0"),String(t.getDate()).padStart(2,"0")].join("")}-${Math.floor(1e5+Math.random()*9e5)}`}var H=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  --green: #12463a;
  --ink: #16251f;
  --muted: #586a62;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 32px 20px;
  overflow: hidden;
  background: #d5dfd8;
  color: var(--ink);
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

.card {
  display: grid;
  width: 100%;
  max-width: 380px;
}

.face {
  grid-area: 1 / 1;
  min-width: 0;
  min-height: 384px;
  display: flex;
  flex-direction: column;
  padding: 32px;
  border-radius: 20px;
}
.summary { background: #fff; }
.receipt { background: var(--green); color: #f1f7f3; }
.is-hidden { visibility: hidden; }

.title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  outline: none;
}

.rows { margin: 28px 0 0; }
.row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  padding: 7px 0;
}
.row dt { color: var(--muted); }
.row dd { margin: 0; font-variant-numeric: tabular-nums; }
.row.total {
  margin-top: 14px;
  padding-top: 20px;
  border-top: 1px solid #d9e1dc;
}
.row.total dt { color: var(--ink); font-weight: 600; }
.row.total dd { font-size: 28px; font-weight: 600; line-height: 1.2; }

.pay {
  width: 100%;
  min-height: 52px;
  margin-top: auto;
  border: 0;
  border-radius: 12px;
  background: var(--green);
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color 150ms ease, transform 150ms ease;
}
.pay:active { transform: scale(0.98); }
.pay:focus-visible { outline: 3px solid #5fa58f; outline-offset: 3px; }
@media (hover: hover) {
  .pay:hover { background: #1b5c4d; }
}

.check { display: block; margin-bottom: 20px; }
.receipt .title { font-size: 32px; }
.details { margin: auto 0 0; }
.details dt { color: #b3cfc3; font-size: 14px; }
.details dd {
  margin: 2px 0 0;
  font-size: 20px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.details dd + dt { margin-top: 18px; }

@media (prefers-reduced-motion: reduce) {
  .pay { transition: none; }
}
`;function h(){let[t,s]=(0,r.useState)(null),[D,E]=(0,r.useState)(!1),n=t!==null,g=(0,r.useRef)(null),y=(0,r.useRef)(null),b=(0,r.useRef)(null),x=(0,r.useRef)(null),w=(0,r.useRef)(null);return(0,r.useLayoutEffect)(()=>{if(!n)return;let a=g.current,d=y.current,p=window.matchMedia("(prefers-reduced-motion: reduce)").matches,L=p?200:B,m,v,k=i=>{d.style.webkitMaskImage=i,d.style.maskImage=i},N=i=>{if(p){d.style.opacity=String(i);return}let c=i<.38?u(i/.38):1-u((i-.38)/.62);w.current.setAttribute("scale",(G*c).toFixed(2)),x.current.setAttribute("baseFrequency",`${(.004+i*.002).toFixed(5)} ${(.021-i*.007).toFixed(5)}`);let O=u(T((i-.1)/.65)),A=-l+O*(100+l*2);k(`linear-gradient(to top, #000 ${A-l}%, transparent ${A+l}%)`)},S=()=>{a.style.filter="",d.style.opacity="",k("")};N(0),p||(a.style.filter="url(#distortion-waves)"),b.current.focus({preventScroll:!0});let M=i=>{v??=i;let c=T((i-v)/L);N(c),c<1?m=requestAnimationFrame(M):(S(),E(!0))};return m=requestAnimationFrame(M),()=>{cancelAnimationFrame(m),S()}},[n]),(0,e.jsxs)("main",{className:"page",lang:"zh-Hant-TW",children:[(0,e.jsx)("style",{children:H}),(0,e.jsx)("svg",{width:"0",height:"0","aria-hidden":"true",style:{position:"absolute"},children:(0,e.jsxs)("filter",{id:"distortion-waves",x:"-20%",y:"-20%",width:"140%",height:"140%",colorInterpolationFilters:"sRGB",children:[(0,e.jsx)("feTurbulence",{ref:x,type:"fractalNoise",baseFrequency:"0.004 0.021",numOctaves:"1",seed:"7",result:"noise"}),(0,e.jsx)("feColorMatrix",{in:"noise",type:"matrix",values:`1.8 0 0 0 -0.4
                    0 0.7 0 0 0.15
                    0 0 1 0 0
                    0 0 0 0 1`,result:"waves"}),(0,e.jsx)("feDisplacementMap",{ref:w,in:"SourceGraphic",in2:"waves",scale:"0",xChannelSelector:"R",yChannelSelector:"G"})]})}),(0,e.jsxs)("div",{className:"card",ref:g,children:[(0,e.jsxs)("section",{className:`face summary${D?" is-hidden":""}`,"aria-labelledby":"summary-title",inert:n,children:[(0,e.jsx)("h1",{className:"title",id:"summary-title",children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsxs)("dl",{className:"rows",children:[z.map(a=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("dt",{children:a.name}),(0,e.jsx)("dd",{children:f(a.price)})]},a.name)),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("dt",{children:"\u5408\u8A08"}),(0,e.jsx)("dd",{children:f($)})]})]}),(0,e.jsx)("button",{type:"button",className:"pay","data-testid":"go",onClick:()=>s(a=>a??j()),children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}),(0,e.jsxs)("section",{ref:y,className:`face receipt${n?"":" is-hidden"}`,"aria-labelledby":"receipt-title",inert:!n,children:[(0,e.jsxs)("svg",{className:"check",width:"44",height:"44",viewBox:"0 0 44 44",fill:"none","aria-hidden":"true",children:[(0,e.jsx)("circle",{cx:"22",cy:"22",r:"22",fill:"#f1f7f3"}),(0,e.jsx)("path",{d:"M13.5 22.5l6 6 11-12",stroke:"#12463a",strokeWidth:"3.5",strokeLinecap:"round",strokeLinejoin:"round"})]}),(0,e.jsx)("h1",{className:"title",id:"receipt-title",ref:b,tabIndex:-1,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsxs)("dl",{className:"details",children:[(0,e.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("dd",{children:t}),(0,e.jsx)("dt",{children:"\u4ED8\u6B3E\u91D1\u984D"}),(0,e.jsx)("dd",{children:f($)})]})]})]})]})}(0,C.createRoot)(document.getElementById("root")).render(I.default.createElement(h));
