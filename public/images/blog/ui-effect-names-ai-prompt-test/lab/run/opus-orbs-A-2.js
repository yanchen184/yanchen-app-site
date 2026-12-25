import{b as W}from"./c-57MNAJFG.js";import{a as j,b as E}from"./c-K5K75P3W.js";import{b as g}from"./c-427Z5ASM.js";var I=g(j(),1),C=g(W(),1);var r=g(j(),1),e=g(E(),1),M=5e3,B=["\u6B63\u5728\u7406\u89E3\u4F60\u7684\u9700\u6C42","\u6B63\u5728\u6311\u9078\u9069\u5408\u9031\u672B\u7684\u5730\u65B9","\u6B63\u5728\u6392\u6210\u9806\u8DEF\u7684\u884C\u7A0B"],J=[{time:"\u9031\u516D\u4E0B\u5348",place:"\u83EF\u5C71 1914 \u6587\u5275\u5712\u5340",note:"\u770B\u5C55\u3001\u901B\u9078\u7269\u5E97,\u5927\u591A\u5728\u5BA4\u5167,\u4E0B\u96E8\u4E5F\u4E0D\u6383\u8208\u3002",station:"\u6377\u904B\u5FE0\u5B5D\u65B0\u751F\u7AD9"},{time:"\u9031\u516D\u508D\u665A",place:"\u5927\u7A3B\u57D5",note:"\u5148\u8D70\u8FEA\u5316\u8857\u770B\u8001\u5C4B\u3001\u559D\u676F\u8336,\u518D\u5230\u78BC\u982D\u7B49\u5915\u967D\u3002",station:"\u6377\u904B\u5317\u9580\u7AD9"},{time:"\u9031\u65E5\u4E0A\u5348",place:"\u5EFA\u570B\u5047\u65E5\u82B1\u5E02",note:"\u53EA\u5728\u5047\u65E5\u64FA\u6524\u3002\u901B\u5B8C\u8D70\u5230\u65C1\u908A\u7684\u5927\u5B89\u68EE\u6797\u516C\u5712\u6563\u6B65\u3002",station:"\u6377\u904B\u5927\u5B89\u68EE\u6797\u516C\u5712\u7AD9"}],K=`
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; }
body { background: #dbe3df; }

.page {
  --ink: #13231d;
  --soft: #52635c;
  --line: #d5deda;
  --panel: #f9fbfa;
  --jade: #0d5744;
  --ease: cubic-bezier(.22, 1, .36, 1);
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  color: var(--ink);
  background: linear-gradient(180deg, #e9eeec 0%, #cfdad5 100%);
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  font-size: 16px;
  line-height: 1.7;
  -webkit-font-smoothing: antialiased;
}

.window {
  width: 100%;
  max-width: 600px;
  max-height: calc(100vh - 48px);
  max-height: calc(100dvh - 48px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--panel);
  border-radius: 24px;
  box-shadow:
    0 0 0 1px rgba(19, 50, 39, .06),
    0 2px 6px rgba(19, 50, 39, .05),
    0 32px 64px -24px rgba(19, 50, 39, .28);
}

.thread {
  flex: 0 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 32px 32px 8px;
  scrollbar-width: thin;
  scrollbar-color: #bccac4 transparent;
}
.thread:focus-visible { outline: 2px solid var(--jade); outline-offset: -4px; border-radius: 24px; }

.user {
  width: fit-content;
  max-width: 85%;
  margin: 0 0 0 auto;
  padding: 11px 18px;
  color: #f3f8f6;
  background: var(--ink);
  border-radius: 20px 20px 6px 20px;
}

.fold {
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
  transition: grid-template-rows .8s var(--ease), visibility 0s .8s;
}
.fold.open {
  grid-template-rows: 1fr;
  visibility: visible;
  transition: grid-template-rows .8s var(--ease), visibility 0s;
}
.fold > div { min-height: 0; overflow: hidden; }

.status {
  min-height: 27px;
  margin: 28px 0 0;
  font-size: 15px;
  color: var(--soft);
}
.status span { display: inline-block; animation: rise .5s var(--ease) both; }
.status .live {
  color: transparent;
  background: linear-gradient(100deg, #52635c 40%, #a9bab3 50%, #52635c 60%) 100% 0 / 250% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  animation: rise .5s var(--ease) both, sheen 2s linear infinite;
}

.ridges {
  position: relative;
  height: 112px;
  overflow: hidden;
  transition: height .9s var(--ease);
}
.ridges.settled { height: 20px; }
.ridges canvas {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 112px;
  display: block;
}

.answer > * { animation: rise .8s var(--ease) both; }
.intro { margin: 12px 0 8px; text-wrap: pretty; }
.plan { list-style: none; margin: 0; padding: 0; }
.plan li {
  display: grid;
  grid-template-columns: 96px 1fr;
  padding: 18px 0;
  animation: rise .8s var(--ease) both;
}
.plan li + li { border-top: 1px solid var(--line); }
.time { padding-top: 3px; font-size: 14px; color: var(--jade); font-weight: 600; }
.plan h2 { margin: 0 0 4px; font-size: 20px; line-height: 1.45; font-weight: 600; }
.plan p { margin: 0; text-wrap: pretty; }
.plan .station { margin-top: 4px; font-size: 14px; color: var(--soft); }
.outro {
  margin: 0;
  padding: 16px 0 12px;
  border-top: 1px solid var(--line);
  font-size: 14px;
  color: var(--soft);
}

.actions { flex: none; padding: 20px 32px 32px; }
.go {
  width: 100%;
  min-height: 52px;
  padding: 0 24px;
  border: 0;
  border-radius: 16px;
  font: inherit;
  font-weight: 600;
  color: #f5fbf8;
  background: var(--jade);
  cursor: pointer;
  transition: background .3s, color .3s, transform .3s var(--ease);
}
.go:hover { background: #0a4636; }
.go:active { transform: scale(.985); }
.go:focus-visible { outline: 2px solid var(--jade); outline-offset: 3px; }
.go[aria-disabled="true"] {
  color: var(--soft);
  background: #e6ecea;
  cursor: default;
  transform: none;
}
.go.again { color: var(--jade); background: #e1ebe6; }
.go.again:hover { background: #d3e2db; }

@keyframes rise {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
}
@keyframes sheen {
  from { background-position: 100% 0; }
  to { background-position: 0 0; }
}

@media (max-width: 520px) {
  .page { padding: 12px; }
  .window { max-height: calc(100vh - 24px); max-height: calc(100dvh - 24px); border-radius: 20px; }
  .thread { padding: 24px 20px 4px; }
  .actions { padding: 16px 20px 20px; }
  .plan li { grid-template-columns: 1fr; padding: 16px 0; }
  .time { padding: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .page *, .page *::before, .page *::after {
    animation: none !important;
    transition: none !important;
  }
  .status .live { color: var(--soft); background: none; }
}
`;function L({active:a}){let m=(0,r.useRef)(null),o=(0,r.useRef)(0);return(0,r.useEffect)(()=>{let i=m.current,t=i.getContext("2d"),s=window.matchMedia("(prefers-reduced-motion: reduce)").matches,h=a?1:0,n=0,f=performance.now(),x=l=>{let d=i.clientWidth,u=i.clientHeight;if(!d||!u)return;let b=Math.min(window.devicePixelRatio||1,2),S=Math.round(d*b),A=Math.round(u*b);(i.width!==S||i.height!==A)&&(i.width=S,i.height=A),t.setTransform(b,0,0,b,0,0),t.clearRect(0,0,d,u);let F=s?0:l/1e3,w=o.current,y=u-10,P=5;for(let p=P-1;p>=0;p--){let k=p/(P-1);t.beginPath();for(let c=0;c<=d;c+=2){let v=c/d,H=Math.pow(Math.sin(Math.PI*v),.9),N=F*(.42-k*.24),q=.55*(1-Math.abs(Math.sin(v*5.2+p*1.7+N)))+.28*(1-Math.abs(Math.sin(v*11.3+p*2.9-N*.8)))+.17*Math.sin(v*19+p*4.1+N*1.4),$=y-w*H*(k*36+Math.max(0,q)*48);c===0?t.moveTo(c,$):t.lineTo(c,$)}t.lineTo(d,y),t.save(),t.lineTo(0,y),t.fillStyle="#f9fbfa",t.fill(),t.restore();let D=(.85-k*.62)*w+.05*(1-w);t.strokeStyle=`rgba(13, 87, 68, ${D})`,t.lineWidth=1.25,t.stroke()}},z=l=>{let d=Math.min((l-f)/1e3,.05);if(f=l,o.current+=(h-o.current)*(1-Math.exp(-d*(a?2.4:6))),!a&&o.current<.002){o.current=0,x(l);return}x(l),n=requestAnimationFrame(z)};s?(o.current=h,x(0)):n=requestAnimationFrame(z);let R=new ResizeObserver(()=>x(performance.now()));return R.observe(i),()=>{cancelAnimationFrame(n),R.disconnect()}},[a]),(0,e.jsx)("div",{className:`ridges ${a?"":"settled"}`,"aria-hidden":"true",children:(0,e.jsx)("canvas",{ref:m})})}function T(){let[a,m]=(0,r.useState)("idle"),[o,i]=(0,r.useState)(0),t=a==="thinking",s=a==="done";(0,r.useEffect)(()=>{if(a!=="thinking")return;let n=[setTimeout(()=>i(1),M*.34),setTimeout(()=>i(2),M*.68),setTimeout(()=>m("done"),M)];return()=>n.forEach(clearTimeout)},[a]);let h=()=>{t||(i(0),m("thinking"))};return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:K}),(0,e.jsxs)("section",{className:"window","aria-label":"AI \u5C0D\u8A71",children:[(0,e.jsxs)("div",{className:"thread",tabIndex:0,role:"region","aria-label":"\u5C0D\u8A71\u5167\u5BB9",children:[(0,e.jsx)("p",{className:"user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"}),(0,e.jsx)("div",{className:`fold ${a==="idle"?"":"open"}`,children:(0,e.jsxs)("div",{children:[(0,e.jsxs)("p",{className:"status",role:"status",children:[t&&(0,e.jsx)("span",{className:"live",children:B[o]},o),s&&(0,e.jsx)("span",{children:"\u601D\u8003\u4E86 5 \u79D2"},"done")]}),a!=="idle"&&(0,e.jsx)(L,{active:t})]})}),(0,e.jsx)("div",{className:`fold ${s?"open":""}`,children:(0,e.jsx)("div",{"aria-live":"polite",children:s&&(0,e.jsxs)("article",{className:"answer",children:[(0,e.jsx)("p",{className:"intro",style:{animationDelay:".15s"},children:"\u9019\u500B\u9031\u672B\u53EF\u4EE5\u9019\u6A23\u5B89\u6392:\u4E00\u500B\u5C55\u89BD\u3001\u4E00\u6BB5\u8001\u8857\u3001\u4E00\u500B\u65E9\u6668\u7684\u5E02\u96C6,\u4E09\u500B\u5730\u65B9\u90FD\u80FD\u642D\u6377\u904B\u5230\u3002"}),(0,e.jsx)("ol",{className:"plan",style:{animation:"none"},children:J.map((n,f)=>(0,e.jsxs)("li",{style:{animationDelay:`${.3+f*.13}s`},children:[(0,e.jsx)("div",{className:"time",children:n.time}),(0,e.jsxs)("div",{children:[(0,e.jsx)("h2",{children:n.place}),(0,e.jsx)("p",{children:n.note}),(0,e.jsx)("p",{className:"station",children:n.station})]})]},n.place))}),(0,e.jsx)("p",{className:"outro",style:{animationDelay:".75s"},children:"\u5C55\u89BD\u6A94\u671F\u548C\u71DF\u696D\u6642\u9593\u53EF\u80FD\u8B8A\u52D5,\u51FA\u767C\u524D\u8ACB\u518D\u78BA\u8A8D\u4E00\u6B21\u3002"})]})})})]}),(0,e.jsx)("div",{className:"actions",children:(0,e.jsx)("button",{type:"button","data-testid":"go",className:`go ${s?"again":""}`,"aria-disabled":t,onClick:h,children:t?"\u601D\u8003\u4E2D":s?"\u91CD\u65B0\u958B\u59CB":"\u958B\u59CB"})})]})]})}(0,C.createRoot)(document.getElementById("root")).render(I.default.createElement(T));
