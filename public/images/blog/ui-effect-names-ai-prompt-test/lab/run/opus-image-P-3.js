import{b as G}from"./c-57MNAJFG.js";import{a as L,b as P}from"./c-K5K75P3W.js";import{b as y}from"./c-427Z5ASM.js";var B=y(L(),1),O=y(G(),1);var m=y(L(),1),c=y(P(),1),F="./photo.jpg",V=4e3,W=600,i=640,g=10,b=[{cells:10,ms:550},{cells:20,ms:550},{cells:40,ms:500},{cells:80,ms:450},{cells:160,ms:350},{cells:640,ms:300}],k=[[24,62,66],[47,112,108],[139,171,142],[236,214,170],[231,143,103],[178,78,72]],j=[222,228,224],z=t=>Math.min(1,Math.max(0,t)),D=t=>{let e=z(t);return e*e*(3-2*e)},H=(t,e,n)=>t.map((a,r)=>a+(e[r]-a)*n),J=Array.from({length:g*g},(t,e)=>{let n=Math.sin(e*127.1+11.7)*43758.5453;return n-Math.floor(n)});function E(t,e,n){let a=i/g;for(let r=0;r<g;r++)for(let l=0;l<g;l++){let s=J[r*g+l],x=Math.sin(l*.55+e*1.7)+Math.sin(r*.6-e*1.3)+Math.sin((l+r)*.4+e*.9),o=Math.sin(e*(1.5+s*2.5)+s*6.283),v=z(.5+x*.14+o*.14)*(k.length-1),w=Math.min(k.length-2,Math.floor(v)),A=H(k[w],k[w+1],v-w),[p,d,M]=H(A,j,n);t.fillStyle=`rgb(${Math.round(p)} ${Math.round(d)} ${Math.round(M)})`,t.fillRect(l*a,r*a,a,a)}}function U(t){let e=document.createElement("canvas");e.width=t,e.height=t;let n=e.getContext("2d");return n.imageSmoothingEnabled=!0,n.imageSmoothingQuality="high",[e,n]}function Q(t){let e={},[n,a]=U(i),r=Math.min(t.naturalWidth,t.naturalHeight);a.drawImage(t,(t.naturalWidth-r)/2,(t.naturalHeight-r)/2,r,r,0,0,i,i),e[i]=n;let l=n;for(let s=i/2;s>=g;s/=2){let[x,o]=U(s);o.drawImage(l,0,0,s,s),e[s]=x,l=x}return e}function T(t,e,n=1){t.globalAlpha=n,t.imageSmoothingEnabled=!1,t.drawImage(e,0,0,i,i),t.globalAlpha=1}var Z={idle:"\u7522\u751F",generating:"\u7522\u751F\u4E2D\u2026",revealing:"\u986F\u5F71\u4E2D\u2026",done:"\u91CD\u65B0\u7522\u751F",error:"\u518D\u8A66\u4E00\u6B21"},K={idle:"",generating:"\u6B63\u5728\u7522\u751F\u5716\u7247",revealing:"",done:"\u5716\u7247\u5DF2\u5B8C\u6210",error:""};function I(){let t=(0,m.useRef)(null),e=(0,m.useRef)(null),[n,a]=(0,m.useState)("idle"),[r,l]=(0,m.useState)(0),s=n==="generating"||n==="revealing";return(0,m.useEffect)(()=>{let o=t.current.getContext("2d");if(r===0){E(o,0,.88);return}let C=window.matchMedia("(prefers-reduced-motion: reduce)").matches?.2:1,v=e.current?.[i],w=performance.now(),A=0,p=null,d=null,M=!1,h=new Image;h.onload=()=>{d=Q(h)},h.onerror=()=>{M=!0},h.src=F;let _=()=>{let N=performance.now(),R=N-w,S=R/1e3*C;if(p===null&&R>=V){if(M){e.current=null,E(o,S,.88),a("error");return}d&&(p=N,a("revealing"))}if(p===null){let f=D(R/W);v?(T(o,v),o.globalAlpha=f,E(o,S,0),o.globalAlpha=1):E(o,S,.88*(1-f))}else{let f=N-p,u=0;for(;u<b.length&&f>=b[u].ms;)f-=b[u].ms,u++;if(u===b.length){T(o,d[i]),e.current=d,a("done");return}u===0?E(o,S,0):T(o,d[b[u-1].cells]);let{cells:$,ms:q}=b[u];T(o,d[$],D(f/q))}A=requestAnimationFrame(_)};return A=requestAnimationFrame(_),()=>{cancelAnimationFrame(A),h.onload=null,h.onerror=null}},[r]),(0,c.jsxs)("main",{className:"page",children:[(0,c.jsx)("style",{children:X}),(0,c.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,c.jsxs)("div",{className:"frame","aria-busy":s,children:[(0,c.jsx)("canvas",{ref:t,width:i,height:i,"aria-hidden":"true"}),n==="done"&&(0,c.jsx)("img",{src:F,alt:"AI \u7522\u751F\u7684\u5716\u7247"}),n==="error"&&(0,c.jsx)("p",{className:"error",role:"alert",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002"})]}),(0,c.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":s,onClick:()=>{s||(a("generating"),l(o=>o+1))},children:Z[n]}),(0,c.jsx)("span",{className:"sr-only",role:"status",children:K[n]})]})]})}var X=`
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    box-sizing: border-box;
    display: grid;
    place-items: center;
    padding: 24px 0;
    background: #e8edea;
    color: #17302f;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }

  .card {
    position: relative;
    width: 320px;
    padding: 16px;
    background: #fff;
    border-radius: 24px;
    box-shadow: 0 1px 2px rgb(23 48 47 / 0.08), 0 16px 40px -16px rgb(23 48 47 / 0.24);
  }

  .frame {
    position: relative;
    width: 320px;
    height: 320px;
    overflow: hidden;
    border-radius: 10px;
    background: #dee4e0;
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

  .error {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 24px;
    text-align: center;
    font-size: 15px;
    line-height: 1.6;
    color: #8f2f2a;
  }

  .go {
    display: block;
    width: 100%;
    min-height: 48px;
    margin-top: 16px;
    border: 0;
    border-radius: 10px;
    background: #183e42;
    color: #fff;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 160ms ease, color 160ms ease, transform 120ms ease;
  }

  .go:active { transform: scale(0.985); }

  .go:focus-visible {
    outline: 3px solid #e78f67;
    outline-offset: 3px;
  }

  .go[aria-disabled="true"] {
    background: #dee4e0;
    color: #3f5654;
    cursor: default;
    transform: none;
  }

  @media (hover: hover) {
    .go:not([aria-disabled="true"]):hover { background: #24565a; }
  }

  @media (max-width: 351px) {
    .card { padding: 0 0 16px; border-radius: 10px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .go { transition: none; }
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;(0,O.createRoot)(document.getElementById("root")).render(B.default.createElement(I));
