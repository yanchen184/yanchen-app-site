import{b as V}from"./c-57MNAJFG.js";import{a as P,b as j}from"./c-K5K75P3W.js";import{b as k}from"./c-427Z5ASM.js";var H=k(P(),1),J=k(V(),1);var a=k(P(),1),e=k(j(),1),W=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],X=W.reduce((t,c)=>t+c.price,0),G=t=>`NT$${t.toLocaleString("en-US")}`,Z=1e3,$=64,_=.72;function ee(){let t=new Date;return`${[t.getFullYear(),String(t.getMonth()+1).padStart(2,"0"),String(t.getDate()).padStart(2,"0")].join("")}-${Math.floor(1e3+Math.random()*9e3)}`}function te(){let l=document.createElement("canvas");l.width=l.height=512;let g=l.getContext("2d");if(!g)return"";let i=g.createImageData(512,512);for(let s=0;s<512;s++)for(let d=0;d<512;d++){let y=(d+.5)/512*2-1,x=(s+.5)/512*2-1,u=Math.hypot(y,x),o=(u-.45)/(1-.45),f=0;o>0&&o<1&&(f=Math.sin(o*Math.PI*5)*Math.sin(o*Math.PI)**2);let p=(s*512+d)*4;i.data[p]=Math.round(128+127*f*y/u),i.data[p+1]=Math.round(128+127*f*x/u),i.data[p+2]=128,i.data[p+3]=255}return g.putImageData(i,0,0),l.toDataURL("image/png")}var ae=`
  body { margin: 0; }

  .pay-page {
    --ink: #14272d;
    --muted: #56696f;
    --deep: #0a4b57;
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 32px 20px;
    background: #c8d4d7;
    color: var(--ink);
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .pay-page *, .pay-page *::before { box-sizing: border-box; }

  .pay-card {
    position: relative;
    display: grid;
    width: 100%;
    max-width: 384px;
    min-height: 468px;
    overflow: hidden;
    border-radius: 20px;
    background: #fbfdfd;
    box-shadow: 0 14px 36px -10px rgba(12, 46, 55, 0.32);
  }

  .pay-screen {
    grid-area: 1 / 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    padding: 32px;
  }
  .pay-summary { background: #fbfdfd; }
  .pay-receipt { position: relative; background: var(--deep); color: #f3fafa; }

  .pay-title {
    margin: 0;
    font-size: 24px;
    line-height: 1.35;
    font-weight: 650;
  }
  .pay-receipt .pay-title { font-size: 36px; line-height: 1.25; outline: none; }

  .pay-lines { margin: 28px 0 0; }
  .pay-line {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 16px;
    padding: 9px 0;
    font-size: 16px;
    line-height: 1.5;
  }
  .pay-line dt { color: var(--muted); }
  .pay-line dd { margin: 0; font-variant-numeric: tabular-nums; }
  .pay-line.is-total {
    margin-top: 14px;
    padding-top: 20px;
    border-top: 1px solid #d3dee0;
  }
  .pay-line.is-total dt { color: inherit; font-weight: 600; }
  .pay-line.is-total dd { font-size: 30px; line-height: 1.2; font-weight: 650; }

  .pay-button {
    width: 100%;
    min-height: 54px;
    margin-top: auto;
    border: 0;
    border-radius: 12px;
    background: var(--deep);
    color: #fff;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color 140ms ease;
  }
  .pay-button:hover { background: #0d5b69; }
  .pay-button:active { background: #083c46; }
  .pay-button:focus-visible { outline: 3px solid #3d9caf; outline-offset: 3px; }

  .pay-check { display: block; width: 52px; height: 52px; margin-bottom: 22px; }

  .pay-order { margin: 28px 0 0; }
  .pay-order dt { font-size: 14px; line-height: 1.5; color: #b2d3d8; }
  .pay-order dd {
    margin: 2px 0 0;
    font-size: 22px;
    line-height: 1.4;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }

  .pay-receipt .pay-lines { margin-top: auto; }
  .pay-receipt .pay-line { padding: 5px 0; }
  .pay-receipt .pay-line dt { color: #b2d3d8; }
  .pay-receipt .pay-line.is-total {
    margin-top: 10px;
    padding-top: 16px;
    border-top-color: rgba(255, 255, 255, 0.22);
  }
  .pay-receipt .pay-line.is-total dt { color: inherit; }
  .pay-receipt .pay-line.is-total dd { font-size: 24px; }

  .pay-sheen { position: absolute; inset: 0; pointer-events: none; }
  .pay-defs { position: absolute; width: 0; height: 0; overflow: hidden; }

  @media (max-width: 360px) {
    .pay-screen { padding: 26px 22px; }
  }
`;function q(){return(0,e.jsxs)("dl",{className:"pay-lines",children:[W.map(t=>(0,e.jsxs)("div",{className:"pay-line",children:[(0,e.jsx)("dt",{children:t.name}),(0,e.jsx)("dd",{children:G(t.price)})]},t.name)),(0,e.jsxs)("div",{className:"pay-line is-total",children:[(0,e.jsx)("dt",{children:"\u5408\u8A08"}),(0,e.jsx)("dd",{children:G(X)})]})]})}function C(){let[t,c]=(0,a.useState)("summary"),[l,g]=(0,a.useState)(""),[i]=(0,a.useState)(te),s=(0,a.useRef)(!1),d=(0,a.useRef)(null),y=(0,a.useRef)(null),x=(0,a.useRef)(null),u=(0,a.useRef)(null),o=(0,a.useRef)(null),f=(0,a.useRef)(null),p=(0,a.useRef)(null),B=(0,a.useRef)(null),Y=()=>{if(s.current)return;s.current=!0,g(ee());let b=window.matchMedia("(prefers-reduced-motion: reduce)").matches;c(b?"receipt":"wave")};return(0,a.useLayoutEffect)(()=>{if(t!=="wave")return;let b=d.current,N=x.current,I=b.getBoundingClientRect(),R=y.current.getBoundingClientRect(),{width:D,height:E}=I,v=R.left-I.left+R.width/2,w=R.top-I.top+R.height/2,K=Math.hypot(Math.max(v,D-v),Math.max(w,E-w))*1.14,Q={x:-$,y:-$,width:D+$*2,height:E+$*2};for(let[r,m]of Object.entries(Q))f.current.setAttribute(r,m);let F=r=>{let m=r*.65+(1-(1-r)**2)*.35,n=4+(K-4)*m,h=n/_,O=r<.68?1:.5+.5*Math.cos((r-.68)/.32*Math.PI),z=p.current;z.setAttribute("x",v-h),z.setAttribute("y",w-h),z.setAttribute("width",h*2),z.setAttribute("height",h*2),B.current.setAttribute("scale",Math.min(h*.12,54)*O);let T=Math.min(n*.1,16),U=`radial-gradient(circle at ${v}px ${w}px, #000 ${n-T}px, transparent ${n+T}px)`;N.style.webkitMaskImage=U,N.style.maskImage=U;let M=h*.11;o.current.style.opacity=O,o.current.style.background=`radial-gradient(circle at ${v}px ${w}px,
        rgba(255,255,255,0) ${Math.max(0,n-M*2.2)}px,
        rgba(255,255,255,.16) ${Math.max(0,n-M*1.5)}px,
        rgba(4,38,46,.12) ${Math.max(0,n-M*.8)}px,
        rgba(255,255,255,.38) ${n}px,
        rgba(4,58,70,.2) ${n+M*.8}px,
        rgba(4,58,70,0) ${n+M*1.9}px)`};F(0),i&&(b.style.filter="url(#pay-wave)");let S=0,A=null,L=r=>{A===null&&(A=r);let m=Math.min((r-A)/Z,1);F(m),m<1?S=requestAnimationFrame(L):c("receipt")};return S=requestAnimationFrame(L),()=>{cancelAnimationFrame(S),b.style.filter="",N.style.webkitMaskImage="",N.style.maskImage=""}},[t,i]),(0,a.useEffect)(()=>{t==="receipt"&&u.current?.focus({preventScroll:!0})},[t]),(0,e.jsxs)("main",{className:"pay-page",children:[(0,e.jsx)("style",{children:ae}),(0,e.jsx)("svg",{className:"pay-defs","aria-hidden":"true",children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"pay-wave",ref:f,filterUnits:"userSpaceOnUse",primitiveUnits:"userSpaceOnUse",colorInterpolationFilters:"sRGB",children:[(0,e.jsx)("feFlood",{floodColor:"rgb(128,128,128)",result:"still"}),(0,e.jsx)("feImage",{ref:p,href:i||void 0,x:"0",y:"0",width:"1",height:"1",preserveAspectRatio:"none",result:"ring"}),(0,e.jsxs)("feMerge",{result:"map",children:[(0,e.jsx)("feMergeNode",{in:"still"}),(0,e.jsx)("feMergeNode",{in:"ring"})]}),(0,e.jsx)("feDisplacementMap",{ref:B,in:"SourceGraphic",in2:"map",scale:"0",xChannelSelector:"R",yChannelSelector:"G"})]})})}),(0,e.jsxs)("div",{className:"pay-card",ref:d,children:[t!=="receipt"&&(0,e.jsxs)("section",{className:"pay-screen pay-summary","aria-labelledby":"pay-summary-title","aria-hidden":t==="wave"||void 0,children:[(0,e.jsx)("h1",{className:"pay-title",id:"pay-summary-title",children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsx)(q,{}),(0,e.jsx)("button",{type:"button",className:"pay-button","data-testid":"go",ref:y,onClick:Y,children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}),t!=="summary"&&(0,e.jsxs)("section",{className:"pay-screen pay-receipt","aria-labelledby":"pay-receipt-title",ref:x,children:[(0,e.jsxs)("svg",{className:"pay-check",viewBox:"0 0 52 52","aria-hidden":"true",children:[(0,e.jsx)("circle",{cx:"26",cy:"26",r:"26",fill:"#f3fafa"}),(0,e.jsx)("path",{d:"M16 27l7 7 14-15",fill:"none",stroke:"#0a4b57",strokeWidth:"4",strokeLinecap:"round",strokeLinejoin:"round"})]}),(0,e.jsx)("h1",{className:"pay-title",id:"pay-receipt-title",tabIndex:-1,ref:u,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsxs)("dl",{className:"pay-order",children:[(0,e.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("dd",{children:l})]}),(0,e.jsx)(q,{})]}),t==="wave"&&(0,e.jsx)("div",{className:"pay-sheen",ref:o,"aria-hidden":"true"})]})]})}(0,J.createRoot)(document.getElementById("root")).render(H.default.createElement(C));
