import{b as S}from"./c-57MNAJFG.js";import{a as N,b as T}from"./c-K5K75P3W.js";import{b as h}from"./c-427Z5ASM.js";var R=h(N(),1),O=h(S(),1);var d=h(N(),1),i=h(T(),1),C=4e3,P="./photo.jpg",c=320,f=16,y=c/f,E=f*.76,I={idle:"\u7522\u751F",generating:"\u7522\u751F\u4E2D",done:"\u91CD\u65B0\u7522\u751F",error:"\u518D\u8A66\u4E00\u6B21"},z=Array.from({length:y*y},(e,a)=>{let n=a%y*f+f/2,s=Math.floor(a/y)*f+f/2,o=n/c-.5,r=s/c-.5;return{x:n,y:s,u:o,v:r,dist:Math.hypot(o,r)/Math.SQRT1_2}}),w=e=>Math.min(1,Math.max(0,e)),F=e=>e*e*(3-2*e),v=(e,a,n)=>e+(a-e)*n;function L(e,a,n){let s=Math.sin(e*7+n*1.5+Math.sin(a*5-n*.9)*1.4),o=Math.sin(a*8-n*1.2+Math.cos(e*6+n*.7)*1.6);return w(.5+(s+o)*.27)}function x(e,{time:a,energy:n,reveal:s}){if(e.globalCompositeOperation="source-over",e.globalAlpha=1,e.clearRect(0,0,c,c),!(s>=1)){e.fillStyle="#12171a",e.fillRect(0,0,c,c);for(let o of z){let r=Math.pow(L(o.u,o.v,a),2.2)*n,t=F(w(s*1.7-o.dist*.7)),p=v(1.1+r*5.6,E,t);e.beginPath(),e.arc(o.x,o.y,p,0,Math.PI*2),t>0&&(e.globalCompositeOperation="destination-out",e.globalAlpha=1,e.fill(),e.globalCompositeOperation="source-over");let m=1-w(t*2.2);if(m>0){let l=Math.round(v(74,255,r)),g=Math.round(v(88,196,r)),u=Math.round(v(96,148,r));e.globalAlpha=m,e.fillStyle=`rgb(${l} ${g} ${u})`,e.fill()}}}}function $({phase:e}){let a=(0,d.useRef)(null),n=(0,d.useRef)({time:0,energy:0,reveal:0});return(0,d.useEffect)(()=>{let s=a.current,o=s.getContext("2d"),r=Math.max(2,Math.ceil(window.devicePixelRatio||1));s.width=c*r,s.height=c*r,o.setTransform(r,0,0,r,0,0);let t=n.current,p=e==="generating"?1:0,m=e==="done"?1:0;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){t.energy=p,t.reveal=m,x(o,t);return}let l,g=performance.now(),u=k=>{let b=Math.min(48,Math.max(0,k-g));if(g=k,t.time+=b/1e3,e!=="done"){let A=b/700;t.energy=p>t.energy?Math.min(p,t.energy+A):Math.max(p,t.energy-A)}t.reveal=m>t.reveal?Math.min(1,t.reveal+b/1200):Math.max(0,t.reveal-b/600),x(o,t),(e==="done"?t.reveal===1:e!=="generating"&&t.energy===0&&t.reveal===0)?e==="done"&&(t.energy=0):l=requestAnimationFrame(u)};return x(o,t),l=requestAnimationFrame(u),()=>cancelAnimationFrame(l)},[e]),(0,i.jsx)("canvas",{ref:a,className:"field","aria-hidden":"true"})}function M(){let[e,a]=(0,d.useState)("idle"),[n,s]=(0,d.useState)(!1),o=e==="generating";return(0,d.useEffect)(()=>{if(e!=="generating")return;let r=!1,t,p=new Promise(l=>{t=setTimeout(l,C)}),m=new Promise(l=>{let g=new Image;g.onload=()=>l(!0),g.onerror=()=>l(!1),g.src=P});return Promise.all([p,m]).then(([,l])=>{r||(s(l),a(l?"done":"error"))}),()=>{r=!0,clearTimeout(t)}},[e]),(0,i.jsxs)("main",{className:"page",children:[(0,i.jsx)("style",{children:D}),(0,i.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,i.jsxs)("div",{className:"well","aria-busy":o,children:[n&&(0,i.jsx)("img",{className:"photo",src:P,alt:e==="done"?"AI \u7522\u751F\u7684\u5716\u7247":"",draggable:"false"}),(0,i.jsx)($,{phase:e}),e==="error"&&(0,i.jsx)("p",{className:"error",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002"})]}),(0,i.jsxs)("button",{type:"button",className:"go","data-testid":"go","data-busy":o,"aria-disabled":o,onClick:()=>{o||a("generating")},children:[o&&(0,i.jsx)("span",{className:"fill","aria-hidden":"true"}),(0,i.jsx)("span",{className:"label",children:I[e]},e)]}),(0,i.jsxs)("p",{className:"sr",role:"status",children:[e==="generating"&&"\u5716\u7247\u7522\u751F\u4E2D",e==="done"&&"\u5716\u7247\u5DF2\u7522\u751F",e==="error"&&"\u5716\u7247\u8F09\u5165\u5931\u6557"]})]})]})}var D=`
  body { margin: 0; }

  .page {
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 0;
    background: #dce1e3;
    color: #12171a;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .card {
    position: relative;
    box-sizing: border-box;
    width: 352px;
    max-width: 100vw;
    padding: 16px;
    border-radius: 30px;
    background: #f8fafa;
    box-shadow:
      0 0 0 1px rgb(18 32 38 / 0.05),
      0 2px 4px rgb(18 32 38 / 0.05),
      0 14px 28px -8px rgb(18 32 38 / 0.12),
      0 44px 72px -24px rgb(18 32 38 / 0.24);
  }

  .well {
    position: relative;
    width: 100%;
    aspect-ratio: 1;
    overflow: hidden;
    border-radius: 14px;
    background: #12171a;
    isolation: isolate;
  }

  .well::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.1);
    pointer-events: none;
  }

  .photo, .field {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
  }

  .photo { object-fit: cover; }
  .field { pointer-events: none; }

  .error {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 24px;
    background: rgb(18 23 26 / 0.82);
    color: #f1f4f4;
    font-size: 15px;
    line-height: 1.6;
    text-align: center;
  }

  .go {
    position: relative;
    display: grid;
    place-items: center;
    width: 100%;
    height: 52px;
    margin: 16px 0 0;
    padding: 0;
    overflow: hidden;
    border: 0;
    border-radius: 14px;
    background: #12171a;
    color: #fff;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.06em;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 200ms ease, transform 160ms cubic-bezier(0.2, 0, 0, 1);
  }

  .go[data-busy="true"] {
    background: #46535a;
    cursor: default;
  }

  .go[data-busy="false"]:active { transform: scale(0.98); }

  .go:focus-visible {
    outline: 2px solid #12171a;
    outline-offset: 3px;
  }

  @media (hover: hover) {
    .go[data-busy="false"]:hover { background: #2a343a; }
  }

  .fill {
    position: absolute;
    inset: 0;
    background: #12171a;
    transform-origin: left;
    animation: fill ${C}ms linear both;
  }

  .label {
    position: relative;
    animation: label 260ms cubic-bezier(0.2, 0, 0, 1) both;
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

  @keyframes fill {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }

  @keyframes label {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    .label { animation: none; }
    .go { transition: none; }
    .go[data-busy="false"]:active { transform: none; }
  }
`;(0,O.createRoot)(document.getElementById("root")).render(R.default.createElement(M));
