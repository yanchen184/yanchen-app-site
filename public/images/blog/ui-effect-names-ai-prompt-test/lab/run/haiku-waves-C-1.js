import{b as J}from"./c-57MNAJFG.js";import{a as A,b as z}from"./c-K5K75P3W.js";import{b as p}from"./c-427Z5ASM.js";var T=p(A(),1),I=p(J(),1);var t=p(A(),1),e=p(z(),1),S=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],M=S.reduce((n,a)=>n+a.price,0),_=1e3,K="polygon(0px 0px, 0px 0px, 0px 0px)";function Q(){let n=new Date().toISOString().slice(0,10).replace(/-/g,""),a=Math.random().toString(36).slice(2,7).toUpperCase();return`ORD-${n}-${a}`}function m(){let[n,a]=(0,t.useState)("idle"),[P,C]=(0,t.useState)(""),[F,D]=(0,t.useState)(""),h=(0,t.useRef)(null),u=(0,t.useRef)(null),x=(0,t.useRef)(null),g=(0,t.useRef)(null),b=(0,t.useRef)(null),v=(0,t.useRef)(null),O=()=>{n==="idle"&&(C(Q()),D(new Date().toLocaleString("zh-TW",{hour12:!1})),a("animating"))};return(0,t.useEffect)(()=>{if(n!=="animating")return;let s=h.current,j=u.current,E=x.current,B=g.current,y=b.current,H=v.current,r=s.clientWidth,d=s.clientHeight;B.setAttribute("viewBox",`0 0 ${r} ${d}`);let L=s.getBoundingClientRect(),w=j.getBoundingClientRect(),N=w.top-L.top+w.height/2,q=performance.now(),l,k=U=>{let o=Math.min((U-q)/_,1),W=1-Math.pow(1-o,3),G=N-(N+30)*W,R=18*Math.sin(Math.PI*o),$=i=>G+R*Math.sin(i*.035+o*14)+R*.5*Math.sin(i*.09-o*9),c=[];for(let i=0;i<=r;i+=6)c.push([i,$(i)]);c.push([r,$(r)]);let Y=c.map(([i,f])=>`${i.toFixed(1)}px ${f.toFixed(1)}px`).join(", ");E.style.clipPath=`polygon(${Y}, ${r}px ${d}px, 0px ${d}px)`,y.setAttribute("d","M"+c.map(([i,f])=>`${i.toFixed(1)} ${f.toFixed(1)}`).join(" L")),H.setAttribute("scale",String(36*Math.sin(Math.PI*o))),o<1?l=requestAnimationFrame(k):(y.setAttribute("d",""),a("paid"))};return l=requestAnimationFrame(k),()=>cancelAnimationFrame(l)},[n]),(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:V}),(0,e.jsx)("svg",{width:"0",height:"0",className:"defs","aria-hidden":"true",children:(0,e.jsxs)("filter",{id:"wave-distort",x:"-10%",y:"-10%",width:"120%",height:"120%",children:[(0,e.jsx)("feTurbulence",{type:"turbulence",baseFrequency:"0.015 0.06",numOctaves:"2",seed:"3",result:"noise"}),(0,e.jsx)("feDisplacementMap",{ref:v,in:"SourceGraphic",in2:"noise",scale:"0",xChannelSelector:"R",yChannelSelector:"G"})]})}),(0,e.jsxs)("div",{className:"card",ref:h,children:[!(n==="paid")&&(0,e.jsxs)("div",{className:"summary",children:[(0,e.jsx)("h1",{children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsx)("ul",{className:"items",children:S.map(s=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{children:s.name}),(0,e.jsxs)("span",{children:["NT$",s.price]})]},s.name))}),(0,e.jsxs)("div",{className:"total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsxs)("span",{children:["NT$",M]})]}),(0,e.jsx)("button",{ref:u,"data-testid":"go",className:"pay",onClick:O,disabled:n!=="idle",children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}),n!=="idle"&&(0,e.jsxs)("div",{ref:x,role:"status",className:"receipt",style:n==="animating"?{clipPath:K,filter:"url(#wave-distort)"}:void 0,children:[(0,e.jsx)("div",{className:"check",children:"\u2713"}),(0,e.jsx)("h2",{children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("p",{className:"label",children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("p",{className:"order-no",children:P}),(0,e.jsxs)("div",{className:"receipt-row",children:[(0,e.jsx)("span",{children:"\u4ED8\u6B3E\u91D1\u984D"}),(0,e.jsxs)("span",{children:["NT$",M]})]}),(0,e.jsxs)("div",{className:"receipt-row",children:[(0,e.jsx)("span",{children:"\u4ED8\u6B3E\u6642\u9593"}),(0,e.jsx)("span",{children:F})]})]}),(0,e.jsx)("svg",{ref:g,className:"front","aria-hidden":"true",preserveAspectRatio:"none",children:(0,e.jsx)("path",{ref:b,d:""})})]})]})}var V=`
  * { box-sizing: border-box; }

  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    background: #f4efe9;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
    color: #2b2320;
    padding: 24px;
  }

  .defs { position: absolute; width: 0; height: 0; }

  .card {
    position: relative;
    width: 100%;
    max-width: 380px;
    min-height: 460px;
    background: #fffdf9;
    border-radius: 20px;
    box-shadow: 0 16px 40px rgba(60, 35, 20, 0.12);
    overflow: hidden;
  }

  .summary {
    padding: 32px 28px;
  }

  .summary h1 {
    margin: 0 0 20px;
    font-size: 22px;
  }

  .items {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .items li {
    display: flex;
    justify-content: space-between;
    padding: 12px 0;
    border-bottom: 1px dashed #e3d8cc;
    font-size: 16px;
  }

  .total {
    display: flex;
    justify-content: space-between;
    padding: 16px 0 28px;
    font-size: 18px;
    font-weight: 700;
  }

  .pay {
    width: 100%;
    padding: 14px;
    border: none;
    border-radius: 12px;
    background: #c2410c;
    color: #fff;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.15s, opacity 0.2s;
  }

  .pay:hover:not(:disabled) { transform: translateY(-1px); }
  .pay:disabled { opacity: 0.6; cursor: default; }

  .receipt {
    position: absolute;
    inset: 0;
    z-index: 1;
    background: #fffdf9;
    padding: 40px 28px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .check {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: #16a34a;
    color: #fff;
    font-size: 36px;
    line-height: 64px;
    margin-bottom: 16px;
  }

  .receipt h2 {
    margin: 0 0 24px;
    font-size: 24px;
  }

  .label {
    margin: 0;
    color: #8a7b70;
    font-size: 14px;
  }

  .order-no {
    margin: 6px 0 28px;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.5px;
    word-break: break-all;
  }

  .receipt-row {
    width: 100%;
    display: flex;
    justify-content: space-between;
    padding: 10px 0;
    border-top: 1px dashed #e3d8cc;
    font-size: 15px;
  }

  .front {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: 2;
    pointer-events: none;
    overflow: visible;
  }

  .front path {
    fill: none;
    stroke: #fb923c;
    stroke-width: 3;
    stroke-linejoin: round;
    filter: drop-shadow(0 0 6px rgba(251, 146, 60, 0.8));
  }
`;(0,I.createRoot)(document.getElementById("root")).render(T.default.createElement(m));
