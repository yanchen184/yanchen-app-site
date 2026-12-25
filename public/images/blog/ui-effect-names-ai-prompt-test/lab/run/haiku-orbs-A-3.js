import{b as x}from"./c-57MNAJFG.js";import{a as d,b as p}from"./c-K5K75P3W.js";import{b as t}from"./c-427Z5ASM.js";var l=t(d(),1),c=t(x(),1);var r=t(d(),1),a=t(p(),1),m=`
*{box-sizing:border-box;margin:0;padding:0}
.app{
  min-height:100vh;display:flex;align-items:center;justify-content:center;padding:32px 16px;
  background:
    radial-gradient(900px 600px at 10% -10%, rgba(99,102,241,.35), transparent 60%),
    radial-gradient(800px 600px at 110% 110%, rgba(236,72,153,.25), transparent 60%),
    linear-gradient(160deg,#0b0d1a 0%,#111427 100%);
  font-family: "Segoe UI","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;
  color:#e6e8f2;
}
.card{
  width:100%;max-width:680px;height:min(720px,calc(100vh - 64px));
  display:flex;flex-direction:column;
  background:rgba(255,255,255,.04);
  border:1px solid rgba(255,255,255,.08);
  border-radius:24px;
  backdrop-filter:blur(24px);
  box-shadow:0 30px 80px -20px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.06);
  overflow:hidden;
  animation:cardIn .8s cubic-bezier(.2,.8,.2,1) both;
}
.header{
  display:flex;align-items:center;gap:14px;padding:20px 24px;
  border-bottom:1px solid rgba(255,255,255,.07);
}
.avatar{
  width:42px;height:42px;border-radius:14px;display:grid;place-items:center;
  background:linear-gradient(135deg,#6366f1,#ec4899);
  box-shadow:0 8px 24px -6px rgba(99,102,241,.7);
  font-weight:700;font-size:16px;letter-spacing:.5px;
}
.title{font-size:16px;font-weight:600}
.status{display:flex;align-items:center;gap:6px;font-size:12px;color:#9aa3c7;margin-top:3px}
.dot{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 10px #34d399}
.dot.busy{background:#fbbf24;box-shadow:0 0 10px #fbbf24;animation:pulse 1.2s ease-in-out infinite}

.messages{
  flex:1;overflow-y:auto;padding:28px 24px;display:flex;flex-direction:column;gap:22px;
  scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.15) transparent;
}
.row{display:flex;gap:12px;animation:fadeUp .6s cubic-bezier(.2,.8,.2,1) both}
.row.user{justify-content:flex-end}
.bubble{
  max-width:82%;padding:14px 18px;border-radius:18px;font-size:15px;line-height:1.7;
}
.bubble.user{
  background:linear-gradient(135deg,#6366f1,#7c3aed);
  color:#fff;border-bottom-right-radius:6px;
  box-shadow:0 10px 30px -10px rgba(99,102,241,.7);
}
.bubble.ai{
  background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);
  border-bottom-left-radius:6px;
}
.mini{
  width:30px;height:30px;border-radius:10px;flex:none;margin-top:2px;display:grid;place-items:center;
  background:linear-gradient(135deg,#6366f1,#ec4899);font-size:12px;font-weight:700;
}

.thinking{display:flex;flex-direction:column;gap:14px;min-width:260px}
.thinkText{
  font-size:14px;color:#b9c0e0;
  background:linear-gradient(90deg,#8b93b8 0%,#fff 50%,#8b93b8 100%);
  background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;
  animation:shimmer 2s linear infinite;
}
.dots{display:flex;gap:6px}
.dots span{
  width:7px;height:7px;border-radius:50%;background:#a5b4fc;
  animation:bounce 1.2s ease-in-out infinite;
}
.dots span:nth-child(2){animation-delay:.15s}
.dots span:nth-child(3){animation-delay:.3s}
.track{height:3px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden}
.fill{
  height:100%;transform-origin:left;transform:scaleX(0);
  background:linear-gradient(90deg,#6366f1,#ec4899,#f59e0b);
  animation:grow 5s linear forwards;
}

.answer p{margin-bottom:12px}
.answer p:last-child{margin-bottom:0}
.list{display:flex;flex-direction:column;gap:10px;margin:14px 0}
.item{
  display:flex;gap:12px;padding:12px 14px;border-radius:14px;
  background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.06);
  animation:fadeUp .6s cubic-bezier(.2,.8,.2,1) both;
  transition:transform .25s ease, background .25s ease;
}
.item:hover{transform:translateX(4px);background:rgba(255,255,255,.07)}
.idx{
  flex:none;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;
  font-size:12px;font-weight:700;color:#c7d2fe;background:rgba(99,102,241,.25);
}
.itemTitle{font-weight:600;font-size:14.5px}
.itemDesc{font-size:13px;color:#9aa3c7;margin-top:2px}
.tip{
  font-size:13px;color:#c4b5fd;padding:10px 14px;border-radius:12px;
  background:rgba(139,92,246,.12);border:1px solid rgba(139,92,246,.25);
}

.footer{
  padding:18px 24px 22px;border-top:1px solid rgba(255,255,255,.07);
  display:flex;align-items:center;justify-content:space-between;gap:16px;
}
.prompt{font-size:13px;color:#7d86a8}
.btn{
  position:relative;border:0;cursor:pointer;min-width:132px;height:46px;padding:0 26px;border-radius:14px;
  font-size:15px;font-weight:600;color:#fff;letter-spacing:.5px;
  background:linear-gradient(135deg,#6366f1,#8b5cf6 50%,#ec4899);
  background-size:200% 200%;
  box-shadow:0 12px 32px -10px rgba(139,92,246,.8), inset 0 1px 0 rgba(255,255,255,.25);
  transition:transform .2s ease, box-shadow .2s ease, filter .2s ease;
  animation:gradientMove 6s ease infinite;
}
.btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 16px 40px -10px rgba(139,92,246,.9), inset 0 1px 0 rgba(255,255,255,.25)}
.btn:active:not(:disabled){transform:translateY(0) scale(.98)}
.btn:focus-visible{outline:2px solid #c4b5fd;outline-offset:3px}
.btn:disabled{cursor:not-allowed;filter:saturate(.6) brightness(.85);animation:none;background:linear-gradient(135deg,#4338ca,#6d28d9)}
.btn.ghost{background:rgba(255,255,255,.08);box-shadow:none;animation:none;border:1px solid rgba(255,255,255,.14)}

@keyframes cardIn{from{opacity:0;transform:translateY(24px) scale(.98)}to{opacity:1;transform:none}}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes bounce{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-6px);opacity:1}}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes shimmer{from{background-position:100% 0}to{background-position:-100% 0}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes gradientMove{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
@media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;animation-iteration-count:1!important}}
`,f=[{t:"\u83EF\u5C71\u6587\u5275\u5712\u5340",d:"\u5C55\u89BD\u3001\u8A2D\u8A08\u5E02\u96C6\u8207\u5496\u5561\uFF0C\u9069\u5408\u4E0B\u5348\u6162\u6162\u901B\u3002"},{t:"\u5927\u7A3B\u57D5\u30FB\u8FEA\u5316\u8857",d:"\u8001\u8857\u6563\u6B65\u3001\u6D0B\u6A13\u8207\u5C0F\u5403\uFF0C\u508D\u665A\u53EF\u5230\u6CB3\u5CB8\u770B\u5915\u967D\u3002"},{t:"\u8C61\u5C71\u6B65\u9053",d:"\u7D04 30 \u5206\u9418\u7684\u767B\u968E\u8DEF\u7DDA\uFF0C\u5C71\u9802\u53EF\u4FEF\u77B0\u53F0\u5317 101 \u8207\u5E02\u5340\u591C\u666F\u3002"},{t:"\u58EB\u6797\u591C\u5E02",d:"\u7F8E\u98DF\u96C6\u4E2D\uFF0C\u5EFA\u8B70\u907F\u958B\u665A\u9593\u5C16\u5CF0\u6642\u6BB5\u524D\u5F80\u3002"}];function n(){let[e,o]=(0,r.useState)("idle");(0,r.useEffect)(()=>{if(e!=="thinking")return;let i=setTimeout(()=>o("done"),5e3);return()=>clearTimeout(i)},[e]);let b=()=>{o(e==="done"?"idle":"thinking")},g=e==="idle"?"\u958B\u59CB":e==="thinking"?"\u601D\u8003\u4E2D\u2026":"\u91CD\u65B0\u958B\u59CB";return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("style",{children:m}),(0,a.jsx)("div",{className:"app",children:(0,a.jsxs)("div",{className:"card",children:[(0,a.jsxs)("header",{className:"header",children:[(0,a.jsx)("div",{className:"avatar",children:"AI"}),(0,a.jsxs)("div",{children:[(0,a.jsx)("div",{className:"title",children:"\u65C5\u904A\u5C0F\u52A9\u624B"}),(0,a.jsxs)("div",{className:"status",children:[(0,a.jsx)("span",{className:`dot ${e==="thinking"?"busy":""}`}),e==="thinking"?"\u6B63\u5728\u601D\u8003":"\u7DDA\u4E0A"]})]})]}),(0,a.jsxs)("main",{className:"messages",children:[(0,a.jsx)("div",{className:"row user",children:(0,a.jsx)("div",{className:"bubble user",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"})}),e==="thinking"&&(0,a.jsxs)("div",{className:"row",children:[(0,a.jsx)("div",{className:"mini",children:"AI"}),(0,a.jsxs)("div",{className:"bubble ai thinking",children:[(0,a.jsx)("div",{className:"thinkText",children:"\u6B63\u5728\u70BA\u4F60\u641C\u5C0B\u53F0\u5317\u7684\u9031\u672B\u597D\u53BB\u8655\u2026"}),(0,a.jsxs)("div",{className:"dots",children:[(0,a.jsx)("span",{}),(0,a.jsx)("span",{}),(0,a.jsx)("span",{})]}),(0,a.jsx)("div",{className:"track",children:(0,a.jsx)("div",{className:"fill"})})]})]}),e==="done"&&(0,a.jsxs)("div",{className:"row",children:[(0,a.jsx)("div",{className:"mini",children:"AI"}),(0,a.jsxs)("div",{className:"bubble ai answer",children:[(0,a.jsx)("p",{children:"\u70BA\u4F60\u6574\u7406\u4E86\u9019\u500B\u9031\u672B\u5728\u53F0\u5317\u503C\u5F97\u53BB\u7684\u5E7E\u500B\u5730\u65B9\uFF1A"}),(0,a.jsx)("div",{className:"list",children:f.map((i,s)=>(0,a.jsxs)("div",{className:"item",style:{animationDelay:`${.15+s*.12}s`},children:[(0,a.jsx)("div",{className:"idx",children:s+1}),(0,a.jsxs)("div",{children:[(0,a.jsx)("div",{className:"itemTitle",children:i.t}),(0,a.jsx)("div",{className:"itemDesc",children:i.d})]})]},i.t))}),(0,a.jsx)("div",{className:"tip",children:"\u5C0F\u63D0\u9192\uFF1A\u9031\u672B\u4EBA\u6F6E\u8F03\u591A\uFF0C\u51FA\u767C\u524D\u5EFA\u8B70\u5148\u78BA\u8A8D\u5404\u5834\u9928\u7684\u6700\u65B0\u71DF\u696D\u6642\u9593\u8207\u6D3B\u52D5\u8CC7\u8A0A\u3002"})]})]})]}),(0,a.jsxs)("footer",{className:"footer",children:[(0,a.jsxs)("span",{className:"prompt",children:[e==="idle"&&"\u6E96\u5099\u597D\u5F8C\u6309\u4E0B\u958B\u59CB",e==="thinking"&&"AI \u6B63\u5728\u8655\u7406\u4F60\u7684\u9700\u6C42",e==="done"&&"\u5DF2\u5B8C\u6210\uFF0C\u53EF\u4EE5\u91CD\u65B0\u958B\u59CB"]}),(0,a.jsx)("button",{"data-testid":"go",className:`btn ${e==="done"?"ghost":""}`,onClick:b,disabled:e==="thinking",children:g})]})]})})]})}(0,c.createRoot)(document.getElementById("root")).render(l.default.createElement(n));
