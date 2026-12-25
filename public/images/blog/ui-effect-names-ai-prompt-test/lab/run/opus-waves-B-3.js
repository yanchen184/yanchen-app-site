import{b as Y}from"./c-57MNAJFG.js";import{a as F,b as U}from"./c-K5K75P3W.js";import{b}from"./c-427Z5ASM.js";var G=b(F(),1),H=b(Y(),1);var a=b(F(),1),t=b(U(),1),B=[{label:"\u5496\u5561\u8C46",amount:420},{label:"\u904B\u8CBB",amount:60}],O=B.reduce((e,o)=>e+o.amount,0),k=e=>`NT$${e.toLocaleString("en-US")}`,Q=1250,V=58,d=60,S=380,N=26;function X(){let e=new Date,o=[e.getFullYear(),String(e.getMonth()+1).padStart(2,"0"),String(e.getDate()).padStart(2,"0")].join(""),r=String(Math.floor(Math.random()*1e6)).padStart(6,"0");return`${o}-${r}`}function Z(){let o=S,r=document.createElement("canvas");r.width=240,r.height=o;let w=r.getContext("2d"),c=w.createImageData(240,o);for(let l=0;l<o;l++){let m=l-o/2,u=Math.exp(-(m*m)/6728);for(let f=0;f<240;f++){let p=f/240,x=13*Math.sin(p*Math.PI*2+.6),h=(m+x)/74*Math.PI*2,n=(l*240+f)*4;c.data[n]=128+127*u*Math.sin(h),c.data[n+1]=128+80*u*Math.cos(h*.8+p*Math.PI*2),c.data[n+2]=128,c.data[n+3]=255}}return w.putImageData(c,0,0),r.toDataURL("image/png")}var P=e=>{let o=Math.min(1,Math.max(0,e));return o*o*(3-2*o)};function y(e,o){e.style.webkitMaskImage=o,e.style.maskImage=o}var _=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 32px 20px;
    overflow: hidden;
    background: #12363a;
    color: #14282a;
    font-family: "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .defs { position: absolute; width: 0; height: 0; }
  .wave { width: 100%; max-width: 392px; }

  .card {
    display: grid;
    background: #f4f7f3;
    border-radius: 20px;
    box-shadow: 0 14px 32px rgba(3, 18, 20, 0.34);
  }

  .face {
    grid-area: 1 / 1;
    min-width: 0;
    min-height: 384px;
    padding: 32px;
    display: flex;
    flex-direction: column;
  }

  .face h1 {
    margin: 0;
    font-size: 26px;
    line-height: 1.3;
    font-weight: 700;
    outline: none;
  }

  .rows { margin: 28px 0 0; }
  .row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    padding: 9px 0;
    font-size: 16px;
    line-height: 1.5;
  }
  .row dt { color: #4b6062; }
  .row dd { margin: 0; font-variant-numeric: tabular-nums; }

  .row.total {
    margin-top: 12px;
    padding-top: 20px;
    border-top: 1px solid #cbd6d1;
  }
  .row.total dt { color: inherit; font-weight: 600; }
  .row.total dd { font-size: 28px; line-height: 1.2; font-weight: 700; }

  .go {
    margin-top: auto;
    width: 100%;
    min-height: 54px;
    border: 0;
    border-radius: 12px;
    background: #bf4119;
    color: #fff;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 140ms ease;
  }
  .go:hover { background: #a83612; }
  .go:active { background: #912d0d; }
  .go:focus-visible { outline: 3px solid #12363a; outline-offset: 3px; }

  .check { display: block; width: 52px; height: 52px; margin-bottom: 20px; }

  .order {
    margin: auto 0 0;
    padding-top: 20px;
    border-top: 1px solid #cbd6d1;
  }
  .order dt { font-size: 14px; color: #4b6062; }
  .order dd {
    margin: 4px 0 0;
    font-size: 22px;
    line-height: 1.35;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }

  @media (max-width: 360px) {
    .face { padding: 24px; }
  }
`;function I(){let[e,o]=(0,a.useState)("summary"),[r,w]=(0,a.useState)(""),[c]=(0,a.useState)(Z),l=(0,a.useRef)(null),m=(0,a.useRef)(null),u=(0,a.useRef)(null),f=(0,a.useRef)(null),p=(0,a.useRef)(null),x=(0,a.useRef)(null),h=(0,a.useRef)(null),n=e!=="summary";function W(){if(n)return;w(X());let i=window.matchMedia("(prefers-reduced-motion: reduce)").matches;o(i?"receipt":"waving")}return(0,a.useEffect)(()=>{n&&f.current?.focus({preventScroll:!0})},[n]),(0,a.useLayoutEffect)(()=>{if(e!=="waving")return;let i=l.current,R=m.current,A=u.current,E=x.current,j=h.current,q=i.offsetWidth,T=i.offsetHeight;for(let s of[p.current,E])s.setAttribute("x",-d),s.setAttribute("width",q+d*2);p.current.setAttribute("y",-d),p.current.setAttribute("height",T+d*2);let $=s=>{let v=1-Math.pow(1-s,1.5),g=T+N,J=-d,M=g+(J-g)*v,K=V*P(s/.16)*P((1-s)/.4);E.setAttribute("y",M-S/2),j.setAttribute("scale",K);let L=`${M-N}px`,z=`${M+N}px`;y(R,`linear-gradient(to bottom, #000 ${L}, transparent ${z})`),y(A,`linear-gradient(to bottom, transparent ${L}, #000 ${z})`)};$(0),i.style.filter="url(#distortion-waves)";let D,C=requestAnimationFrame(function s(v){D??=v;let g=Math.min(1,(v-D)/Q);$(g),g<1?C=requestAnimationFrame(s):o("receipt")});return()=>{cancelAnimationFrame(C),i.style.filter="",y(R,""),y(A,"")}},[e]),(0,t.jsxs)("main",{className:"page",children:[(0,t.jsx)("style",{children:_}),(0,t.jsx)("svg",{className:"defs","aria-hidden":"true",focusable:"false",children:(0,t.jsxs)("filter",{id:"distortion-waves",ref:p,filterUnits:"userSpaceOnUse",primitiveUnits:"userSpaceOnUse",colorInterpolationFilters:"sRGB",x:-d,y:-d,width:"512",height:"504",children:[(0,t.jsx)("feFlood",{floodColor:"rgb(128,128,128)",result:"still"}),(0,t.jsx)("feImage",{ref:x,href:c,preserveAspectRatio:"none",x:-d,y:"0",width:"512",height:S,result:"packet"}),(0,t.jsxs)("feMerge",{result:"map",children:[(0,t.jsx)("feMergeNode",{in:"still"}),(0,t.jsx)("feMergeNode",{in:"packet"})]}),(0,t.jsx)("feDisplacementMap",{ref:h,in:"SourceGraphic",in2:"map",scale:"0",xChannelSelector:"R",yChannelSelector:"G"})]})}),(0,t.jsx)("div",{className:"wave",ref:l,children:(0,t.jsxs)("div",{className:"card",children:[(0,t.jsxs)("section",{className:"face",ref:m,"aria-labelledby":"summary-title",inert:n,style:{visibility:e==="receipt"?"hidden":"visible"},children:[(0,t.jsx)("h1",{id:"summary-title",children:"\u8A02\u55AE\u6458\u8981"}),(0,t.jsxs)("dl",{className:"rows",children:[B.map(i=>(0,t.jsxs)("div",{className:"row",children:[(0,t.jsx)("dt",{children:i.label}),(0,t.jsx)("dd",{children:k(i.amount)})]},i.label)),(0,t.jsxs)("div",{className:"row total",children:[(0,t.jsx)("dt",{children:"\u5408\u8A08"}),(0,t.jsx)("dd",{children:k(O)})]})]}),(0,t.jsx)("button",{type:"button",className:"go","data-testid":"go",onClick:W,children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}),(0,t.jsxs)("section",{className:"face",ref:u,"aria-labelledby":"receipt-title",inert:!n,style:{visibility:n?"visible":"hidden"},children:[(0,t.jsxs)("svg",{className:"check",viewBox:"0 0 52 52","aria-hidden":"true",children:[(0,t.jsx)("circle",{cx:"26",cy:"26",r:"26",fill:"#12363a"}),(0,t.jsx)("path",{d:"M16 27l7 7 14-15",fill:"none",stroke:"#f4f7f3",strokeWidth:"4",strokeLinecap:"round",strokeLinejoin:"round"})]}),(0,t.jsx)("h1",{id:"receipt-title",ref:f,tabIndex:-1,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,t.jsx)("dl",{className:"rows",children:(0,t.jsxs)("div",{className:"row",children:[(0,t.jsx)("dt",{children:"\u4ED8\u6B3E\u91D1\u984D"}),(0,t.jsx)("dd",{children:k(O)})]})}),(0,t.jsxs)("dl",{className:"order",children:[(0,t.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,t.jsx)("dd",{children:r})]})]})]})})]})}(0,H.createRoot)(document.getElementById("root")).render(G.default.createElement(I));
