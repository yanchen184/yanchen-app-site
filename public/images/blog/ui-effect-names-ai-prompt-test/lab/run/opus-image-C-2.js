import{b as V}from"./c-57MNAJFG.js";import{a as B,b as Q}from"./c-K5K75P3W.js";import{b as E}from"./c-427Z5ASM.js";var z=E(B(),1),J=E(V(),1);var x=E(B(),1),r=E(Q(),1),W="./photo.jpg",X=4e3,K=1e3,Y=320,i=16,Z=.4,R=[[44,66,71],[84,119,119],[152,175,163],[221,207,180],[224,156,120]],w=Array.from({length:i*i},()=>({phase:Math.random()*Math.PI*2,speed:.5+Math.random()*.8,delay:Math.random()})),k=t=>Math.min(1,Math.max(0,t));function L(t){let n=document.createElement("canvas");return n.width=t,n.height=t,n}function $(t,n,s){for(let e=0;e<w.length;e++){let a=e%i,o=Math.floor(e/i),{phase:c,speed:l}=w[e],y=Math.sin(a*.32+s*.5+1.4*Math.sin(o*.28-s*.35)),g=Math.sin(s*l+c),f=k(.5+y*.3+g*.17)*(R.length-1),p=Math.min(R.length-2,Math.floor(f)),h=f-p;for(let d=0;d<3;d++)n.data[e*4+d]=R[p][d]*(1-h)+R[p+1][d]*h;n.data[e*4+3]=255}t.putImageData(n,0,0)}function ee(t,n){let s=L(n),e=s.getContext("2d"),a=Math.min(t.naturalWidth,t.naturalHeight);e.imageSmoothingQuality="high",e.drawImage(t,(t.naturalWidth-a)/2,(t.naturalHeight-a)/2,a,a,0,0,n,n);let o=[s];for(let c of[64,32,16]){let l=L(c),y=l.getContext("2d");y.imageSmoothingQuality="high",y.drawImage(o[0],0,0,c,c),o.unshift(l)}return o}function G(t,n,s,e,a){let o=s%i,c=Math.floor(s/i),l=n.width/i;t.globalAlpha=a,t.drawImage(n,o*l,c*l,l,l,o*e,c*e,e,e)}function P(){let t=(0,x.useRef)(null),[n,s]=(0,x.useState)(0),[e,a]=(0,x.useState)("idle"),o=e==="generating"||e==="revealing";function c(){o||(a("generating"),s(g=>g+1))}return(0,x.useEffect)(()=>{if(n===0)return;let g=t.current,u=g.getContext("2d"),f=window.matchMedia("(prefers-reduced-motion: reduce)").matches,p=Math.ceil(Y/i*(window.devicePixelRatio||1)),h=p*i;g.width!==h&&(g.width=h,g.height=h),u.imageSmoothingEnabled=!1;let d=L(i),F=d.getContext("2d"),O=F.createImageData(i,i),D=performance.now(),b=null,H=null,I=0,S=!1;function _(){let v=performance.now();if($(F,O,(f?D:v)/1e3),b){H??=v;let C=k((v-H)/K),m=f?[d,b[b.length-1]]:[d,...b],M=f?0:Z;for(let A=0;A<w.length;A++){let q=k((C-w[A].delay*M)/(1-M))*(m.length-1),T=Math.min(m.length-2,Math.floor(q));G(u,m[T],A,p,1),G(u,m[T+1],A,p,q-T)}if(C===1){u.globalAlpha=1,u.drawImage(b[b.length-1],0,0),a("done");return}}else{let C=v-D;for(let m=0;m<w.length;m++){let M=f?1:k((C-w[m].delay*400)/300);M>0&&G(u,d,m,p,M)}}I=requestAnimationFrame(_)}I=requestAnimationFrame(_);let j,U=new Promise(v=>{j=setTimeout(v,X)}),N=new Image;return N.src=W,Promise.all([N.decode(),U]).then(()=>{S||(b=ee(N,h),a("revealing"))}).catch(()=>{S||(cancelAnimationFrame(I),u.clearRect(0,0,h,h),a("error"))}),()=>{S=!0,clearTimeout(j),cancelAnimationFrame(I)}},[n]),(0,r.jsxs)("main",{className:"page",children:[(0,r.jsx)("style",{children:te}),(0,r.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,r.jsxs)("div",{className:"frame","aria-busy":o,children:[(0,r.jsx)("canvas",{ref:t,"aria-hidden":"true"}),e==="done"&&(0,r.jsx)("img",{src:W,alt:"AI \u7522\u751F\u7684\u5716\u7247"}),e==="idle"&&(0,r.jsx)("p",{className:"hint",children:"\u5716\u7247\u6703\u986F\u793A\u5728\u9019\u88E1"}),e==="error"&&(0,r.jsx)("p",{className:"hint",role:"alert",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21"})]}),(0,r.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":o,onClick:c,children:o?"\u7522\u751F\u4E2D\u2026":e==="done"?"\u91CD\u65B0\u7522\u751F":e==="error"?"\u518D\u8A66\u4E00\u6B21":"\u7522\u751F"}),(0,r.jsx)("span",{className:"sr-only",role:"status",children:o?"\u6B63\u5728\u7522\u751F\u5716\u7247":e==="done"?"\u5716\u7247\u5DF2\u5B8C\u6210":""})]})]})}var te=`
  body { margin: 0; }

  .page {
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 0;
    background: #e6eae7;
    color: #20383b;
    color-scheme: light;
    font-family: system-ui, -apple-system, "PingFang TC",
      "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }

  .card {
    position: relative;
    display: grid;
    gap: 12px;
    padding: 12px;
    border-radius: 24px;
    background: #fff;
    box-shadow: 0 1px 2px rgb(32 56 59 / 0.08),
      0 16px 40px -12px rgb(32 56 59 / 0.18);
  }

  .frame {
    position: relative;
    width: 320px;
    height: 320px;
    overflow: hidden;
    border-radius: 12px;
    background: #f0f3f1;
  }

  .frame canvas,
  .frame img {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .hint {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    font-size: 14px;
    color: #58696a;
  }

  .go {
    height: 48px;
    border: 0;
    border-radius: 12px;
    background: #20474b;
    color: #fff;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    transition: background-color 160ms ease, color 160ms ease,
      transform 120ms ease-out;
  }

  .go:active { transform: scale(0.98); }

  .go:focus-visible {
    outline: 2px solid #20474b;
    outline-offset: 2px;
  }

  .go[aria-disabled="true"] {
    background: #e3e9e6;
    color: #4c5f60;
    cursor: default;
    transform: none;
  }

  @media (hover: hover) {
    .go:not([aria-disabled="true"]):hover { background: #2b5a5f; }
  }

  @media (max-width: 343px) {
    .card { padding: 0 0 12px; border-radius: 12px; }
    .go { margin: 0 12px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .go { transition: none; }
    .go:active { transform: none; }
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;(0,J.createRoot)(document.getElementById("root")).render(z.default.createElement(P));
