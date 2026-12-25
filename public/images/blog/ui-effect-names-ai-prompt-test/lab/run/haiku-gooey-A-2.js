import{b as B}from"./c-57MNAJFG.js";import{a as h,b as k}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var z=n(h(),1),N=n(B(),1);var t=n(h(),1),e=n(k(),1);function y(){return(0,e.jsxs)("svg",{viewBox:"0 0 24 24",width:"22",height:"22",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,e.jsx)("path",{d:"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"}),(0,e.jsx)("path",{d:"M14 3v5h5"}),(0,e.jsx)("path",{d:"M12 12v6M9 15h6"})]})}function w(){return(0,e.jsxs)("svg",{viewBox:"0 0 24 24",width:"22",height:"22",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,e.jsx)("rect",{x:"3",y:"3",width:"18",height:"18",rx:"4"}),(0,e.jsx)("circle",{cx:"8.5",cy:"8.5",r:"1.6"}),(0,e.jsx)("path",{d:"m21 15-5-5L5 21"})]})}function I(){return(0,e.jsx)("svg",{viewBox:"0 0 24 24",width:"22",height:"22",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"})})}function E(){return(0,e.jsx)("svg",{viewBox:"0 0 24 24",width:"26",height:"26",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"})})}var v=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",Icon:y},{key:"image",label:"\u52A0\u5165\u5716\u7247",Icon:w},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",Icon:I}],M={file:y,image:w,folder:I},T=`
*{box-sizing:border-box}
body{margin:0;background:#0b0d18}

.page{
  min-height:100vh;padding:72px 40px 180px;
  font-family:"Segoe UI",system-ui,-apple-system,sans-serif;color:#e5e7eb;
  background:
    radial-gradient(1000px 560px at 8% -10%,rgba(99,102,241,.28),transparent 60%),
    radial-gradient(900px 520px at 110% 8%,rgba(236,72,153,.18),transparent 60%),
    #0b0d18;
}
.hero{max-width:960px;margin:0 auto 40px}
.hero h1{
  margin:0 0 8px;font-size:40px;font-weight:700;letter-spacing:-.02em;
  background:linear-gradient(90deg,#c7d2fe,#f5d0fe 60%,#fbcfe8);
  -webkit-background-clip:text;background-clip:text;color:transparent;
}
.hero p{margin:0;color:#94a3b8}

.grid{
  max-width:960px;margin:0 auto;display:grid;gap:16px;
  grid-template-columns:repeat(auto-fill,minmax(200px,1fr));
}
.empty{
  grid-column:1/-1;text-align:center;padding:64px 0;color:#64748b;
  border:1px dashed rgba(148,163,184,.25);border-radius:20px;
}
.card{
  display:flex;align-items:center;gap:12px;min-width:0;padding:16px;border-radius:18px;
  background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);
  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
  animation:cardIn .5s cubic-bezier(.2,.8,.2,1) both;
}
.card-icon{
  flex:none;width:38px;height:38px;border-radius:12px;color:#fff;
  display:grid;place-items:center;
}
.card-icon.file{background:linear-gradient(135deg,#3b82f6,#06b6d4)}
.card-icon.image{background:linear-gradient(135deg,#f59e0b,#ec4899)}
.card-icon.folder{background:linear-gradient(135deg,#8b5cf6,#6366f1)}
.card-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}

/* Backdrop */
.backdrop{
  position:fixed;inset:0;z-index:40;
  background:rgba(5,6,15,.45);
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
  opacity:0;pointer-events:none;transition:opacity .4s ease;
}
.backdrop.open{opacity:1;pointer-events:auto}

/* FAB root */
.fab-root{position:fixed;right:32px;bottom:32px;width:64px;height:64px;z-index:50}

/* Main button */
.fab-main{
  position:relative;width:64px;height:64px;border:0;border-radius:50%;cursor:pointer;
  display:grid;place-items:center;color:#fff;outline:none;
  background:linear-gradient(135deg,#6366f1 0%,#a855f7 55%,#ec4899 100%);
  box-shadow:0 12px 32px -6px rgba(168,85,247,.65),0 4px 10px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.35);
  transition:transform .45s cubic-bezier(.34,1.56,.64,1),box-shadow .35s ease,background .35s ease;
}
.fab-main:hover{
  transform:scale(1.06);
  box-shadow:0 16px 40px -6px rgba(168,85,247,.8),0 6px 14px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.4);
}
.fab-main:active{transform:scale(.92)}
.fab-main:focus-visible{box-shadow:0 0 0 3px rgba(255,255,255,.7),0 12px 32px -6px rgba(168,85,247,.65)}
.fab-main::before{
  content:"";position:absolute;inset:-6px;border-radius:50%;pointer-events:none;
  border:2px solid rgba(168,85,247,.55);
  animation:ping 2.4s cubic-bezier(0,0,.2,1) infinite;
}
.fab-main[aria-expanded="true"]{
  background:linear-gradient(135deg,#1e1b4b,#3730a3);
}
.fab-main[aria-expanded="true"]::before{display:none}
.fab-main .plus{display:grid;transition:transform .55s cubic-bezier(.34,1.56,.64,1)}
.fab-main[aria-expanded="true"] .plus{transform:rotate(135deg)}

/* Action items */
.fab-item{
  position:absolute;right:6px;
  bottom:calc((var(--i) + 1) * 70px + 6px);
  display:flex;align-items:center;gap:14px;
  opacity:0;visibility:hidden;pointer-events:none;
  transform:translate3d(0,28px,0) scale(.5);
  transition:
    transform .45s cubic-bezier(.34,1.56,.64,1) calc(var(--r) * 45ms),
    opacity .25s ease calc(var(--r) * 45ms),
    visibility 0s linear .5s;
}
.fab-item.open{
  opacity:1;visibility:visible;pointer-events:auto;transform:none;
  transition:
    transform .55s cubic-bezier(.34,1.56,.64,1) calc(var(--i) * 70ms),
    opacity .3s ease calc(var(--i) * 70ms),
    visibility 0s;
}
.fab-label{
  padding:8px 14px;border-radius:999px;font-size:14px;font-weight:500;white-space:nowrap;
  color:#f1f5f9;background:rgba(15,17,30,.6);
  border:1px solid rgba(255,255,255,.12);
  backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);
  box-shadow:0 8px 20px rgba(0,0,0,.25);
}
.fab-action{
  flex:none;width:52px;height:52px;border-radius:50%;cursor:pointer;outline:none;
  display:grid;place-items:center;color:#fff;
  border:1px solid rgba(255,255,255,.2);
  background:linear-gradient(145deg,rgba(255,255,255,.22),rgba(255,255,255,.06));
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  box-shadow:0 10px 24px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.3);
  transition:transform .25s ease,background .25s ease,box-shadow .25s ease;
}
.fab-action:hover{
  transform:scale(1.1);
  background:linear-gradient(145deg,rgba(255,255,255,.35),rgba(255,255,255,.1));
  box-shadow:0 14px 30px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.4);
}
.fab-action:active{transform:scale(.95)}
.fab-action:focus-visible{box-shadow:0 0 0 3px rgba(196,181,253,.85)}

/* Toast */
.toast{
  position:fixed;top:24px;left:50%;z-index:60;
  padding:10px 18px;border-radius:14px;font-size:14px;color:#e2e8f0;
  background:rgba(15,17,30,.8);border:1px solid rgba(255,255,255,.1);
  backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);
  box-shadow:0 12px 30px rgba(0,0,0,.35);
  animation:toastIn .4s cubic-bezier(.2,.8,.2,1) both;
}

@keyframes ping{
  0%{transform:scale(.95);opacity:.9}
  75%,100%{transform:scale(1.45);opacity:0}
}
@keyframes cardIn{
  from{opacity:0;transform:translateY(12px) scale(.97)}
  to{opacity:1;transform:none}
}
@keyframes toastIn{
  from{opacity:0;transform:translate(-50%,-12px)}
  to{opacity:1;transform:translate(-50%,0)}
}
@media (prefers-reduced-motion: reduce){
  *{animation:none!important;transition-duration:.01ms!important}
}
`;function g(){let[i,s]=(0,t.useState)(!1),[x,C]=(0,t.useState)([]),[p,m]=(0,t.useState)(null),u=(0,t.useRef)(null),c=(0,t.useRef)(0),l=(0,t.useRef)(null),b=(0,t.useCallback)(a=>{m({msg:a,id:Date.now()}),clearTimeout(l.current),l.current=setTimeout(()=>m(null),2200)},[]),f=(0,t.useCallback)((a,r)=>{let o=++c.current;C(d=>[{id:o,type:a,name:r},...d])},[]);(0,t.useEffect)(()=>{if(!i)return;let a=r=>r.key==="Escape"&&s(!1);return window.addEventListener("keydown",a),()=>window.removeEventListener("keydown",a)},[i]),(0,t.useEffect)(()=>()=>clearTimeout(l.current),[]);let L=a=>{if(s(!1),a==="file"){let r=`\u672A\u547D\u540D\u6A94\u6848 ${c.current+1}.txt`;f("file",r),b(`\u5DF2\u5EFA\u7ACB\u300C${r}\u300D`)}else if(a==="folder"){let r=`\u65B0\u8CC7\u6599\u593E ${c.current+1}`;f("folder",r),b(`\u5DF2\u5EFA\u7ACB\u300C${r}\u300D`)}else a==="image"&&u.current?.click()},$=a=>{let r=Array.from(a.target.files||[]);r.forEach(o=>f("image",o.name)),r.length&&b(`\u5DF2\u52A0\u5165 ${r.length} \u5F35\u5716\u7247`),a.target.value=""};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:T}),(0,e.jsxs)("div",{className:"page",children:[(0,e.jsxs)("header",{className:"hero",children:[(0,e.jsx)("h1",{children:"\u6A94\u6848\u5DE5\u4F5C\u5340"}),(0,e.jsx)("p",{children:"\u9EDE\u53F3\u4E0B\u89D2\u7684\u300C\uFF0B\u300D\u5C55\u958B\u52D5\u4F5C\u9078\u55AE"})]}),(0,e.jsx)("section",{className:"grid",children:x.length===0?(0,e.jsx)("div",{className:"empty",children:"\u5C1A\u7121\u9805\u76EE\uFF0C\u5F9E\u53F3\u4E0B\u89D2\u958B\u59CB\u65B0\u589E\u5427"}):x.map(a=>{let r=M[a.type];return(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("span",{className:`card-icon ${a.type}`,children:(0,e.jsx)(r,{})}),(0,e.jsx)("span",{className:"card-name",title:a.name,children:a.name})]},a.id)})})]}),(0,e.jsx)("div",{className:`backdrop ${i?"open":""}`,onClick:()=>s(!1)}),(0,e.jsxs)("div",{className:"fab-root",children:[v.map(({key:a,label:r,Icon:o},d)=>(0,e.jsxs)("div",{className:`fab-item ${i?"open":""}`,style:{"--i":d,"--r":v.length-1-d},children:[(0,e.jsx)("span",{className:"fab-label",children:r}),(0,e.jsx)("button",{type:"button",className:"fab-action","aria-label":r,"data-testid":`action-${a}`,tabIndex:i?0:-1,onClick:()=>L(a),children:(0,e.jsx)(o,{})})]},a)),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"fab-main","aria-expanded":i,"aria-label":i?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE",onClick:()=>s(a=>!a),children:(0,e.jsx)("span",{className:"plus",children:(0,e.jsx)(E,{})})})]}),(0,e.jsx)("input",{ref:u,type:"file",accept:"image/*",multiple:!0,hidden:!0,onChange:$}),p&&(0,e.jsx)("div",{className:"toast",role:"status",children:p.msg},p.id)]})}(0,N.createRoot)(document.getElementById("root")).render(z.default.createElement(g));
