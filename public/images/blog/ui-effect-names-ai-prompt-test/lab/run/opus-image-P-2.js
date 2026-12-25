import{b as D}from"./c-57MNAJFG.js";import{a as R,b as _}from"./c-K5K75P3W.js";import{b as u}from"./c-427Z5ASM.js";var G=u(R(),1),$=u(D(),1);var g=u(R(),1),s=u(_(),1),z="./photo.jpg",U=4e3,V=480,W=400,i=640,A=10,F=[10,20,40,80,160],x=[[24,49,45],[48,104,92],[139,176,150],[242,229,201],[235,178,98],[207,94,58]],P=e=>Math.min(1,Math.max(0,e)),X=e=>e*e*(3-2*e);function j(e){let t=P(e)*(x.length-1),n=Math.min(x.length-2,Math.floor(t)),r=t-n,[a,o,l]=x[n].map((d,f)=>Math.round(d+(x[n+1][f]-d)*r));return`rgb(${a} ${o} ${l})`}function L(e,t,n){let r=i/A;e.globalAlpha=n;for(let a=0;a<A;a++)for(let o=0;o<A;o++){let l=Math.sin(o*.55+t*1.5)+Math.sin(a*.6-t*1.2)+Math.sin((o+a)*.4+t*.9),d=Math.sin(o*127.1+a*311.7)*43758.5453,f=d-Math.floor(d),c=Math.sin(t*(1.5+f*2.5)+f*6.283);e.fillStyle=j(.5+l*.15+c*.12),e.fillRect(o*r,a*r,r,r)}e.globalAlpha=1}function E(e,t,n){e.globalAlpha=n,e.imageSmoothingEnabled=!1,e.drawImage(t,0,0,i,i),e.globalAlpha=1}function H(e){let t=document.createElement("canvas");return t.width=e,t.height=e,t}function J(e){let t=Math.min(e.naturalWidth,e.naturalHeight),n=H(i),r=n.getContext("2d");r.imageSmoothingQuality="high",r.drawImage(e,(e.naturalWidth-t)/2,(e.naturalHeight-t)/2,t,t,0,0,i,i);let a={};for(let o=i/2;o>=F[0];o/=2){let l=H(o);l.getContext("2d").drawImage(n,0,0,o,o),a[o]=l,n=l}return F.map(o=>a[o])}var O={idle:"\u7522\u751F",generating:"\u7522\u751F\u4E2D\u2026",revealing:"\u7522\u751F\u4E2D\u2026",done:"\u91CD\u65B0\u7522\u751F",error:"\u518D\u8A66\u4E00\u6B21"},Q={idle:"",generating:"\u6B63\u5728\u7522\u751F\u5716\u7247",revealing:"",done:"\u5716\u7247\u5DF2\u5B8C\u6210",error:""};function S(){let e=(0,g.useRef)(null),[t,n]=(0,g.useState)("idle"),[r,a]=(0,g.useState)(0),[o,l]=(0,g.useState)(!1),d=t==="generating"||t==="revealing";function f(){d||(n("generating"),a(c=>c+1))}return(0,g.useEffect)(()=>{if(r===0)return;let c=e.current.getContext("2d"),q=window.matchMedia("(prefers-reduced-motion: reduce)").matches?.2:1,v=()=>c.clearRect(0,0,i,i),B=performance.now(),b=null,p=null,k=!1,y=0,m=new Image;m.onload=()=>{p=J(m)},m.onerror=()=>{k=!0},m.src=z;function N(M){let w=Math.max(0,M-B),T=w/1e3*q;if(b===null&&w>=U){if(k){v(),l(!1),n("error");return}p&&(b=M,l(!0),n("revealing"))}if(v(),b===null)L(c,T,P(w/W));else{let I=(M-b)/V,h=Math.floor(I),C=X(I-h);if(h>p.length){n("done");return}h===p.length?E(c,p[h-1],1-C):(h===0?L(c,T,1):E(c,p[h-1],1),E(c,p[h],C))}y=requestAnimationFrame(N)}return y=requestAnimationFrame(N),()=>{cancelAnimationFrame(y),m.onload=null,m.onerror=null,v()}},[r]),(0,s.jsxs)("main",{className:"page",children:[(0,s.jsx)("style",{children:Z}),(0,s.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,s.jsxs)("div",{className:"frame","aria-busy":d,children:[t==="idle"&&(0,s.jsx)("p",{className:"message",children:"\u6309\u4E0B\u300C\u7522\u751F\u300D\uFF0C\u5716\u7247\u6703\u51FA\u73FE\u5728\u9019\u88E1"}),t==="error"&&(0,s.jsx)("p",{className:"message",role:"alert",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21"}),o&&(0,s.jsx)("img",{className:"photo",src:z,alt:"AI \u7522\u751F\u7684\u5716\u7247"}),(0,s.jsx)("canvas",{ref:e,className:"mosaic",width:i,height:i,"aria-hidden":"true"})]}),(0,s.jsx)("button",{type:"button",className:"go","data-testid":"go",onClick:f,disabled:d,children:O[t]}),(0,s.jsx)("p",{className:"sr-only",role:"status",children:Q[t]})]})]})}var Z=`
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    padding: 24px 0;
    background: #dfe5df;
    color: #18312d;
    font-family: system-ui, -apple-system, "PingFang TC",
      "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }

  .card {
    position: relative;
    display: grid;
    gap: 16px;
    padding: 16px;
    border-radius: 20px;
    background: #fbfcfa;
    box-shadow: 0 1px 2px rgb(24 49 45 / 0.1),
      0 18px 40px -16px rgb(24 49 45 / 0.28);
  }

  .frame {
    position: relative;
    width: 320px;
    height: 320px;
    overflow: hidden;
    border-radius: 8px;
    display: grid;
    place-items: center;
    background-color: #edf1ec;
    background-image: conic-gradient(
      #e5ebe4 25%, transparent 0 50%, #e5ebe4 0 75%, transparent 0
    );
    background-size: 64px 64px;
  }

  .message {
    margin: 0;
    padding: 0 32px;
    font-size: 15px;
    line-height: 1.6;
    text-align: center;
    color: #48605a;
  }

  .photo, .mosaic {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }

  .photo { object-fit: cover; }
  .mosaic { pointer-events: none; }

  .go {
    height: 48px;
    border: 0;
    border-radius: 8px;
    background: #18312d;
    color: #fbfcfa;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 160ms, color 160ms;
  }

  .go:hover:not(:disabled) { background: #30685c; }
  .go:active:not(:disabled) { background: #10231f; }

  .go:focus-visible {
    outline: 3px solid #cf5e3a;
    outline-offset: 3px;
  }

  .go:disabled {
    background: #dfe5df;
    color: #48605a;
    cursor: progress;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;(0,$.createRoot)(document.getElementById("root")).render(G.default.createElement(S));
