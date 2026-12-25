import{b as J}from"./c-57MNAJFG.js";import{a as B,b as E}from"./c-K5K75P3W.js";import{b as u}from"./c-427Z5ASM.js";var P=u(B(),1),I=u(J(),1);var r=u(B(),1),t=u(E(),1),L=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],F=L.reduce((e,c)=>e+c.price,0),y=e=>`NT$${e.toLocaleString("en-US")}`,W=1050,X=9,m=34;function G(){let e=new Date;return`${[e.getFullYear(),String(e.getMonth()+1).padStart(2,"0"),String(e.getDate()).padStart(2,"0")].join("")}-${Math.floor(1e3+Math.random()*9e3)}`}var K=`
  body { margin: 0; }

  .page {
    --ink: #14211f;
    --muted: #566562;
    --deep: #0e4a43;
    --foam: #e9f5f1;
    min-height: 100vh;
    min-height: 100dvh;
    box-sizing: border-box;
    display: grid;
    place-items: center;
    padding: 24px 16px;
    background: #d5dfdc;
    color: var(--ink);
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page *, .page *::before { box-sizing: border-box; }
  .page h1, .page p, .page dl, .page dd { margin: 0; }

  .card {
    position: relative;
    display: grid;
    width: min(100%, 384px);
    min-height: 424px;
    overflow: hidden;
    isolation: isolate;
    border-radius: 24px;
    background: #fff;
    box-shadow: 0 1px 2px rgba(14, 50, 45, .08), 0 24px 48px -20px rgba(14, 50, 45, .32);
  }

  .layer {
    grid-area: 1 / 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 28px;
  }
  .receipt { z-index: 1; background: var(--deep); color: var(--foam); }

  .title { font-size: 20px; line-height: 1.4; font-weight: 600; }

  .rows { margin-top: 24px !important; display: grid; gap: 14px; }
  .row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 16px;
    font-size: 16px;
    line-height: 1.5;
  }
  .row dt { color: var(--muted); }
  .row dd, .big, .order { font-variant-numeric: tabular-nums; }

  .total {
    margin-top: 8px;
    padding-top: 22px;
    border-top: 1px solid #dbe4e1;
  }
  .total dt { color: var(--ink); font-weight: 600; }
  .total dd { font-size: 30px; line-height: 1.2; font-weight: 650; letter-spacing: -.02em; }

  .go {
    width: 100%;
    min-height: 56px;
    margin-top: auto;
    border: 0;
    border-radius: 14px;
    background: var(--deep);
    color: #fff;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color .16s ease, transform .16s ease;
  }
  @media (hover: hover) { .go:hover { background: #0a3c36; } }
  .go:active { transform: scale(.98); }
  .go:focus-visible { outline: 3px solid #4fa898; outline-offset: 3px; }

  .check { display: block; width: 44px; height: 44px; color: #9fe3d0; }
  .done { margin-top: 18px !important; font-size: 32px; line-height: 1.25; font-weight: 650; outline: none; }
  .facts { margin-top: auto !important; display: grid; gap: 20px; }
  .facts dt { font-size: 14px; line-height: 1.5; color: #a9cec5; }
  .big { font-size: 22px; line-height: 1.4; font-weight: 600; }
  .order { font-size: 22px; line-height: 1.4; font-weight: 600; overflow-wrap: anywhere; }

  .crest { position: absolute; inset: 0; z-index: 2; pointer-events: none; }

  [data-float] { display: inline-block; }
  svg[data-float], h1[data-float] { display: block; }

  @media (prefers-reduced-motion: reduce) {
    .go { transition: none; }
    .go:active { transform: none; }
  }
`;function w(){let[e,c]=(0,r.useState)("pay"),[O,q]=(0,r.useState)(""),x=(0,r.useRef)(null),v=(0,r.useRef)(null),k=(0,r.useRef)(null),N=(0,r.useRef)(null),$=(0,r.useRef)({x:0,y:0});function D(n){if(e!=="pay")return;let l=x.current.getBoundingClientRect(),i=n.currentTarget.getBoundingClientRect(),s=n.detail>0,p=s?n.clientX:i.left+i.width/2,f=s?n.clientY:i.top+i.height/2;$.current={x:p-l.left,y:f-l.top},q(G()),c("wave")}return(0,r.useLayoutEffect)(()=>{if(e!=="wave")return;let n=x.current,l=v.current,i=k.current;if(N.current.focus({preventScroll:!0}),window.matchMedia("(prefers-reduced-motion: reduce)").matches){let o=l.animate([{opacity:0},{opacity:1}],{duration:200,easing:"ease-out"});return o.onfinish=()=>c("done"),()=>o.cancel()}let{x:s,y:p}=$.current,f=n.getBoundingClientRect(),U=Math.hypot(Math.max(s,f.width-s),Math.max(p,f.height-p))+m*3,M=[...n.querySelectorAll("[data-float]")].map(o=>{let a=o.getBoundingClientRect(),d=a.left+a.width/2-f.left-s,g=a.top+a.height/2-f.top-p,h=Math.hypot(d,g)||1;return{el:o,distance:h,ux:d/h,uy:g/h}}),R=o=>{let a=U*(1-Math.pow(1-o,1.9)),d=1-.45*o,g=`${s}px ${p}px`;l.style.clipPath=`circle(${a}px at ${g})`,i.style.background=`radial-gradient(circle at ${g},
        rgba(190,245,228,0) ${a-m*2.2}px,
        rgba(190,245,228,${.12*d}) ${a-m}px,
        rgba(205,250,236,${.62*d}) ${a-3}px,
        rgba(14,74,67,${.26*d}) ${a+1}px,
        rgba(14,74,67,0) ${a+m}px)`;for(let{el:h,distance:j,ux:H,uy:Y}of M){let T=(a-j)/m,A=X*d*Math.exp(-T*T);h.style.transform=`translate(${H*A}px, ${Y*A}px)`}},S=()=>{l.style.clipPath="",i.style.background="";for(let{el:o}of M)o.style.transform=""},b,z,C=o=>{z??=o;let a=Math.min((o-z)/W,1);R(a),a<1?b=requestAnimationFrame(C):(S(),c("done"))};return R(0),b=requestAnimationFrame(C),()=>{cancelAnimationFrame(b),S()}},[e]),(0,t.jsxs)("main",{className:"page",children:[(0,t.jsx)("style",{children:K}),(0,t.jsxs)("div",{className:"card",ref:x,children:[e!=="done"&&(0,t.jsxs)("section",{className:"layer","aria-label":"\u8A02\u55AE\u6458\u8981",inert:e==="wave",children:[(0,t.jsx)("h1",{className:"title",children:(0,t.jsx)("span",{"data-float":!0,children:"\u8A02\u55AE\u6458\u8981"})}),(0,t.jsxs)("dl",{className:"rows",children:[L.map(n=>(0,t.jsxs)("div",{className:"row",children:[(0,t.jsx)("dt",{children:(0,t.jsx)("span",{"data-float":!0,children:n.name})}),(0,t.jsx)("dd",{children:(0,t.jsx)("span",{"data-float":!0,children:y(n.price)})})]},n.name)),(0,t.jsxs)("div",{className:"row total",children:[(0,t.jsx)("dt",{children:(0,t.jsx)("span",{"data-float":!0,children:"\u5408\u8A08"})}),(0,t.jsx)("dd",{children:(0,t.jsx)("span",{"data-float":!0,children:y(F)})})]})]}),(0,t.jsx)("button",{type:"button",className:"go","data-testid":"go",onClick:D,children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}),e!=="pay"&&(0,t.jsxs)("section",{className:"layer receipt","aria-label":"\u6536\u64DA",ref:v,children:[(0,t.jsxs)("svg",{className:"check","data-float":!0,viewBox:"0 0 44 44",fill:"none",stroke:"currentColor",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,t.jsx)("circle",{cx:"22",cy:"22",r:"20"}),(0,t.jsx)("path",{d:"M13.5 22.5l6 6 11.5-12.5"})]}),(0,t.jsx)("h1",{className:"done","data-float":!0,tabIndex:-1,ref:N,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,t.jsxs)("dl",{className:"facts",children:[(0,t.jsxs)("div",{children:[(0,t.jsx)("dt",{children:(0,t.jsx)("span",{"data-float":!0,children:"\u4ED8\u6B3E\u91D1\u984D"})}),(0,t.jsx)("dd",{className:"big",children:(0,t.jsx)("span",{"data-float":!0,children:y(F)})})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("dt",{children:(0,t.jsx)("span",{"data-float":!0,children:"\u8A02\u55AE\u7DE8\u865F"})}),(0,t.jsx)("dd",{className:"order",children:(0,t.jsx)("span",{"data-float":!0,children:O})})]})]})]}),e==="wave"&&(0,t.jsx)("div",{className:"crest",ref:k,"aria-hidden":"true"})]})]})}(0,I.createRoot)(document.getElementById("root")).render(P.default.createElement(w));
