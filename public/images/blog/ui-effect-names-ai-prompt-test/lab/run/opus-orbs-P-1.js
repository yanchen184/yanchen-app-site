import{b as R}from"./c-57MNAJFG.js";import{a as S,b as T}from"./c-K5K75P3W.js";import{b as l}from"./c-427Z5ASM.js";var E=l(S(),1),P=l(R(),1);var i=l(S(),1),e=l(T(),1),F=5e3,r=132,C=260,_=[{when:"\u9031\u516D\u4E0A\u5348",name:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",note:"\u53EA\u5728\u9031\u672B\u64FA\u6524\uFF0C\u82B1\u8349\u3001\u76C6\u683D\u548C\u5712\u85DD\u5C0F\u7269\u4E00\u8DEF\u901B\u5230\u5E95\uFF0C\u65C1\u908A\u5C31\u662F\u5927\u5B89\u68EE\u6797\u516C\u5712\u3002"},{when:"\u9031\u516D\u4E0B\u5348",name:"\u677E\u5C71\u6587\u5275\u5712\u5340",note:"\u8001\u83F8\u5EE0\u6539\u5EFA\u7684\u5C55\u89BD\u5712\u5340\uFF0C\u5E38\u6709\u8A2D\u8A08\u5C55\u548C\u5E02\u96C6\uFF0C\u4E0B\u96E8\u5929\u4E5F\u9069\u5408\u3002"},{when:"\u9031\u65E5\u4E0A\u5348",name:"\u8C61\u5C71\u6B65\u9053",note:"\u968E\u68AF\u8F03\u9661\uFF0C\u4F46\u8DEF\u7A0B\u4E0D\u9577\uFF0C\u4E0A\u53BB\u5C31\u80FD\u770B\u5230\u53F0\u5317 101 \u548C\u6574\u7247\u5E02\u5340\u3002"},{when:"\u9031\u65E5\u4E0B\u5348",name:"\u5927\u7A3B\u57D5\u3001\u8FEA\u5316\u8857",note:"\u901B\u8001\u5C4B\u3001\u8336\u884C\u548C\u5E03\u5E02\uFF0C\u508D\u665A\u8D70\u5230\u78BC\u982D\u770B\u5915\u967D\u3002"}],D=Array.from({length:C},(t,o)=>{let n=1-(o+.5)/C*2,a=Math.sqrt(1-n*n),s=o*Math.PI*(3-Math.sqrt(5));return[Math.cos(s)*a,n,Math.sin(s)*a]});function H(){let t=(0,i.useRef)(null);return(0,i.useEffect)(()=>{let o=t.current,n=o.getContext("2d"),a=Math.min(window.devicePixelRatio||1,3);o.width=r*a,o.height=r*a,n.scale(a,a);let s=r/2,u=r*.42,f=.42,m=Math.cos(f),g=Math.sin(f),x=c=>{let y=Math.cos(c),k=Math.sin(c);n.clearRect(0,0,r,r),n.fillStyle="#12594a";for(let[v,N,A]of D){let q=v*y+A*k,M=A*y-v*k,z=N*m-M*g,d=(N*g+M*m+1)/2,I=.92+d*.14;n.globalAlpha=.1+.9*d**1.8,n.beginPath(),n.arc(s+q*u*I,s+z*u*I,.55+d*1.25,0,Math.PI*2),n.fill()}};if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){x(.6);return}let p,b,w=c=>{b??=c,x((c-b)/1e3*1.15),p=requestAnimationFrame(w)};return p=requestAnimationFrame(w),()=>cancelAnimationFrame(p)},[]),(0,e.jsx)("canvas",{ref:t,className:"sphere","aria-hidden":"true"})}function L(){return(0,e.jsxs)("div",{className:"answer",children:[(0,e.jsx)("p",{children:"\u9019\u500B\u9031\u672B\u53EF\u4EE5\u9019\u6A23\u6392\uFF1A\u4E00\u5929\u901B\u5E02\u96C6\u548C\u5C55\u89BD\uFF0C\u4E00\u5929\u722C\u5C71\u770B\u8001\u8857\u3002\u56DB\u500B\u5730\u65B9\u90FD\u80FD\u642D\u6377\u904B\u518D\u6B65\u884C\u62B5\u9054\u3002"}),(0,e.jsx)("ul",{children:_.map(t=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"when",children:t.when}),(0,e.jsxs)("div",{children:[(0,e.jsx)("strong",{children:t.name}),(0,e.jsx)("p",{children:t.note})]})]},t.name))}),(0,e.jsx)("p",{children:"\u51FA\u767C\u524D\u8A18\u5F97\u78BA\u8A8D\u5929\u6C23\u548C\u7576\u9031\u7684\u5C55\u89BD\u6A94\u671F\u3002\u5982\u679C\u53EA\u6709\u4E00\u5929\uFF0C\u6211\u6703\u9078\u677E\u5C71\u6587\u5275\u5712\u5340\u52A0\u5927\u7A3B\u57D5\u3002"})]})}var O={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D\u2026",done:"\u91CD\u65B0\u958B\u59CB"};function h(){let[t,o]=(0,i.useState)("idle"),n=(0,i.useRef)(null);return(0,i.useEffect)(()=>{if(t!=="thinking")return;let s=setTimeout(()=>o("done"),F);return()=>clearTimeout(s)},[t]),(0,i.useEffect)(()=>{t!=="idle"&&n.current?.scrollIntoView({block:"nearest"})},[t]),(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:B}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"chat","aria-label":"AI \u5C0D\u8A71",children:[(0,e.jsxs)("div",{className:"log",role:"log","aria-live":"polite","aria-label":"\u5C0D\u8A71\u5167\u5BB9",tabIndex:0,children:[(0,e.jsxs)("p",{className:"user",children:[(0,e.jsx)("span",{className:"sr",children:"\u4F60\u8AAA\uFF1A"}),"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"]}),t!=="idle"&&(0,e.jsxs)("div",{className:"reply",ref:n,children:[(0,e.jsx)("span",{className:"sr",children:"AI\uFF1A"}),t==="thinking"?(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(H,{}),(0,e.jsx)("span",{children:"\u6B63\u5728\u60F3\u9031\u672B\u600E\u9EBC\u5B89\u6392"})]}):(0,e.jsx)(L,{})]},t)]}),(0,e.jsx)("footer",{children:(0,e.jsx)("button",{type:"button","data-testid":"go",className:t==="done"?"quiet":"","aria-disabled":t==="thinking",onClick:()=>{t==="idle"&&o("thinking"),t==="done"&&o("idle")},children:O[t]})})]})})]})}var B=`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; background: #dfe8e4; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 16px;
    color: #17302a;
    font: 16px/1.7 "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  }
  .page p, .page ul { margin: 0; }

  .chat {
    width: 100%;
    max-width: 560px;
    height: min(720px, calc(100vh - 32px));
    height: min(720px, calc(100dvh - 32px));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fbfdfc;
    border-radius: 20px;
    box-shadow: 0 24px 60px -28px rgba(18, 69, 58, 0.45);
  }

  .log {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 28px 28px 20px;
    display: flex;
    flex-direction: column;
    gap: 28px;
  }
  .log > * { flex-shrink: 0; }
  .log:focus-visible { outline: 2px solid #12594a; outline-offset: -4px; border-radius: 20px; }

  .user {
    align-self: flex-end;
    max-width: 85%;
    padding: 10px 16px;
    background: #d3e6df;
    border-radius: 16px 16px 4px 16px;
  }

  .reply { animation: appear 420ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }

  .thinking {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    color: #4a665e;
    font-size: 14px;
  }
  .sphere { display: block; width: ${r}px; height: ${r}px; }

  .answer { display: grid; gap: 20px; }
  .answer ul { list-style: none; padding: 0; display: grid; gap: 16px; }
  .answer li { display: grid; grid-template-columns: 72px 1fr; gap: 12px; }
  .answer strong { font-weight: 650; }
  .answer li p { color: #456058; font-size: 15px; line-height: 1.65; }
  .when { color: #12594a; font-size: 14px; line-height: 27px; white-space: nowrap; }

  footer { padding: 12px 28px 28px; }

  button {
    width: 100%;
    min-height: 50px;
    border: 1px solid #12594a;
    border-radius: 12px;
    background: #12594a;
    color: #fff;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    transition: background 160ms, color 160ms, border-color 160ms;
  }
  button:hover { background: #0c4438; }
  button:active { background: #08352b; }
  button:focus-visible { outline: 3px solid #6fb5a2; outline-offset: 3px; }
  button[aria-disabled="true"] {
    background: #e6eeeb;
    border-color: #e6eeeb;
    color: #4a665e;
    cursor: default;
  }
  button.quiet { background: transparent; border-color: #a9c4bb; color: #12594a; }
  button.quiet:hover { background: #edf4f1; }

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
  }

  @media (max-width: 480px) {
    .log { padding: 20px 20px 16px; }
    footer { padding: 12px 20px 20px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .reply { animation: none; }
    button { transition: none; }
  }
`;(0,P.createRoot)(document.getElementById("root")).render(E.default.createElement(h));
