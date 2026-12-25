import{b as B}from"./c-57MNAJFG.js";import{a as R,b as L}from"./c-K5K75P3W.js";import{b as A}from"./c-427Z5ASM.js";var P=A(R(),1),O=A(B(),1);var c=A(R(),1),a=A(L(),1),T="./photo.jpg",G=4e3,W=1e3,S=640,u=16,w=S/u,I=[[232,236,236],[207,216,217],[170,185,189],[128,148,155]],N=e=>Math.min(1,Math.max(0,e));function j(e){let t=N(e)*(I.length-1),o=Math.min(I.length-2,Math.floor(t)),n=t-o,[r,l,s]=I[o].map((i,d)=>Math.round(i+(I[o+1][d]-i)*n));return`rgb(${r},${l},${s})`}function q(){return Array.from({length:u*u},(e,t)=>({x:t%u,y:Math.floor(t/u),phase:Math.random()*Math.PI*2,speed:.7+Math.random()*.8,delay:Math.random()}))}function F(e){let t=document.createElement("canvas");return t.width=e,t.height=e,t}function H(e,t){let o=F(t),n=Math.min(e.naturalWidth,e.naturalHeight),r=o.getContext("2d");return r.imageSmoothingQuality="high",r.drawImage(e,(e.naturalWidth-n)/2,(e.naturalHeight-n)/2,n,n,0,0,t,t),o}function D(e){let t=[H(e,S)],o=H(e,512);for(;o.width>u;){let n=F(o.width/2);n.getContext("2d").drawImage(o,0,0,n.width,n.height),o=n,o.width<=64&&t.unshift(o)}return t}function J(e,t,o,n,r,l){let s=l?0:o,i=l&&n?n.slice(-1):n;e.imageSmoothingEnabled=!1;for(let d of t){let{x:p,y:x}=d,E=p*w,v=x*w,f=0;i&&r>0&&(f=(l?r:N((r-d.delay*.45)/.55))*i.length);let h=Math.floor(f),y=f-h,g=(m,b)=>{if(e.globalAlpha=b,m===0){let _=Math.sin(p*.38+s*.55)+Math.cos(x*.34-s*.45+p*.12),$=Math.sin(s*d.speed+d.phase);e.fillStyle=j(.42+_*.16+$*.22),e.fillRect(E,v,w,w);return}let M=i[m-1],k=M.width/u;e.drawImage(M,p*k,x*k,k,k,E,v,w,w)};g(h,1),y>0&&g(h+1,y)}e.globalAlpha=1}var Q=`
  body { margin: 0; }
  .page {
    min-height: 100vh;
    min-height: 100dvh;
    box-sizing: border-box;
    display: grid;
    place-items: center;
    padding: 16px 0;
    background: #dfe5e4;
    color: #1d2b30;
    font-family: system-ui, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }
  .card {
    padding: 12px;
    border-radius: 20px;
    background: #fbfcfc;
    box-shadow: 0 1px 2px rgb(29 43 48 / .08), 0 16px 40px -16px rgb(29 43 48 / .28);
  }
  .frame {
    position: relative;
    width: 320px;
    height: 320px;
    max-width: calc(100vw - 24px);
    overflow: hidden;
    border-radius: 10px;
    background: #e8ecec;
  }
  .frame img, .frame canvas {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
  }
  .frame img { object-fit: cover; }
  .frame canvas { opacity: 0; }
  .frame canvas.on { opacity: 1; transition: opacity .35s ease-out; }
  .note {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 24px;
    text-align: center;
    font-size: 14px;
    line-height: 1.6;
    color: #526469;
  }
  .go {
    display: block;
    width: 100%;
    height: 48px;
    margin-top: 12px;
    border: 0;
    border-radius: 10px;
    background: #1f4652;
    color: #fff;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color .2s, color .2s, transform .12s;
  }
  .go:hover { background: #2a5866; }
  .go:active { transform: scale(.985); }
  .go:focus-visible { outline: 2px solid #1f4652; outline-offset: 3px; }
  .go[aria-disabled="true"] {
    background: #e2e8e8;
    color: #526469;
    cursor: default;
    transform: none;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    .go, .frame canvas.on { transition: none; }
    .go:active { transform: none; }
  }
`,U={idle:"\u7522\u751F",generating:"\u7522\u751F\u4E2D\u2026",revealing:"\u7522\u751F\u4E2D\u2026",done:"\u91CD\u65B0\u7522\u751F",error:"\u91CD\u65B0\u7522\u751F"},V={idle:"",generating:"\u5716\u7247\u7522\u751F\u4E2D",revealing:"\u5716\u7247\u7522\u751F\u4E2D",done:"\u5716\u7247\u5DF2\u5B8C\u6210",error:""};function C(){let[e,t]=(0,c.useState)("idle"),[o,n]=(0,c.useState)(!1),r=(0,c.useRef)(null),l=(0,c.useRef)(0),s=(0,c.useRef)(!1),i=e==="generating"||e==="revealing";(0,c.useEffect)(()=>()=>{cancelAnimationFrame(l.current),s.current=!1},[]);function d(){if(s.current)return;s.current=!0,t("generating");let p=r.current.getContext("2d"),x=window.matchMedia("(prefers-reduced-motion: reduce)").matches,E=q(),v=performance.now(),f=null,h=null,y=!1,g=new Image;g.onload=()=>{h=D(g)},g.onerror=()=>{y=!0},g.src=T;let m=()=>{let b=performance.now();if(y){s.current=!1,n(!1),t("error");return}f===null&&h&&b-v>=G&&(f=b,n(!0),t("revealing"));let M=f===null?0:N((b-f)/W);if(J(p,E,(b-v)/1e3,h,M,x),M>=1){s.current=!1,t("done");return}l.current=requestAnimationFrame(m)};m()}return(0,a.jsxs)("main",{className:"page",children:[(0,a.jsx)("style",{children:Q}),(0,a.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,a.jsxs)("div",{className:"frame","aria-busy":i,children:[o&&(0,a.jsx)("img",{src:T,alt:"AI \u7522\u751F\u7684\u5716\u7247"}),e==="idle"&&(0,a.jsx)("p",{className:"note",children:"\u5716\u7247\u6703\u986F\u793A\u5728\u9019\u88E1"}),e==="error"&&(0,a.jsx)("p",{className:"note",role:"alert",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u91CD\u65B0\u7522\u751F\u3002"}),(0,a.jsx)("canvas",{ref:r,width:S,height:S,className:i?"on":"","aria-hidden":"true"})]}),(0,a.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":i,onClick:d,children:U[e]}),(0,a.jsx)("span",{className:"sr",role:"status",children:V[e]})]})]})}(0,O.createRoot)(document.getElementById("root")).render(P.default.createElement(C));
