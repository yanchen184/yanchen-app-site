import{b as F}from"./c-57MNAJFG.js";import{a as T,b as z}from"./c-K5K75P3W.js";import{b as l}from"./c-427Z5ASM.js";var C=l(T(),1),S=l(F(),1);var i=l(T(),1),e=l(z(),1),_=5e3,r=148,R=340,D=[{time:"\u9031\u516D\u4E0A\u5348",name:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",note:"\u53EA\u5728\u9031\u672B\u71DF\u696D\uFF0C\u901B\u5B8C\u53EF\u4EE5\u76F4\u63A5\u8D70\u5230\u5927\u5B89\u68EE\u6797\u516C\u5712\u6563\u6B65\u3002"},{time:"\u9031\u516D\u508D\u665A",name:"\u5927\u7A3B\u57D5\u78BC\u982D",note:"\u5148\u901B\u8FEA\u5316\u8857\u7684\u8001\u5C4B\u548C\u5C0F\u5E97\uFF0C\u518D\u5230\u6CB3\u908A\u770B\u5915\u967D\u3002"},{time:"\u9031\u65E5\u4E0A\u5348",name:"\u8C61\u5C71\u6B65\u9053",note:"\u4E0A\u5C71\u7D04 20 \u5230 30 \u5206\u9418\uFF0C\u53EF\u4EE5\u8FD1\u8DDD\u96E2\u770B\u53F0\u5317 101\u3002\u968E\u68AF\u591A\uFF0C\u8A18\u5F97\u5E36\u6C34\u3002"},{time:"\u9031\u65E5\u4E0B\u5348",name:"\u677E\u5C71\u6587\u5275\u5712\u5340",note:"\u5E38\u6709\u5C55\u89BD\u548C\u5E02\u96C6\uFF0C\u4E0B\u96E8\u5929\u4E5F\u9069\u5408\u3002"}],H=Array.from({length:R},(o,a)=>{let t=1-(a+.5)/R*2,n=Math.sqrt(1-t*t),p=a*Math.PI*(3-Math.sqrt(5));return{x:Math.cos(p)*n,y:t,z:Math.sin(p)*n}});function L(){let o=(0,i.useRef)(null);return(0,i.useEffect)(()=>{let a=o.current,t=a.getContext("2d"),n=Math.min(window.devicePixelRatio||1,3);a.width=r*n,a.height=r*n,t.setTransform(n,0,0,n,0,0),t.fillStyle="#1d3557";let p=window.matchMedia("(prefers-reduced-motion: reduce)").matches,s=p?.15:.95,c=.42,x=Math.cos(c),u=Math.sin(c),b=r/2,E=r*.4,I=performance.now(),f,w=P=>{let m=Math.max(0,P-I)/1e3,y=Math.cos(m*s),k=Math.sin(m*s);t.clearRect(0,0,r,r);for(let d of H){let q=d.x*y+d.z*k,v=d.z*y-d.x*k,B=d.y*x-v*u,N=d.y*u+v*x,M=p?0:Math.sin(d.y*4-m*2.6),h=(N+1)/2,A=E*(1+M*.035)/(1.12-N*.12);t.globalAlpha=.1+.9*h*h,t.beginPath(),t.arc(b+q*A,b+B*A,.45+h*1.15+M*.2*h,0,Math.PI*2),t.fill()}f=requestAnimationFrame(w)};return f=requestAnimationFrame(w),()=>cancelAnimationFrame(f)},[]),(0,e.jsx)("canvas",{ref:o,className:"sphere","aria-hidden":"true"})}function O(){return(0,e.jsxs)("article",{className:"answer",children:[(0,e.jsx)("p",{children:"\u9031\u672B\u5169\u5929\u53EF\u4EE5\u9019\u6A23\u6392\uFF0C\u6BCF\u500B\u534A\u5929\u53BB\u4E00\u500B\u5730\u65B9\uFF0C\u4E0D\u7528\u8D95\uFF1A"}),(0,e.jsx)("ol",{className:"plan",children:D.map(o=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"time",children:o.time}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h2",{children:o.name}),(0,e.jsx)("p",{children:o.note})]})]},o.name))}),(0,e.jsx)("p",{children:"\u51FA\u767C\u524D\u5EFA\u8B70\u518D\u78BA\u8A8D\u5929\u6C23\u548C\u7576\u671F\u5C55\u89BD\u3002\u4F60\u6BD4\u8F03\u60F3\u5F85\u5728\u5BA4\u5167\uFF0C\u9084\u662F\u5F80\u6236\u5916\u8DD1\uFF1F\u6211\u53EF\u4EE5\u518D\u5E6B\u4F60\u8ABF\u6574\u3002"})]})}var $={idle:"\u958B\u59CB",thinking:"\u601D\u8003\u4E2D",done:"\u91CD\u65B0\u958B\u59CB"};function g(){let[o,a]=(0,i.useState)("idle"),t=(0,i.useRef)(null),n=(0,i.useRef)(null);return(0,i.useEffect)(()=>{if(o!=="thinking")return;let s=setTimeout(()=>a("done"),_);return()=>clearTimeout(s)},[o]),(0,i.useEffect)(()=>{let s=t.current;if(o==="idle")s.scrollTop=0;else if(n.current){let c=n.current.getBoundingClientRect().top-s.getBoundingClientRect().top;s.scrollTop+=c-20}},[o]),(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:G}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"window","aria-label":"AI \u5C0D\u8A71",children:[(0,e.jsx)("header",{className:"head",children:(0,e.jsx)("h1",{children:"\u9031\u672B\u53BB\u54EA\u88E1"})}),(0,e.jsxs)("div",{className:"log",ref:t,tabIndex:0,"aria-label":"\u5C0D\u8A71\u5167\u5BB9",children:[(0,e.jsxs)("p",{className:"user",children:[(0,e.jsx)("span",{className:"sr",children:"\u4F60\u8AAA\uFF1A"}),"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"]}),(0,e.jsxs)("div",{className:"reply",ref:n,"aria-live":"polite",children:[o==="thinking"&&(0,e.jsxs)("div",{className:"thinking",children:[(0,e.jsx)(L,{}),(0,e.jsx)("p",{children:"\u6B63\u5728\u60F3\u9069\u5408\u9031\u672B\u7684\u53BB\u8655"})]}),o==="done"&&(0,e.jsx)(O,{})]})]}),(0,e.jsx)("footer",{className:"foot",children:(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go","data-phase":o,"aria-disabled":o==="thinking",onClick:()=>{o==="idle"&&a("thinking"),o==="done"&&a("idle")},children:$[o]})})]})})]})}var G=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; background: #dfe6ec; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  color: #1a2533;
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  font-size: 16px;
  line-height: 1.7;
  -webkit-font-smoothing: antialiased;
}
.page h1, .page h2, .page p, .page ol { margin: 0; padding: 0; }

.window {
  width: 100%;
  max-width: 560px;
  height: min(720px, calc(100vh - 48px));
  height: min(720px, calc(100dvh - 48px));
  display: flex;
  flex-direction: column;
  background: #fbfcfd;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 1px 2px rgba(29, 53, 87, .08), 0 24px 56px -20px rgba(29, 53, 87, .28);
}

.head { padding: 18px 24px; border-bottom: 1px solid #e3e9ee; }
.head h1 { font-size: 16px; font-weight: 600; line-height: 1.5; }

.log {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
}
.log:focus-visible { outline: 2px solid #1d3557; outline-offset: -3px; }

.user {
  align-self: flex-end;
  flex-shrink: 0;
  max-width: 85%;
}
.page .user {
  padding: 10px 16px;
  background: #1d3557;
  color: #fff;
  border-radius: 18px 18px 5px 18px;
  animation: none;
}

.reply { flex: 1 0 auto; display: flex; flex-direction: column; padding-top: 24px; }

.thinking {
  margin: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  animation: appear .5s ease-out both;
}
.sphere { display: block; width: ${r}px; height: ${r}px; }
.thinking p { font-size: 15px; color: #55657a; }

.answer { animation: rise .5s cubic-bezier(.2, .7, .2, 1) both; }
.page .plan { list-style: none; margin: 16px 0; border-bottom: 1px solid #e3e9ee; }
.plan li {
  display: grid;
  grid-template-columns: 76px 1fr;
  gap: 12px;
  padding: 14px 0;
  border-top: 1px solid #e3e9ee;
}
.time { font-size: 14px; line-height: 27px; color: #55657a; }
.plan h2 { font-size: 16px; font-weight: 600; }
.plan p { font-size: 15px; color: #3f4e61; }

.foot { padding: 16px 24px 20px; border-top: 1px solid #e3e9ee; }
.go {
  display: block;
  width: 100%;
  min-height: 48px;
  border: 0;
  border-radius: 12px;
  background: #bf3f1b;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background-color .2s, color .2s, transform .12s;
}
.go:hover { background: #a63415; }
.go:active { transform: scale(.985); }
.go:focus-visible { outline: 3px solid #1d3557; outline-offset: 3px; }
.go[data-phase="thinking"] { background: #e6ebf0; color: #55657a; cursor: default; transform: none; }
.go[data-phase="done"] { background: #e6ebf0; color: #1d3557; }
.go[data-phase="done"]:hover { background: #d8e0e8; }

.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@keyframes appear { from { opacity: 0; transform: scale(.86); } }
@keyframes rise { from { opacity: 0; transform: translateY(10px); } }

@media (max-width: 600px) {
  .page { padding: 0; }
  .window { max-width: none; height: 100vh; height: 100dvh; border-radius: 0; box-shadow: none; }
  .head { padding: 16px 20px; }
  .log { padding: 20px; }
  .foot { padding: 14px 20px calc(14px + env(safe-area-inset-bottom)); }
}

@media (prefers-reduced-motion: reduce) {
  .thinking, .answer { animation: none; }
  .go { transition: none; }
}
`;(0,S.createRoot)(document.getElementById("root")).render(C.default.createElement(g));
