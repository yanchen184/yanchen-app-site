import{b as I}from"./c-57MNAJFG.js";import{a as m,b as h}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var v=o(m(),1),k=o(I(),1);var t=o(m(),1),a=o(h(),1),S="\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5",u=5e3,p=[{tag:"\u5E02\u96C6",title:"\u4E2D\u5C71\u30FB\u83EF\u5C71\u6587\u5275\u9031\u672B\u5E02\u96C6",desc:"\u9031\u672B\u4E0B\u5348\u6709\u7368\u7ACB\u8A2D\u8A08\u3001\u624B\u4F5C\u8207\u5728\u5730\u5C0F\u5403\u6524\u4F4D\uFF0C\u9069\u5408\u6162\u6162\u901B\u3001\u9806\u8DEF\u559D\u5496\u5561\u3002"},{tag:"\u6236\u5916",title:"\u5317\u6295\u6EAB\u6CC9\u534A\u65E5\u904A",desc:"\u642D\u6DE1\u6C34\u7DDA\u5230\u5317\u6295\uFF0C\u6CE1\u6E6F\u5F8C\u6B65\u884C\u81F3\u5730\u71B1\u8C37\uFF0C\u4F86\u56DE\u8F15\u9B06\uFF0C\u534A\u5929\u5C31\u80FD\u73A9\u5B8C\u3002"},{tag:"\u6587\u5316",title:"\u570B\u7ACB\u6545\u5BAE\u535A\u7269\u9662",desc:"\u9031\u672B\u4EBA\u6F6E\u8F03\u591A\uFF0C\u5EFA\u8B70\u4E00\u65E9\u5230\u5834\uFF0C\u53C3\u89C0\u5F8C\u53EF\u4EE5\u642D\u8ECA\u5230\u58EB\u6797\u591C\u5E02\u5403\u665A\u9910\u3002"},{tag:"\u57CE\u5E02",title:"\u4FE1\u7FA9\u5340\u8056\u8A95\u71C8\u98FE\u8207\u8857\u982D\u8868\u6F14",desc:"\u7BC0\u6176\u671F\u9593\u5546\u5708\u5E38\u6709\u71C8\u98FE\u8207\u6F14\u51FA\uFF0C\u508D\u665A\u5230\u5834\u6C23\u6C1B\u6700\u597D\u3002"}];function b(){let[e,n]=(0,t.useState)("idle"),[s,d]=(0,t.useState)(0),[c,l]=(0,t.useState)(0),g=(0,t.useRef)(null);(0,t.useEffect)(()=>{if(e!=="thinking")return;let i=performance.now(),r,f=z=>{let x=Math.min((z-i)/u,1);d(x),x<1?r=requestAnimationFrame(f):n("done")};return r=requestAnimationFrame(f),()=>cancelAnimationFrame(r)},[e]),(0,t.useEffect)(()=>{if(e!=="done")return;let i=0,r=setInterval(()=>{i+=1,l(i),i>=p.length&&clearInterval(r)},380);return()=>clearInterval(r)},[e]),(0,t.useEffect)(()=>{let i=g.current;i&&i.scrollTo({top:i.scrollHeight,behavior:"smooth"})},[e,c,s]);let y=()=>{if(e!=="thinking"){if(e==="done"){l(0),d(0),n("idle");return}d(0),l(0),n("thinking")}},w=Math.max(0,Math.ceil((1-s)*u/1e3)),N=e==="idle"?"\u958B\u59CB":e==="thinking"?"\u601D\u8003\u4E2D\u2026":"\u91CD\u65B0\u63D0\u554F";return(0,a.jsxs)("div",{className:"app",children:[(0,a.jsx)("style",{children:A}),(0,a.jsxs)("div",{className:"chat",children:[(0,a.jsx)("header",{className:"chat-header",children:(0,a.jsxs)("div",{className:"brand",children:[(0,a.jsx)("div",{className:"logo",children:"AI"}),(0,a.jsxs)("div",{children:[(0,a.jsx)("div",{className:"brand-name",children:"\u53F0\u5317\u751F\u6D3B\u52A9\u7406"}),(0,a.jsxs)("div",{className:"status",children:[(0,a.jsx)("span",{className:`dot-status ${e==="thinking"?"busy":""}`}),e==="thinking"?"\u601D\u8003\u4E2D":"\u5728\u7DDA"]})]})]})}),(0,a.jsxs)("div",{className:"chat-body",ref:g,children:[(0,a.jsxs)("div",{className:"row me",children:[(0,a.jsx)("div",{className:"avatar me-avatar",children:"\u6211"}),(0,a.jsx)("div",{className:"bubble",children:S})]}),e!=="idle"&&(0,a.jsxs)("div",{className:"row ai",children:[(0,a.jsx)("div",{className:"avatar ai-avatar",children:"AI"}),(0,a.jsxs)("div",{className:"bubble ai-bubble",children:[e==="thinking"&&(0,a.jsxs)("div",{className:"thinking",children:[(0,a.jsxs)("div",{className:"thinking-top",children:[(0,a.jsx)("span",{children:"\u6B63\u5728\u6574\u7406\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"}),(0,a.jsxs)("span",{className:"dots",children:[(0,a.jsx)("i",{}),(0,a.jsx)("i",{}),(0,a.jsx)("i",{})]})]}),(0,a.jsx)("div",{className:"track",children:(0,a.jsx)("div",{className:"fill",style:{width:`${s*100}%`}})}),(0,a.jsxs)("div",{className:"hint",children:["\u7D04 ",w," \u79D2"]})]}),e==="done"&&(0,a.jsxs)("div",{className:"answer",children:[(0,a.jsx)("p",{className:"intro",children:"\u6211\u4F9D\u7167\u9031\u672B\u4EBA\u6F6E\u8207\u4EA4\u901A\u4FBF\u5229\u5EA6\uFF0C\u5E6B\u4F60\u6311\u4E86\u5E7E\u500B\u9069\u5408\u7684\u9078\u64C7\uFF1A"}),(0,a.jsx)("div",{className:"cards",children:p.map((i,r)=>(0,a.jsxs)("div",{className:`card ${r<c?"show":""}`,children:[(0,a.jsx)("span",{className:"tag",children:i.tag}),(0,a.jsx)("div",{className:"card-title",children:i.title}),(0,a.jsx)("div",{className:"card-desc",children:i.desc})]},i.title))}),c>=p.length&&(0,a.jsx)("p",{className:"note",children:"\u6D3B\u52D5\u6642\u9593\u8207\u7968\u52D9\u8ACB\u4EE5\u4E3B\u8FA6\u55AE\u4F4D\u5B98\u7DB2\u70BA\u6E96\u3002\u9700\u8981\u6211\u4F9D\u9810\u7B97\u6216\u4EA4\u901A\u65B9\u5F0F\u518D\u7BE9\u9078\u55CE\uFF1F"})]})]})]})]}),(0,a.jsx)("footer",{className:"chat-footer",children:(0,a.jsx)("button",{type:"button",className:"go","data-testid":"go",onClick:y,disabled:e==="thinking",children:N})})]})]})}var A=`
* { box-sizing: border-box; }

.app {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  color: #e8ecf5;
  font-family: "Segoe UI", "Microsoft JhengHei", "PingFang TC", system-ui, sans-serif;
  background:
    radial-gradient(900px 600px at 10% -10%, rgba(124,92,255,.35), transparent 60%),
    radial-gradient(800px 600px at 110% 110%, rgba(56,189,248,.25), transparent 60%),
    linear-gradient(160deg, #0b0d1a 0%, #111427 100%);
}

.chat {
  width: 100%;
  max-width: 660px;
  height: min(740px, 92vh);
  display: flex;
  flex-direction: column;
  border-radius: 28px;
  background: rgba(255,255,255,.05);
  border: 1px solid rgba(255,255,255,.1);
  backdrop-filter: blur(24px);
  box-shadow: 0 30px 80px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.08);
  overflow: hidden;
  animation: fadeIn .6s ease both;
}

.chat-header {
  padding: 18px 24px;
  border-bottom: 1px solid rgba(255,255,255,.08);
  background: rgba(255,255,255,.03);
}

.brand { display: flex; align-items: center; gap: 12px; }

.logo {
  width: 42px; height: 42px; border-radius: 14px;
  display: grid; place-items: center;
  font-weight: 800; font-size: 14px; letter-spacing: .5px;
  background: linear-gradient(135deg, #7c9cff, #c084fc);
  box-shadow: 0 8px 20px rgba(192,132,252,.35);
}

.brand-name { font-weight: 650; font-size: 16px; }

.status {
  display: flex; align-items: center; gap: 6px;
  font-size: 12px; color: #9ca3c0; margin-top: 2px;
}

.dot-status {
  width: 8px; height: 8px; border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 10px #34d399;
}
.dot-status.busy {
  background: #facc15;
  box-shadow: 0 0 10px #facc15;
  animation: pulse 1.2s infinite ease-in-out;
}

.chat-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255,255,255,.15) transparent;
}

.row {
  display: flex;
  gap: 12px;
  align-items: flex-end;
  animation: rise .5s cubic-bezier(.2,.8,.2,1) both;
}
.row.me { flex-direction: row-reverse; }

.avatar {
  width: 36px; height: 36px; flex-shrink: 0;
  border-radius: 12px;
  display: grid; place-items: center;
  font-size: 12px; font-weight: 700;
}
.me-avatar { background: rgba(255,255,255,.12); }
.ai-avatar { background: linear-gradient(135deg, #7c9cff, #c084fc); }

.bubble {
  max-width: 82%;
  padding: 14px 18px;
  font-size: 15px;
  line-height: 1.7;
  border-radius: 20px;
}
.me .bubble {
  background: linear-gradient(135deg, #6d7cff, #a855f7);
  color: #fff;
  border-bottom-right-radius: 6px;
  box-shadow: 0 10px 25px rgba(109,124,255,.3);
}
.ai-bubble {
  background: rgba(255,255,255,.06);
  border: 1px solid rgba(255,255,255,.09);
  border-bottom-left-radius: 6px;
  width: min(82%, 560px);
}

.thinking { min-width: 240px; padding: 4px 0; }
.thinking-top {
  display: flex; align-items: center; justify-content: space-between;
  color: #c9d1ea; font-size: 14px;
}
.dots { display: inline-flex; gap: 4px; margin-left: 8px; }
.dots i {
  width: 6px; height: 6px; border-radius: 50%;
  background: #c4b5fd;
  animation: bounce 1.2s infinite ease-in-out;
}
.dots i:nth-child(2) { animation-delay: .15s; }
.dots i:nth-child(3) { animation-delay: .3s; }

.track {
  margin-top: 14px;
  height: 4px; border-radius: 4px;
  background: rgba(255,255,255,.08);
  overflow: hidden;
}
.fill {
  height: 100%;
  border-radius: 4px;
  background: linear-gradient(90deg, #7c9cff, #c084fc, #38bdf8);
  background-size: 200% 100%;
  animation: shimmer 2s linear infinite;
  box-shadow: 0 0 12px rgba(192,132,252,.6);
}
.hint { margin-top: 8px; font-size: 12px; color: #8b92b0; }

.intro { margin: 0 0 4px; color: #dfe4f5; }

.cards { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }

.card {
  padding: 14px 16px;
  border-radius: 16px;
  background: rgba(255,255,255,.05);
  border: 1px solid rgba(255,255,255,.08);
  opacity: 0;
  transform: translateY(10px);
  transition: opacity .5s ease, transform .5s ease, border-color .2s, background .2s;
}
.card.show { opacity: 1; transform: translateY(0); }
.card.show:hover {
  background: rgba(255,255,255,.09);
  border-color: rgba(192,132,252,.45);
}

.tag {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 11px;
  color: #d8b4fe;
  background: rgba(192,132,252,.14);
  border: 1px solid rgba(192,132,252,.3);
}
.card-title { margin-top: 8px; font-weight: 650; font-size: 15px; }
.card-desc { margin-top: 4px; font-size: 13.5px; color: #aab2cc; line-height: 1.6; }

.note {
  margin: 14px 0 0;
  font-size: 12.5px;
  color: #8b92b0;
  animation: rise .5s ease both;
}

.chat-footer {
  padding: 16px 24px 22px;
  border-top: 1px solid rgba(255,255,255,.08);
  background: rgba(255,255,255,.03);
}

.go {
  width: 100%;
  padding: 15px;
  border: none;
  border-radius: 16px;
  color: #fff;
  font-size: 16px;
  font-weight: 650;
  letter-spacing: .5px;
  cursor: pointer;
  background: linear-gradient(90deg, #6d7cff, #c084fc);
  background-size: 200% 100%;
  box-shadow: 0 12px 30px rgba(124,92,255,.35);
  transition: transform .15s ease, box-shadow .2s ease, filter .2s ease;
}
.go:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 16px 36px rgba(124,92,255,.5);
  filter: brightness(1.05);
}
.go:active:not(:disabled) { transform: translateY(0) scale(.99); }
.go:focus-visible { outline: 2px solid #c4b5fd; outline-offset: 3px; }
.go:disabled { opacity: .6; cursor: not-allowed; }

@keyframes rise {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes fadeIn {
  from { opacity: 0; transform: scale(.98); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes bounce {
  0%, 80%, 100% { transform: translateY(0); opacity: .4; }
  40% { transform: translateY(-5px); opacity: 1; }
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: .35; }
}
@keyframes shimmer {
  from { background-position: 0% 0; }
  to { background-position: 200% 0; }
}

@media (max-width: 480px) {
  .app { padding: 0; }
  .chat { height: 100vh; border-radius: 0; }
  .bubble, .ai-bubble { max-width: 92%; width: auto; }
}
`;(0,k.createRoot)(document.getElementById("root")).render(v.default.createElement(b));
