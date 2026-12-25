import{b as E}from"./c-57MNAJFG.js";import{a as N,b as P}from"./c-K5K75P3W.js";import{b}from"./c-427Z5ASM.js";var $=b(N(),1),z=b(E(),1);var g=b(N(),1),l=b(P(),1),C="./photo.jpg",F=4e3,i=320,x=10,w=i/x,M="#eceff0",y="#14191b",k=e=>Math.min(1,Math.max(0,e)),O=e=>e*e*(3-2*e),R=Array.from({length:w*w},(e,s)=>{let r=s%w*x+x/2,c=Math.floor(s/w)*x+x/2,o=Math.hypot(r-i/2,c-i/2)/(i*.7072),t=Math.sin(s*127.1)*43758.5453;return{x:r,y:c,order:k(o*.8+(t-Math.floor(t))*.2)}});function H(e,s,r){let c=e/58+Math.sin(s/74+r*.7)*1.3,o=s/58+Math.cos(e/82-r*.6)*1.3;return k((Math.sin(c+r*1.1)+Math.cos(o-r*.9)+2)/4)}function S(e,{energy:s,reveal:r,time:c,reduced:o}){if(e.globalCompositeOperation="source-over",e.globalAlpha=1,e.clearRect(0,0,i,i),!(r>=1)){e.fillStyle=M,e.fillRect(0,0,i,i),e.fillStyle=y;for(let{x:t,y:d,order:n}of R){let p=O(k(s*1.7-n*.7)),a=H(t,d,o?0:c),m=a*a*p,u=o?.7+Math.sin(c*1.6)*.3:1;e.globalAlpha=.16+m*.76*u,e.beginPath(),e.arc(t,d,.9+m*3.5,0,Math.PI*2),e.fill()}if(r>0){e.globalAlpha=1,e.globalCompositeOperation="destination-out",e.beginPath();for(let{x:t,y:d,order:n}of R){let p=k(r*1.8-n*.8);if(p<=0)continue;let a=O(p)*7.6;e.moveTo(t+a,d),e.arc(t,d,a,0,Math.PI*2)}e.fill()}}}function L({phase:e}){let s=(0,g.useRef)(null),r=(0,g.useRef)({energy:0,reveal:0,time:0});return(0,g.useEffect)(()=>{let c=s.current,o=c.getContext("2d"),t=Math.min(window.devicePixelRatio||1,3);c.width=i*t,c.height=i*t,o.scale(t,t);let d=window.matchMedia("(prefers-reduced-motion: reduce)").matches,n=r.current,p=e==="done"?1:0,a=e==="generating"||e==="done"?1:0,m=(f,h,v)=>f<h?Math.min(h,f+v):Math.max(h,f-v),u,A=performance.now(),I=f=>{let h=Math.min(.05,Math.max(0,(f-A)/1e3));A=f,n.time+=h,n.energy=m(n.energy,a,h/.9),n.reveal=d?p:m(n.reveal,p,h/(p?1.3:.6)),S(o,{...n,reduced:d}),e!=="generating"&&n.reveal===p&&(e==="done"||n.energy===a)?e==="done"&&(n.energy=0):u=requestAnimationFrame(I)};return S(o,{...n,reduced:d}),u=requestAnimationFrame(I),()=>cancelAnimationFrame(u)},[e]),(0,l.jsx)("canvas",{ref:s,className:"field","aria-hidden":"true"})}var U={idle:"\u7522\u751F",generating:"\u7522\u751F\u4E2D",done:"\u91CD\u65B0\u7522\u751F",error:"\u518D\u8A66\u4E00\u6B21"},B={idle:"",generating:"\u6B63\u5728\u7522\u751F\u5716\u7247",done:"\u5716\u7247\u5DF2\u7522\u751F",error:""};function T(){let[e,s]=(0,g.useState)("idle"),[r,c]=(0,g.useState)(!1),o=e==="generating";return(0,g.useEffect)(()=>{if(e!=="generating")return;let t=!1,d,n=new Promise(a=>{d=setTimeout(a,F)}),p=new Promise(a=>{let m=new Image;m.onload=()=>a(!0),m.onerror=()=>a(!1),m.src=C});return Promise.all([p,n]).then(([a])=>{t||(a&&c(!0),s(a?"done":"error"))}),()=>{t=!0,clearTimeout(d)}},[e]),(0,l.jsxs)("main",{className:"page",children:[(0,l.jsx)("style",{children:D}),(0,l.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,l.jsxs)("div",{className:"well","aria-busy":o,children:[r&&(0,l.jsx)("img",{className:"photo",src:C,alt:"AI \u7522\u751F\u7684\u5716\u7247",width:i,height:i,"aria-hidden":e!=="done","data-shown":e==="done"}),(0,l.jsx)(L,{phase:e}),e==="error"&&(0,l.jsx)("p",{className:"error",role:"alert",children:"\u5716\u7247\u8F09\u5165\u5931\u6557"})]}),(0,l.jsx)("button",{type:"button",className:"go","data-testid":"go","data-busy":o,"aria-disabled":o,onClick:()=>{o||s("generating")},children:(0,l.jsx)("span",{className:"label",children:(0,l.jsx)("span",{className:o?"shimmer":void 0,children:U[e]})},e)}),(0,l.jsx)("span",{className:"sr",role:"status",children:B[e]})]})]})}var D=`
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    padding: 24px 0;
    background: #dde2e4;
    color: ${y};
    font-family: system-ui, -apple-system, "PingFang TC",
      "Microsoft JhengHei UI", "Noto Sans TC", sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .card {
    position: relative;
    display: grid;
    gap: 12px;
    padding: 12px;
    border-radius: 30px;
    background: #fff;
    box-shadow:
      0 0 0 1px rgb(20 40 48 / 0.04),
      0 2px 4px rgb(20 40 48 / 0.04),
      0 12px 24px -8px rgb(20 40 48 / 0.1),
      0 40px 64px -24px rgb(20 40 48 / 0.2);
  }

  .well {
    position: relative;
    width: ${i}px;
    height: ${i}px;
    overflow: hidden;
    border-radius: 18px;
    background: ${M};
    isolation: isolate;
  }

  .well::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: inset 0 0 0 1px rgb(20 40 48 / 0.07);
    pointer-events: none;
  }

  .photo, .field {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
  }

  .photo {
    object-fit: cover;
    transform: scale(1.06);
    transition: transform 600ms ease;
  }

  .photo[data-shown="true"] {
    transform: none;
    animation: settle 1800ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .field { pointer-events: none; }

  .error {
    position: absolute;
    top: 50%;
    left: 50%;
    margin: 0;
    padding: 10px 16px;
    border-radius: 12px;
    background: #fff;
    font-size: 14px;
    line-height: 1.4;
    white-space: nowrap;
    transform: translate(-50%, -50%);
    box-shadow: 0 6px 20px -6px rgb(20 40 48 / 0.2);
  }

  .go {
    width: ${i}px;
    height: 52px;
    padding: 0;
    border: 0;
    border-radius: 18px;
    background: ${y};
    color: #fff;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.06em;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color 300ms ease,
      color 300ms ease,
      transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  .go:active:not([data-busy="true"]) { transform: scale(0.98); }

  .go:focus-visible {
    outline: 2px solid ${y};
    outline-offset: 3px;
  }

  .go[data-busy="true"] {
    background: ${M};
    color: #4c585d;
    cursor: default;
  }

  @media (hover: hover) {
    .go:hover:not([data-busy="true"]) { background: #2c3539; }
  }

  .label {
    display: inline-block;
    animation: label-in 320ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  .shimmer {
    background: linear-gradient(
      100deg, #4c585d 35%, #a3afb4 50%, #4c585d 65%
    ) 100% 0 / 300% 100%;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: shimmer 1.8s linear infinite;
  }

  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes settle {
    from { transform: scale(1.06); }
  }

  @keyframes label-in {
    from { opacity: 0; transform: translateY(5px); }
  }

  @keyframes shimmer {
    to { background-position: 0 0; }
  }

  @media (max-width: 343px) {
    .card { padding: 0 0 12px; border-radius: 18px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .photo, .go { transition: none; }
    .photo[data-shown="true"], .label { animation: none; }
    .shimmer { animation: none; background: none; color: inherit; }
  }

  @media (forced-colors: active) {
    .go { border: 1px solid ButtonText; }
    .shimmer { background: none; color: inherit; }
  }
`;(0,z.createRoot)(document.getElementById("root")).render($.default.createElement(T));
