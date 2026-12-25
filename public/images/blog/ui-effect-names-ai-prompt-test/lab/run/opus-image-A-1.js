import{b as L}from"./c-57MNAJFG.js";import{a as I,b as R}from"./c-K5K75P3W.js";import{b}from"./c-427Z5ASM.js";var C=b(I(),1),F=b(L(),1);var p=b(I(),1),s=b(R(),1),S="./photo.jpg",N=4e3,E=1100,z=500,n=320,y=10,D=7.4,g=e=>Math.min(1,Math.max(0,e)),T=e=>e*e*(3-2*e),P=[];for(let e=y/2;e<n;e+=y)for(let a=y/2;a<n;a+=y)P.push({x:a,y:e,u:a/n,v:e/n,dist:Math.hypot(a-n/2,e-n/2)/(n*.707)});function O(e,a,i){let o=Math.sin(e*4.2+i*1.1+Math.sin(a*3.6-i*.7)*1.6),l=Math.sin(a*4.8-i*.9+Math.sin(e*3.1+i*.5)*1.8);return(o+l+2)/4}function U(e,a){let{naturalWidth:i,naturalHeight:o}=a,l=Math.min(i,o);e.drawImage(a,(i-l)/2,(o-l)/2,l,l,0,0,n,n)}function v(e,{time:a,onset:i,reveal:o,img:l}){let t=e.getContext("2d");if(!t)return;let d=Math.min(window.devicePixelRatio||1,2),c=Math.round(n*d);e.width!==c&&(e.width=c,e.height=c),t.setTransform(c/n,0,0,c/n,0,0),t.clearRect(0,0,n,n),t.beginPath();for(let r of P){let m=O(r.u,r.v,a),f=.9+T(g(i*1.8-r.dist*.8))*m*m*4.4,h=T(g(o*1.6-(1-m)*.6)),x=f+(D-f)*h;t.moveTo(r.x+x,r.y),t.arc(r.x,r.y,x,0,Math.PI*2)}t.fillStyle="#b5dfca",t.fill(),l&&o>0&&(t.save(),t.clip(),t.globalAlpha=g(o*2.5),U(t,l),t.restore())}function q(e){return new Promise((a,i)=>{let o=new Image;o.onload=()=>a(o),o.onerror=()=>i(new Error("image failed to load")),o.src=e})}var B={idle:"\u7522\u751F",generating:"\u7522\u751F\u4E2D",done:"\u91CD\u65B0\u7522\u751F",error:"\u518D\u8A66\u4E00\u6B21"},H={idle:"",generating:"\u6B63\u5728\u7522\u751F\u5716\u7247",done:"\u5716\u7247\u5DF2\u7522\u751F",error:""};function A(){let[e,a]=(0,p.useState)("idle"),i=(0,p.useRef)(null),o=(0,p.useRef)(null),l=(0,p.useRef)(0);(0,p.useEffect)(()=>{if(e!=="generating")return;let d=!1,c,r=new Promise(u=>{c=setTimeout(u,N)}),m=q(S).catch(()=>null);return Promise.all([m,r]).then(([u])=>{d||(o.current=u,a(u?"done":"error"))}),()=>{d=!0,clearTimeout(c)}},[e]),(0,p.useEffect)(()=>{let d=i.current,c=window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(e==="idle"||e==="error"){v(d,{time:0,onset:0,reveal:0,img:null});return}if(c){v(d,{time:1,onset:1,reveal:0,img:null});return}let r=o.current,m=l.current,u=performance.now(),f,h=x=>{let w=Math.max(0,x-u),k=m+w/1e3;if(l.current=k,e==="generating")v(d,{time:k,onset:g(w/1100),reveal:r?1-g(w/z):0,img:r}),f=requestAnimationFrame(h);else{let M=g(w/E);v(d,{time:k,onset:1,reveal:M,img:r}),M<1&&(f=requestAnimationFrame(h))}};return f=requestAnimationFrame(h),()=>cancelAnimationFrame(f)},[e]);let t=e==="generating";return(0,s.jsxs)("main",{className:"stage",children:[(0,s.jsx)("style",{children:V}),(0,s.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,s.jsxs)("div",{className:"well","aria-busy":t,children:[(0,s.jsx)("canvas",{ref:i,"aria-hidden":"true"}),e==="done"&&(0,s.jsx)("img",{src:S,alt:"AI \u7522\u751F\u7684\u5716\u7247",width:n,height:n}),e==="error"&&(0,s.jsx)("p",{className:"error",role:"alert",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002"})]}),(0,s.jsxs)("button",{type:"button",className:"go","data-testid":"go","data-busy":t,"aria-disabled":t,onClick:()=>{t||a("generating")},children:[t&&(0,s.jsx)("span",{className:"fill","aria-hidden":"true"}),(0,s.jsx)("span",{className:"label",children:B[e]},e)]}),(0,s.jsx)("p",{className:"sr",role:"status",children:H[e]})]})]})}var V=`
  html, body { margin: 0; background: #d5dad8; }

  .stage {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    padding: 24px 0;
    background: radial-gradient(120% 90% at 50% 0%, #e9eceb 0%, #d5dad8 60%, #c8cfcc 100%);
    font-family: system-ui, -apple-system, "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .card {
    position: relative;
    display: grid;
    gap: 12px;
    padding: 12px;
    border-radius: 28px;
    background: #f8faf9;
    box-shadow:
      0 0 0 1px rgba(16, 32, 27, 0.05),
      0 2px 4px rgba(16, 32, 27, 0.05),
      0 12px 24px -8px rgba(16, 32, 27, 0.12),
      0 40px 64px -24px rgba(16, 32, 27, 0.28);
  }

  .well {
    position: relative;
    width: 320px;
    height: 320px;
    overflow: hidden;
    border-radius: 16px;
    background: #10201b;
  }

  .well::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: inset 0 0 0 1px rgba(16, 32, 27, 0.14);
    pointer-events: none;
  }

  .well canvas, .well img {
    position: absolute;
    inset: 0;
    display: block;
    width: 320px;
    height: 320px;
  }

  .well img {
    object-fit: cover;
    animation: appear 250ms ease-out ${E-50}ms both;
  }

  .error {
    position: absolute;
    left: 12px;
    right: 12px;
    bottom: 12px;
    margin: 0;
    padding: 12px 16px;
    border-radius: 8px;
    background: #f8faf9;
    color: #8c2a1c;
    font-size: 14px;
    line-height: 1.5;
    animation: appear 200ms ease-out both;
  }

  .go {
    position: relative;
    overflow: hidden;
    width: 320px;
    height: 52px;
    padding: 0;
    border: 0;
    border-radius: 16px;
    background: #10201b;
    color: #f8faf9;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.04em;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 180ms ease, transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  @media (hover: hover) {
    .go[data-busy="false"]:hover { background: #1d3a30; }
  }

  .go[data-busy="false"]:active { transform: scale(0.98); }
  .go[data-busy="true"] { cursor: default; }
  .go:focus-visible { outline: 2px solid #28745a; outline-offset: 3px; }

  .fill {
    position: absolute;
    inset: 0;
    background: #28594a;
    transform-origin: left;
    animation: fill ${N}ms linear both;
  }

  .label {
    position: relative;
    display: inline-block;
    animation: label 260ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
  }

  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes appear { from { opacity: 0; } }
  @keyframes fill { from { transform: scaleX(0); } }
  @keyframes label { from { opacity: 0; transform: translateY(6px); } }

  @media (max-width: 343px) {
    .card { padding: 12px 0; border-radius: 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    .well img { animation-delay: 0ms; }
    .label { animation: none; }
    .go { transition: none; }
  }
`;(0,F.createRoot)(document.getElementById("root")).render(C.default.createElement(A));
