import{b as K}from"./c-57MNAJFG.js";import{a as S,b as R}from"./c-K5K75P3W.js";import{b as l}from"./c-427Z5ASM.js";var z=l(S(),1),C=l(K(),1);var i=l(S(),1),e=l(R(),1),_=5e3,B=[{when:"\u9031\u516D\u4E0A\u5348",title:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",text:"\u9AD8\u67B6\u6A4B\u4E0B\u7684\u9577\u6392\u82B1\u6524\uFF0C\u53EA\u5728\u9031\u672B\u71DF\u696D\u3002\u901B\u5B8C\u53EF\u4EE5\u76F4\u63A5\u8D70\u5230\u5927\u5B89\u68EE\u6797\u516C\u5712\u3002"},{when:"\u9031\u516D\u4E0B\u5348",title:"\u677E\u5C71\u6587\u5275\u5712\u5340",text:"\u8001\u83F8\u5EE0\u6539\u5EFA\u7684\u5C55\u89BD\u7A7A\u9593\uFF0C\u5E38\u6709\u8A2D\u8A08\u5C55\u8207\u5E02\u96C6\uFF0C\u4E0B\u96E8\u4E5F\u9069\u5408\u3002"},{when:"\u9031\u65E5\u4E0A\u5348",title:"\u8C61\u5C71\u6B65\u9053",text:"\u7D04 20 \u5230 30 \u5206\u9418\u53EF\u4EE5\u8D70\u5230\u89C0\u666F\u8655\uFF0C\u8FD1\u8DDD\u96E2\u770B\u53F0\u5317 101 \u548C\u5E02\u5340\u3002"},{when:"\u9031\u65E5\u4E0B\u5348",title:"\u5317\u6295\u6EAB\u6CC9",text:"\u5148\u770B\u5730\u71B1\u8C37\u548C\u6EAB\u6CC9\u535A\u7269\u9928\uFF0C\u518D\u6CE1\u500B\u6E6F\uFF0C\u642D\u6377\u904B\u5C31\u80FD\u5230\u3002"}];function G(t){let r=Math.PI*(3-Math.sqrt(5));return Array.from({length:t},(s,n)=>{let a=1-(n+.5)/t*2,o=Math.sqrt(1-a*a);return{x:Math.cos(n*r)*o,y:a,z:Math.sin(n*r)*o,spread:.25+n*7919%100/180}})}var J=G(420);function O({size:t=148}){let r=(0,i.useRef)(null);return(0,i.useEffect)(()=>{let s=r.current,n=s.getContext("2d"),a=Math.min(window.devicePixelRatio||1,3);s.width=Math.round(t*a),s.height=Math.round(t*a),n.setTransform(a,0,0,a,0,0);let o=window.matchMedia("(prefers-reduced-motion: reduce)").matches,p=o?.15:.95,x=.42,g=Math.cos(x),u=Math.sin(x),b=t/2,q=t*.39,w=3.6,c,v,y=k=>{v??=k;let h=(k-v)/1e3,F=o?1:Math.min(h/.8,1),M=1-Math.pow(1-F,3),N=Math.cos(h*p),A=Math.sin(h*p);n.clearRect(0,0,t,t),n.fillStyle="#0b5d50";for(let d of J){let E=d.x*N+d.z*A,I=d.z*N-d.x*A,D=d.y*g-I*u,T=d.y*u+I*g,H=w/(w-T),P=q*H*(1-(1-M)*d.spread),f=(T+1)/2;n.globalAlpha=M*(.1+.9*f*f),n.beginPath(),n.arc(b+E*P,b+D*P,.5+f*1.05,0,Math.PI*2),n.fill()}c=requestAnimationFrame(y)};return c=requestAnimationFrame(y),()=>cancelAnimationFrame(c)},[t]),(0,e.jsx)("canvas",{ref:r,"aria-hidden":"true",style:{width:t,height:t,display:"block"}})}function m(){let[t,r]=(0,i.useState)("idle"),s=(0,i.useRef)(null);(0,i.useEffect)(()=>{if(t!=="thinking")return;let o=setTimeout(()=>r("done"),_);return()=>clearTimeout(o)},[t]),(0,i.useEffect)(()=>{t!=="idle"&&s.current?.scrollIntoView({block:"nearest"})},[t]);let n=t==="thinking",a={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D",done:"\u91CD\u65B0\u56DE\u7B54"}[t];return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:V}),(0,e.jsxs)("main",{className:"window",children:[(0,e.jsx)("header",{className:"header",children:(0,e.jsx)("h1",{children:"\u9031\u672B\u53BB\u54EA"})}),(0,e.jsxs)("div",{className:"messages",role:"log","aria-label":"\u5C0D\u8A71\u5167\u5BB9",tabIndex:0,children:[(0,e.jsxs)("div",{className:"user",children:[(0,e.jsx)("span",{className:"sr",children:"\u4F60\u8AAA\uFF1A"}),"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"]}),t!=="idle"&&(0,e.jsx)("div",{className:"reply",ref:s,children:n?(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(O,{}),(0,e.jsx)("p",{children:"\u6B63\u5728\u60F3\u9019\u500B\u9031\u672B\u53EF\u4EE5\u600E\u9EBC\u6392"})]}):(0,e.jsxs)("div",{className:"answer",children:[(0,e.jsx)("p",{className:"lead",children:"\u5E6B\u4F60\u6392\u4E86\u56DB\u500B\u884C\u7A0B\uFF0C\u5169\u5929\u525B\u597D\u8D70\u5B8C\uFF0C\u4E5F\u53EF\u4EE5\u53EA\u6311\u559C\u6B61\u7684\u53BB\u3002"}),(0,e.jsx)("ul",{children:B.map((o,p)=>(0,e.jsxs)("li",{style:{animationDelay:`${120+p*80}ms`},children:[(0,e.jsx)("span",{className:"when",children:o.when}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h2",{children:o.title}),(0,e.jsx)("p",{children:o.text})]})]},o.title))}),(0,e.jsx)("p",{className:"note",children:"\u51FA\u767C\u524D\u8ACB\u5148\u67E5\u4E00\u4E0B\u7576\u5929\u7684\u71DF\u696D\u6642\u9593\u3001\u5C55\u89BD\u6A94\u671F\u548C\u5929\u6C23\u3002"})]})},t)]}),(0,e.jsx)("footer",{className:"footer",children:(0,e.jsx)("button",{type:"button","data-testid":"go","aria-disabled":n,onClick:()=>{n||r("thinking")},children:a})})]})]})}var V=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; background: #d5dfdc; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px;
    color: #14231f;
    font-family: "PingFang TC", "Microsoft JhengHei", "Noto Sans TC",
      system-ui, sans-serif;
    font-size: 16px;
    line-height: 1.65;
    -webkit-font-smoothing: antialiased;
  }
  .page h1, .page h2, .page p, .page ul { margin: 0; padding: 0; }

  .window {
    width: 100%;
    max-width: 520px;
    height: min(720px, calc(100vh - 48px));
    height: min(720px, calc(100dvh - 48px));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fbfdfc;
    border-radius: 20px;
    box-shadow: 0 24px 60px -24px rgba(16, 52, 44, 0.35);
  }

  .header {
    padding: 16px 24px;
    border-bottom: 1px solid #e2eae7;
  }
  .header h1 { font-size: 16px; font-weight: 600; }

  .messages {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .messages:focus-visible { outline: 2px solid #0b5d50; outline-offset: -4px; }

  .user {
    align-self: flex-end;
    flex-shrink: 0;
    max-width: 85%;
    padding: 10px 16px;
    background: #dcebe6;
    border-radius: 18px 18px 4px 18px;
  }

  .reply { flex-shrink: 0; scroll-margin: 24px; }

  .thinking {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 40px 0 24px;
    text-align: center;
  }
  .thinking p { color: #50645e; font-size: 15px; }

  .answer { animation: appear 320ms ease-out both; }
  .answer ul { list-style: none; margin: 16px 0; }
  .answer li {
    display: grid;
    grid-template-columns: 72px 1fr;
    gap: 12px;
    padding: 14px 0;
    border-top: 1px solid #e2eae7;
    animation: appear 360ms ease-out both;
  }
  .answer h2 { font-size: 16px; font-weight: 600; }
  .answer li p { color: #42554f; font-size: 15px; }
  .when { color: #0b5d50; font-size: 14px; line-height: 26px; }
  .answer .note { color: #50645e; font-size: 14px; }

  .footer { padding: 16px 24px 24px; }
  .footer button {
    width: 100%;
    min-height: 48px;
    border: 0;
    border-radius: 12px;
    background: #0b5d50;
    color: #fff;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 160ms ease, color 160ms ease;
  }
  .footer button:hover { background: #084a40; }
  .footer button:active { background: #063a32; }
  .footer button:focus-visible { outline: 3px solid #6fb5a6; outline-offset: 3px; }
  .footer button[aria-disabled="true"] {
    background: #e2eae7;
    color: #50645e;
    cursor: default;
  }

  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @keyframes appear {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: none; }
  }

  @media (max-width: 480px) {
    .page { padding: 0; }
    .window {
      height: 100vh;
      height: 100dvh;
      border-radius: 0;
      box-shadow: none;
    }
    .messages { padding: 20px; }
    .footer { padding: 12px 20px 20px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .answer, .answer li { animation: none; }
    .footer button { transition: none; }
  }
`;(0,C.createRoot)(document.getElementById("root")).render(z.default.createElement(m));
