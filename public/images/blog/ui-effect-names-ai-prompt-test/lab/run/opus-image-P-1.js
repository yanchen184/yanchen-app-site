import{b as $}from"./c-57MNAJFG.js";import{a as O,b as q}from"./c-K5K75P3W.js";import{b as v}from"./c-427Z5ASM.js";var D=v(O(),1),Q=v($(),1);var p=v(O(),1),n=v(q(),1),E=320,h=20,j=4e3,G=2800,B="./photo.jpg",A=[[22,50,63],[38,104,112],[122,168,150],[236,214,170],[232,146,98]],J=`
  body { margin: 0; }
  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    padding: 24px 0;
    background: #dfe6e3;
    color: #16323f;
    font-family: system-ui, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }
  .card {
    padding: 16px;
    border-radius: 24px;
    background: #fbfcfb;
    box-shadow: 0 1px 2px rgba(22, 50, 63, .08), 0 18px 44px rgba(22, 50, 63, .13);
  }
  .frame {
    position: relative;
    width: ${E}px;
    height: ${E}px;
    overflow: hidden;
    border-radius: 12px;
    background: #ebf0ee;
  }
  .frame img, .frame canvas {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
  }
  .frame img { object-fit: cover; }
  .frame canvas {
    opacity: 0;
    transition: opacity .35s ease;
    pointer-events: none;
  }
  .frame canvas.on { opacity: 1; }
  .hint {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 32px;
    text-align: center;
    font-size: 15px;
    line-height: 1.7;
    color: #4b626b;
  }
  .hint.error { color: #9c3a1c; }
  .go {
    display: block;
    width: 100%;
    height: 48px;
    margin-top: 16px;
    border: 0;
    border-radius: 12px;
    background: #16323f;
    color: #fff;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color .2s, color .2s, transform .12s;
  }
  .go:hover { background: #22495a; }
  .go:active { transform: scale(.985); }
  .go:focus-visible { outline: 3px solid #d9793f; outline-offset: 3px; }
  .go[aria-disabled="true"] {
    background: #dde5e2;
    color: #4b626b;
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
  @media (max-width: 351px) {
    .card { padding: 0 0 16px; border-radius: 12px; }
    .go { width: calc(100% - 32px); margin-inline: 16px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .frame canvas, .go { transition: none; }
  }
`;function I(e){let a=document.createElement("canvas");return a.width=e,a.height=e,a}function U(){let e=I(h),a=e.getContext("2d"),i=a.createImageData(h,h),u=Array.from({length:h*h},()=>Math.random()*Math.PI*2);return{canvas:e,paint:s=>{for(let o=0;o<h;o++)for(let t=0;t<h;t++){let l=o*h+t,d=Math.sin(t*.25+s*.7)*1.5,f=.5+.22*Math.sin(t*.33+o*.12+s*1.3)+.22*Math.sin(o*.38-s*1.1+d)+.14*Math.sin(s*2.6+u[l]),b=Math.min(.9999,Math.max(0,f))*(A.length-1),c=Math.floor(b),w=b-c;for(let r=0;r<3;r++)i.data[l*4+r]=A[c][r]+(A[c+1][r]-A[c][r])*w;i.data[l*4+3]=255}a.putImageData(i,0,0)}}}function V(e,a){let i=I(a),u=i.getContext("2d"),g=Math.min(e.naturalWidth,e.naturalHeight);u.imageSmoothingQuality="high",u.drawImage(e,(e.naturalWidth-g)/2,(e.naturalHeight-g)/2,g,g,0,0,a,a);let s=[i],o=i;for(let t=E/2;t>=h;t/=2){let l=I(t),d=l.getContext("2d");d.imageSmoothingQuality="high",d.drawImage(o,0,0,t,t),s.unshift(l),o=l}return s}async function Z(){let e=new Image;return e.src=B,await e.decode(),e}var z={idle:"",generating:"\u5716\u7247\u7522\u751F\u4E2D",revealing:"\u5716\u7247\u5373\u5C07\u5B8C\u6210",done:"\u5716\u7247\u5DF2\u5B8C\u6210",error:""};function T(){let[e,a]=(0,p.useState)("idle"),[i,u]=(0,p.useState)(0),[g,s]=(0,p.useState)(!1),o=(0,p.useRef)(null),t=e==="generating"||e==="revealing",l=()=>{t||(a("generating"),u(f=>f+1))};(0,p.useEffect)(()=>{if(i===0)return;let f=o.current,b=f.getContext("2d"),c=Math.round(E*Math.min(window.devicePixelRatio||1,3));f.width=c,f.height=c;let w=window.matchMedia("(prefers-reduced-motion: reduce)").matches,r=U(),W=performance.now(),x=null,R=0,P=!1,y=0,F=0,N=(m,M)=>{b.globalAlpha=M,b.imageSmoothingEnabled=!1,b.drawImage(m,0,0,c,c)},H=m=>{if(r.paint(w?0:Math.max(0,m-W)/1e3),!x)N(r.canvas,1);else{let M=Math.min(1,Math.max(0,m-R)/G),k=w?[r.canvas,x[x.length-1]]:[r.canvas,...x],L=M*(k.length-1),S=Math.min(Math.floor(L),k.length-2),C=L-S;if(N(k[S],1),N(k[S+1],C*C*(3-2*C)),M===1){a("done");return}}y=requestAnimationFrame(H)};y=requestAnimationFrame(H);let _=new Promise(m=>{F=setTimeout(m,j)});return Promise.all([Z(),_]).then(([m])=>{P||(x=V(m,c),R=performance.now(),s(!0),a("revealing"))}).catch(()=>{P||(cancelAnimationFrame(y),s(!1),a("error"))}),()=>{P=!0,cancelAnimationFrame(y),clearTimeout(F)}},[i]);let d="\u7522\u751F";return t?d="\u7522\u751F\u4E2D\u2026":e==="done"?d="\u91CD\u65B0\u7522\u751F":e==="error"&&(d="\u518D\u8A66\u4E00\u6B21"),(0,n.jsxs)("main",{className:"page",children:[(0,n.jsx)("style",{children:J}),(0,n.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,n.jsxs)("div",{className:"frame","aria-busy":t,children:[e==="idle"&&(0,n.jsx)("p",{className:"hint",children:"\u6309\u4E0B\u300C\u7522\u751F\u300D\uFF0C\u5716\u7247\u6703\u51FA\u73FE\u5728\u9019\u88E1"}),e==="error"&&(0,n.jsx)("p",{className:"hint error",role:"alert",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21"}),g&&(0,n.jsx)("img",{src:B,alt:"\u7522\u751F\u7684\u5716\u7247","aria-hidden":t||void 0}),(0,n.jsx)("canvas",{ref:o,className:t?"on":"","aria-hidden":"true"})]}),(0,n.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":t,onClick:l,children:d}),(0,n.jsx)("span",{className:"sr",role:"status",children:z[e]})]})]})}(0,Q.createRoot)(document.getElementById("root")).render(D.default.createElement(T));
