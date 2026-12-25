import{b as N}from"./c-57MNAJFG.js";import{a as u,b as h}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var v=o(u(),1),w=o(N(),1);var e=o(u(),1),a=o(h(),1),l=5e3,z=[{icon:"\u{1F3A8}",title:"\u83EF\u5C71\u6587\u5275\u5712\u5340",tag:"\u85DD\u6587",desc:"\u9031\u672B\u5E38\u6709\u5E02\u96C6\u8207\u5C55\u89BD\uFF0C\u9069\u5408\u6162\u6162\u901B\u3001\u62CD\u7167\u6253\u5361\uFF0C\u4E5F\u6709\u4E0D\u5C11\u7279\u8272\u5496\u5561\u9928\u3002"},{icon:"\u{1F33F}",title:"\u967D\u660E\u5C71\u570B\u5BB6\u516C\u5712",tag:"\u6236\u5916",desc:"\u5EFA\u8B70\u6E05\u6668\u6216\u508D\u665A\u524D\u5F80\u8CDE\u666F\uFF0C\u642D\u914D\u4E00\u6BB5\u8F15\u9B06\u6B65\u9053\uFF0C\u7A7A\u6C23\u6E05\u723D\u3001\u8996\u91CE\u958B\u95CA\u3002"},{icon:"\u{1F35C}",title:"\u5BE7\u590F\u591C\u5E02\u8207\u5927\u7A3B\u57D5",tag:"\u7F8E\u98DF",desc:"\u508D\u665A\u5F8C\u6563\u6B65\u6700\u6709\u6C23\u6C1B\uFF0C\u5F9E\u8001\u8857\u5DF7\u5F04\u901B\u5230\u591C\u5E02\u5C0F\u5403\uFF0C\u9069\u5408\u4E00\u8DEF\u6162\u6162\u5403\u3002"},{icon:"\u{1F3AD}",title:"\u8868\u6F14\u85DD\u8853\u5834\u9928",tag:"\u8868\u6F14",desc:"\u9031\u672B\u5E38\u6709\u97F3\u6A02\u6703\u8207\u821E\u53F0\u5287\uFF0C\u51FA\u767C\u524D\u5EFA\u8B70\u5148\u67E5\u8A62\u7576\u9031\u7BC0\u76EE\u8868\u8207\u552E\u7968\u8CC7\u8A0A\u3002"}],A=`
*{box-sizing:border-box}
.app{
  min-height:100vh;display:flex;align-items:center;justify-content:center;padding:32px 16px;
  background:
    radial-gradient(900px 600px at 10% -10%, rgba(99,102,241,.35), transparent 60%),
    radial-gradient(800px 600px at 110% 110%, rgba(168,85,247,.28), transparent 60%),
    #07080f;
  font-family:"Segoe UI","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif;
  color:#e5e7eb;
}
.card{
  width:100%;max-width:760px;height:min(720px,88vh);display:flex;flex-direction:column;
  border-radius:28px;overflow:hidden;
  background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));
  border:1px solid rgba(255,255,255,.1);
  backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);
  box-shadow:0 30px 80px -20px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.06);
}
.header{display:flex;align-items:center;gap:12px;padding:18px 24px;border-bottom:1px solid rgba(255,255,255,.07)}
.title{font-weight:600;font-size:16px;letter-spacing:.2px}
.subtitle{font-size:12px;color:#9ca3af;margin-top:2px}
.status{margin-left:auto;display:flex;align-items:center;gap:8px;font-size:12px;color:#9ca3af}
.dot{width:8px;height:8px;border-radius:50%;background:#34d399;box-shadow:0 0 12px #34d399}
.dot.busy{background:#fbbf24;box-shadow:0 0 12px #fbbf24;animation:pulse 1.2s ease-in-out infinite}
.thread{flex:1;overflow-y:auto;padding:24px;display:flex;flex-direction:column;gap:20px;scroll-behavior:smooth}
.thread::-webkit-scrollbar{width:6px}
.thread::-webkit-scrollbar-thumb{background:rgba(255,255,255,.12);border-radius:99px}
.row{display:flex;gap:12px;align-items:flex-start;animation:fadeUp .5s cubic-bezier(.2,.7,.2,1) both}
.row.me{flex-direction:row-reverse}
.avatar{
  width:34px;height:34px;flex:none;border-radius:50%;display:grid;place-items:center;
  font-size:12px;font-weight:700;color:#fff;
  background:linear-gradient(135deg,#22d3ee,#6366f1);
  box-shadow:0 6px 20px -6px rgba(99,102,241,.8);
}
.avatar.me{background:linear-gradient(135deg,#f472b6,#a855f7);box-shadow:0 6px 20px -6px rgba(244,114,182,.7)}
.bubble{
  max-width:82%;padding:14px 18px;border-radius:20px;line-height:1.7;font-size:15px;
  background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);
}
.bubble.me{
  background:linear-gradient(135deg,#6366f1,#a855f7);border-color:transparent;color:#fff;
  border-top-right-radius:6px;box-shadow:0 10px 30px -12px rgba(168,85,247,.7);
}
.bubble.ai{border-top-left-radius:6px}
.thinking{display:flex;align-items:center;gap:14px}
.dots{display:flex;align-items:center}
.dots span{
  display:inline-block;width:7px;height:7px;margin-right:5px;border-radius:50%;
  background:#a5b4fc;animation:bounce 1.2s infinite ease-in-out;
}
.dots span:nth-child(2){animation-delay:.15s}
.dots span:nth-child(3){animation-delay:.3s;margin-right:0}
.shimmer{
  font-size:14px;font-weight:500;color:transparent;
  background:linear-gradient(90deg,#9ca3af 0%,#fff 50%,#9ca3af 100%);
  background-size:200% auto;-webkit-background-clip:text;background-clip:text;
  animation:shine 2s linear infinite;
}
.count{margin-left:auto;font-variant-numeric:tabular-nums;font-size:12px;color:#c4b5fd}
.bar{margin-top:12px;height:4px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}
.bar>i{
  display:block;height:100%;border-radius:inherit;
  background:linear-gradient(90deg,#22d3ee,#818cf8,#c084fc);
}
.answer p{margin:0 0 4px}
.item{
  display:flex;gap:14px;padding:14px;margin-top:10px;border-radius:16px;
  background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);
  animation:fadeUp .5s both;transition:transform .25s, background .25s;
}
.item:hover{transform:translateY(-2px);background:rgba(255,255,255,.08)}
.emoji{
  font-size:22px;width:44px;height:44px;flex:none;display:grid;place-items:center;
  border-radius:14px;background:rgba(255,255,255,.06);
}
.item-body{flex:1;min-width:0}
.item h4{margin:0;font-size:15px;font-weight:600;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.tag{font-size:11px;padding:2px 8px;border-radius:99px;background:rgba(129,140,248,.18);color:#c7d2fe;font-weight:500}
.item p{margin:4px 0 0;font-size:13px;color:#9ca3af;line-height:1.6}
.note{font-size:12px;color:#6b7280;margin-top:14px !important}
.footer{padding:18px 24px;border-top:1px solid rgba(255,255,255,.07);display:flex;align-items:center;gap:12px}
.hint{margin-right:auto;font-size:13px;color:#6b7280}
.go{
  position:relative;border:0;cursor:pointer;padding:12px 30px;border-radius:14px;
  font-size:15px;font-weight:600;color:#fff;letter-spacing:.5px;
  background:linear-gradient(135deg,#6366f1,#a855f7 60%,#ec4899);
  box-shadow:0 12px 30px -10px rgba(168,85,247,.9);
  transition:transform .2s, box-shadow .2s, opacity .2s;
  margin-left:auto;
}
.go:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 18px 40px -10px rgba(168,85,247,1)}
.go:active:not(:disabled){transform:translateY(0) scale(.98)}
.go:disabled{opacity:.55;cursor:not-allowed}
.go:focus-visible{outline:2px solid #c4b5fd;outline-offset:3px}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes bounce{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-6px);opacity:1}}
@keyframes shine{to{background-position:200% center}}
@keyframes pulse{50%{opacity:.4}}
@media (prefers-reduced-motion:reduce){*{animation:none !important;transition:none !important}}
`;function c(){let[t,b]=(0,e.useState)("idle"),[g,s]=(0,e.useState)(0),r=(0,e.useRef)(0),d=(0,e.useRef)(0),m=(0,e.useRef)(0),x=(0,e.useRef)(null);(0,e.useEffect)(()=>()=>{cancelAnimationFrame(r.current),clearTimeout(d.current)},[]),(0,e.useEffect)(()=>{x.current?.scrollIntoView({behavior:"smooth",block:"end"})},[t]);let y=()=>{cancelAnimationFrame(r.current),clearTimeout(d.current),b("thinking"),s(0),m.current=performance.now();let i=p=>{let f=Math.min((p-m.current)/l,1);s(f),f<1&&(r.current=requestAnimationFrame(i))};r.current=requestAnimationFrame(i),d.current=setTimeout(()=>{cancelAnimationFrame(r.current),s(1),b("done")},l)},n=t==="thinking",k=((1-g)*l/1e3).toFixed(1);return(0,a.jsxs)("div",{className:"app",children:[(0,a.jsx)("style",{children:A}),(0,a.jsxs)("main",{className:"card",children:[(0,a.jsxs)("header",{className:"header",children:[(0,a.jsx)("div",{className:"avatar",children:"AI"}),(0,a.jsxs)("div",{children:[(0,a.jsx)("div",{className:"title",children:"\u53F0\u5317\u751F\u6D3B\u52A9\u7406"}),(0,a.jsx)("div",{className:"subtitle",children:"\u70BA\u4F60\u6311\u9078\u9031\u672B\u6700\u503C\u5F97\u53BB\u7684\u5730\u65B9"})]}),(0,a.jsxs)("div",{className:"status",children:[(0,a.jsx)("span",{className:`dot ${n?"busy":""}`}),n?"\u601D\u8003\u4E2D":t==="done"?"\u5DF2\u56DE\u8986":"\u5F85\u547D"]})]}),(0,a.jsxs)("section",{className:"thread",children:[(0,a.jsxs)("div",{className:"row me",children:[(0,a.jsx)("div",{className:"avatar me",children:"\u6211"}),(0,a.jsx)("div",{className:"bubble me",children:"\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5"})]}),t==="thinking"&&(0,a.jsxs)("div",{className:"row",children:[(0,a.jsx)("div",{className:"avatar",children:"AI"}),(0,a.jsxs)("div",{className:"bubble ai",style:{minWidth:260},children:[(0,a.jsxs)("div",{className:"thinking",children:[(0,a.jsxs)("div",{className:"dots",children:[(0,a.jsx)("span",{}),(0,a.jsx)("span",{}),(0,a.jsx)("span",{})]}),(0,a.jsx)("span",{className:"shimmer",children:"\u6B63\u5728\u601D\u8003\u2026"}),(0,a.jsxs)("span",{className:"count",children:[k,"s"]})]}),(0,a.jsx)("div",{className:"bar",children:(0,a.jsx)("i",{style:{width:`${g*100}%`}})})]})]}),t==="done"&&(0,a.jsxs)("div",{className:"row",children:[(0,a.jsx)("div",{className:"avatar",children:"AI"}),(0,a.jsxs)("div",{className:"bubble ai answer",children:[(0,a.jsx)("p",{children:"\u9031\u672B\u5728\u53F0\u5317\u53EF\u4EE5\u9019\u6A23\u5B89\u6392\uFF0C\u517C\u9867\u6587\u9752\u3001\u6236\u5916\u8207\u7F8E\u98DF\uFF1A"}),z.map((i,p)=>(0,a.jsxs)("div",{className:"item",style:{animationDelay:`${.15+p*.12}s`},children:[(0,a.jsx)("div",{className:"emoji",children:i.icon}),(0,a.jsxs)("div",{className:"item-body",children:[(0,a.jsxs)("h4",{children:[i.title,(0,a.jsx)("span",{className:"tag",children:i.tag})]}),(0,a.jsx)("p",{children:i.desc})]})]},i.title)),(0,a.jsx)("p",{className:"note",children:"\u6D3B\u52D5\u65E5\u671F\u8207\u7968\u52D9\u8CC7\u8A0A\u8ACB\u4EE5\u5404\u5834\u9928\u5B98\u65B9\u7DB2\u7AD9\u70BA\u6E96\u3002"})]})]}),(0,a.jsx)("div",{ref:x})]}),(0,a.jsxs)("footer",{className:"footer",children:[(0,a.jsx)("span",{className:"hint",children:t==="idle"?"\u6309\u4E0B\u958B\u59CB\uFF0CAI \u5C07\u70BA\u4F60\u6574\u7406\u63A8\u85A6":""}),(0,a.jsx)("button",{"data-testid":"go",className:"go",onClick:y,disabled:n,children:t==="done"?"\u91CD\u65B0\u601D\u8003":n?"\u601D\u8003\u4E2D\u2026":"\u958B\u59CB"})]})]})]})}(0,w.createRoot)(document.getElementById("root")).render(v.default.createElement(c));
