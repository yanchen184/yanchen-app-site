import{b as W}from"./c-57MNAJFG.js";import{a as R,b as S}from"./c-K5K75P3W.js";import{b as h}from"./c-427Z5ASM.js";var D=h(R(),1),L=h(W(),1);var i=h(R(),1),e=h(S(),1),I=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],k=I.reduce((t,a)=>t+a.price,0),b=t=>`NT$${t.toLocaleString("en-US")}`,$=1200,G=96,H=1.6,_=320,T=150,l=64,E=640,z=1200,P=t=>Math.min(1,Math.max(0,t)),v=t=>{let a=P(t);return a*a*(3-2*a)};function B(){let t=document.createElement("canvas"),a=t.width=E/2,g=t.height=z/2,x=t.getContext("2d"),o=x.createImageData(a,g);for(let s=0;s<g;s++)for(let c=0;c<a;c++){let m=c*2*Math.PI*2/_,f=s*2*Math.PI*2/T,r=(s*a+c)*4;o.data[r]=127.5+127*Math.sin(f+.8*Math.sin(m)),o.data[r+1]=127.5+60*Math.sin(m+.6*Math.sin(f)),o.data[r+2]=128,o.data[r+3]=255}return x.putImageData(o,0,0),t.toDataURL("image/png")}function V(){let t=new Date;return`${[t.getFullYear(),String(t.getMonth()+1).padStart(2,"0"),String(t.getDate()).padStart(2,"0")].join("")}-${Math.floor(1e3+Math.random()*9e3)}`}var j=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 32px 20px;
    overflow: hidden;
    background: #cfdde1;
    color: #11272f;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei",
      "Noto Sans TC", sans-serif;
    line-height: 1.5;
  }

  .card {
    --mix: 0;
    display: grid;
    width: 100%;
    max-width: 384px;
    min-height: 420px;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 14px 34px rgba(17, 39, 47, 0.18);
  }

  .face {
    grid-area: 1 / 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    padding: 32px 28px 28px;
  }
  .summary { background: #fff; }
  .summary.is-gone { visibility: hidden; }
  .receipt {
    background: #0c4657;
    color: #fff;
    opacity: var(--mix);
  }
  .receipt.is-waiting { visibility: hidden; }

  .face h1 {
    margin: 0;
    font-size: 26px;
    font-weight: 700;
    line-height: 1.3;
  }
  .face h1:focus { outline: none; }

  .rows { margin: 28px 0 0; }
  .row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 16px;
    padding: 10px 0;
    font-size: 17px;
  }
  .row dt, .row dd { margin: 0; }
  .row dd { font-variant-numeric: tabular-nums; white-space: nowrap; }
  .row.total {
    margin-top: 14px;
    padding-top: 22px;
    border-top: 2px solid #11272f;
    font-weight: 700;
  }
  .row.total dd { font-size: 30px; line-height: 1.2; }

  .pay {
    width: 100%;
    min-height: 56px;
    margin-top: auto;
    padding: 12px 20px;
    border: 0;
    border-radius: 12px;
    background: #0c4657;
    color: #fff;
    font: inherit;
    font-size: 18px;
    font-weight: 700;
    cursor: pointer;
    transition: background-color 150ms ease, transform 150ms ease;
  }
  .pay:active { transform: scale(0.98); }
  .pay:focus-visible { outline: 3px solid #e2852e; outline-offset: 3px; }
  @media (hover: hover) {
    .pay:hover { background: #126079; }
  }

  .check { display: block; width: 60px; height: 60px; margin-bottom: 20px; }
  .receipt h1 { font-size: 34px; }
  .details { margin: auto 0 0; }
  .details dt { color: #b9d6de; font-size: 15px; }
  .details dd {
    margin: 2px 0 0;
    font-size: 24px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
  .details dd + dt { margin-top: 20px; }

  .defs { position: absolute; width: 0; height: 0; pointer-events: none; }

  @media (prefers-reduced-motion: reduce) {
    .pay { transition: none; }
    .pay:active { transform: none; }
  }
`;function M(){let[t,a]=(0,i.useState)("summary"),[g,x]=(0,i.useState)(""),[o]=(0,i.useState)(B),s=(0,i.useRef)(null),c=(0,i.useRef)(null),m=(0,i.useRef)(null),f=(0,i.useRef)(null),r=(0,i.useRef)(null),y=(0,i.useRef)(0),p=t!=="summary";(0,i.useEffect)(()=>()=>cancelAnimationFrame(y.current),[]),(0,i.useEffect)(()=>{p&&c.current?.focus({preventScroll:!0})},[p]);function U(){if(p)return;x(V()),a("switching");let n=s.current,w=window.matchMedia("(prefers-reduced-motion: reduce)").matches,C=w?200:$;if(!w){let u=m.current;u.setAttribute("width",n.offsetWidth+l*2),u.setAttribute("height",n.offsetHeight+l*2),r.current.setAttribute("scale",0),n.style.filter="url(#distortion-waves)"}let A,N=u=>{A??=u;let d=P((u-A)/C);if(w)n.style.setProperty("--mix",d);else{let F=d<.4?v(d/.4):1-v((d-.4)/.6),O=d*H%1;r.current.setAttribute("scale",G*F),f.current.setAttribute("y",-l-T*O),n.style.setProperty("--mix",v((d-.28)/.26))}d<1?y.current=requestAnimationFrame(N):(n.style.filter="",a("receipt"))};y.current=requestAnimationFrame(N)}return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:j}),(0,e.jsx)("svg",{className:"defs","aria-hidden":"true",children:(0,e.jsxs)("filter",{ref:m,id:"distortion-waves",filterUnits:"userSpaceOnUse",primitiveUnits:"userSpaceOnUse",x:-l,y:-l,width:"512",height:"600",colorInterpolationFilters:"sRGB",children:[(0,e.jsx)("feImage",{ref:f,href:o,x:-l,y:-l,width:E,height:z,preserveAspectRatio:"none",result:"waves"}),(0,e.jsx)("feDisplacementMap",{ref:r,in:"SourceGraphic",in2:"waves",scale:"0",xChannelSelector:"R",yChannelSelector:"G"})]})}),(0,e.jsxs)("div",{className:"card",ref:s,children:[(0,e.jsxs)("section",{className:`face summary${t==="receipt"?" is-gone":""}`,"aria-labelledby":"summary-title",inert:p,children:[(0,e.jsx)("h1",{id:"summary-title",children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsxs)("dl",{className:"rows",children:[I.map(n=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("dt",{children:n.name}),(0,e.jsx)("dd",{children:b(n.price)})]},n.name)),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("dt",{children:"\u5408\u8A08"}),(0,e.jsx)("dd",{children:b(k)})]})]}),(0,e.jsx)("button",{type:"button",className:"pay","data-testid":"go",onClick:U,children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}),(0,e.jsxs)("section",{className:`face receipt${p?"":" is-waiting"}`,"aria-labelledby":"receipt-title",inert:!p,children:[(0,e.jsxs)("svg",{className:"check",viewBox:"0 0 60 60","aria-hidden":"true",children:[(0,e.jsx)("circle",{cx:"30",cy:"30",r:"30",fill:"#fff"}),(0,e.jsx)("path",{d:"M18 31l8.5 8.5L43 23",fill:"none",stroke:"#0c4657",strokeWidth:"5",strokeLinecap:"round",strokeLinejoin:"round"})]}),(0,e.jsx)("h1",{id:"receipt-title",ref:c,tabIndex:-1,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsxs)("dl",{className:"details",children:[(0,e.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("dd",{children:g}),(0,e.jsx)("dt",{children:"\u4ED8\u6B3E\u91D1\u984D"}),(0,e.jsx)("dd",{children:b(k)})]})]})]})]})}(0,L.createRoot)(document.getElementById("root")).render(D.default.createElement(M));
