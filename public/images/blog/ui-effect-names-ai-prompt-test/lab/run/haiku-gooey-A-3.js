import{b as M}from"./c-57MNAJFG.js";import{a as g,b as m}from"./c-K5K75P3W.js";import{b as p}from"./c-427Z5ASM.js";var v=p(g(),1),k=p(M(),1);var t=p(g(),1),e=p(m(),1),u=124,h=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",angle:180,color:"#60a5fa"},{key:"image",label:"\u52A0\u5165\u5716\u7247",angle:135,color:"#f472b6"},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",angle:90,color:"#fbbf24"}],y={file:(0,e.jsxs)("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"}),(0,e.jsx)("path",{d:"M14 3v5h5"}),(0,e.jsx)("path",{d:"M12 11v6M9 14h6"})]}),image:(0,e.jsxs)("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("rect",{x:"3",y:"4",width:"18",height:"16",rx:"3"}),(0,e.jsx)("circle",{cx:"9",cy:"10",r:"2"}),(0,e.jsx)("path",{d:"m21 16-5-5-8 8"})]}),folder:(0,e.jsxs)("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}),(0,e.jsx)("path",{d:"M12 11v5M9.5 13.5h5"})]})},C={file:"\u6A94\u6848",image:"\u5716\u7247",folder:"\u8CC7\u6599\u593E"},E={file:"#60a5fa",image:"#f472b6",folder:"#fbbf24"},R=()=>Math.random().toString(36).slice(2)+Date.now().toString(36),O=`
.app{position:fixed;inset:0;overflow:auto;color:#e5e7eb;font-family:"Segoe UI",system-ui,-apple-system,sans-serif;
  background:radial-gradient(1200px 600px at 85% -10%,#1e1b4b 0%,transparent 60%),
             radial-gradient(900px 600px at -10% 110%,#0c4a6e 0%,transparent 55%),#070912;}
.orb{position:absolute;border-radius:50%;filter:blur(70px);opacity:.5;pointer-events:none;animation:drift 14s ease-in-out infinite alternate}
.orb-a{width:360px;height:360px;background:#7c3aed;top:-80px;left:-80px}
.orb-b{width:300px;height:300px;background:#0ea5e9;bottom:-60px;right:10%;animation-delay:-5s}
@keyframes drift{from{transform:translate(0,0)}to{transform:translate(40px,30px)}}

.hero{position:relative;max-width:760px;margin:0 auto;padding:72px 28px 24px}
.eyebrow{font-size:11px;letter-spacing:.3em;color:#a5b4fc}
.hero h1{margin:10px 0 6px;font-size:40px;font-weight:700;letter-spacing:-.02em;
  background:linear-gradient(90deg,#fff,#c4b5fd 60%,#7dd3fc);-webkit-background-clip:text;background-clip:text;color:transparent}
.hero p{margin:0;color:#94a3b8;font-size:15px}

.board{position:relative;max-width:760px;margin:0 auto;padding:12px 28px 220px}
.empty{border:1px dashed rgba(148,163,184,.35);border-radius:20px;padding:56px 20px;text-align:center;color:#64748b;font-size:14px}
.grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
.card{position:relative;background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.02));
  border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:14px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
  animation:cardIn .5s cubic-bezier(.2,.8,.2,1) both}
@keyframes cardIn{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:none}}
.card-thumb{height:96px;border-radius:12px;display:grid;place-items:center;margin-bottom:10px;overflow:hidden;background:rgba(0,0,0,.25)}
.card-thumb img{width:100%;height:100%;object-fit:cover}
.card-thumb svg{width:34px;height:34px}
.card-name{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#e2e8f0}
.card-type{font-size:11px;color:#64748b;margin-top:2px}
.card-del{position:absolute;top:8px;right:8px;width:24px;height:24px;border-radius:50%;border:0;cursor:pointer;
  background:rgba(15,23,42,.75);color:#cbd5e1;opacity:0;transition:opacity .2s,background .2s,color .2s;font-size:13px;line-height:24px;padding:0}
.card:hover .card-del,.card-del:focus-visible{opacity:1}
.card-del:hover{background:#ef4444;color:#fff}

.scrim{position:fixed;inset:0;z-index:40;background:rgba(3,5,12,.45);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);
  opacity:0;pointer-events:none;transition:opacity .4s ease}
.scrim.show{opacity:1;pointer-events:auto}

.fab-wrap{position:fixed;right:32px;bottom:32px;width:64px;height:64px;z-index:50}
.fab{position:absolute;inset:0;border-radius:50%;border:1px solid rgba(255,255,255,.28);cursor:pointer;color:#fff;
  background:linear-gradient(140deg,#8b5cf6,#3b82f6);
  box-shadow:0 10px 30px -8px rgba(99,102,241,.8),inset 0 1px 0 rgba(255,255,255,.35);
  display:grid;place-items:center;padding:0;outline:none;
  transition:transform .4s cubic-bezier(.34,1.56,.64,1),box-shadow .3s ease}
.fab:hover{box-shadow:0 14px 38px -6px rgba(139,92,246,.95),inset 0 1px 0 rgba(255,255,255,.35)}
.fab:active{transform:scale(.92)}
.fab:focus-visible{box-shadow:0 0 0 3px rgba(196,181,253,.8)}
.fab::before{content:"";position:absolute;inset:-6px;border-radius:50%;border:2px solid rgba(139,92,246,.5);animation:pulse 2.4s ease-out infinite}
.fab-wrap.open .fab::before{animation:none;opacity:0}
@keyframes pulse{0%{transform:scale(.9);opacity:.8}100%{transform:scale(1.35);opacity:0}}

.plus{position:relative;width:24px;height:24px;transition:transform .55s cubic-bezier(.34,1.56,.64,1)}
.plus span{position:absolute;left:50%;top:50%;background:#fff;border-radius:2px;transform:translate(-50%,-50%)}
.plus span:first-child{width:22px;height:2.4px}
.plus span:last-child{width:2.4px;height:22px}
.fab-wrap.open .plus{transform:rotate(135deg)}

.action{position:absolute;left:6px;top:6px;width:52px;height:52px;border-radius:50%;padding:0;cursor:pointer;
  display:grid;place-items:center;color:var(--c);outline:none;
  border:1px solid rgba(255,255,255,.22);
  background:linear-gradient(145deg,rgba(255,255,255,.2),rgba(255,255,255,.04)),rgba(15,23,42,.6);
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  box-shadow:0 10px 24px -8px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.3);
  transform:translate(0,0) scale(.3);opacity:0;pointer-events:none;
  transition:transform .5s cubic-bezier(.34,1.56,.64,1),opacity .3s ease,box-shadow .25s ease}
.action svg{width:22px;height:22px}
.fab-wrap.open .action{transform:translate(var(--dx),var(--dy)) scale(1);opacity:1;pointer-events:auto}
.fab-wrap.open .action:hover{transform:translate(var(--dx),var(--dy)) scale(1.1);
  box-shadow:0 0 0 4px rgba(255,255,255,.06),0 0 26px -2px var(--c),inset 0 1px 0 rgba(255,255,255,.3)}
.fab-wrap.open .action:focus-visible{box-shadow:0 0 0 3px var(--c),inset 0 1px 0 rgba(255,255,255,.3)}

.tip{position:absolute;right:calc(100% + 12px);top:50%;white-space:nowrap;font-size:12px;letter-spacing:.02em;
  padding:6px 12px;border-radius:999px;color:#e2e8f0;background:rgba(15,23,42,.85);
  border:1px solid rgba(255,255,255,.12);pointer-events:none;
  opacity:0;transform:translateY(-50%) translateX(6px);transition:opacity .25s ease,transform .25s ease}
.action:hover .tip,.action:focus-visible .tip{opacity:1;transform:translateY(-50%)}

@media (prefers-reduced-motion: reduce){
  *,*::before,*::after{animation:none!important;transition-duration:.01ms!important}
}
`;function b(){let[o,i]=(0,t.useState)(!1),[d,f]=(0,t.useState)([]),l=(0,t.useRef)({file:0,folder:0}),x=(0,t.useRef)(null);(0,t.useEffect)(()=>{let a=r=>{r.key==="Escape"&&i(!1)};return window.addEventListener("keydown",a),()=>window.removeEventListener("keydown",a)},[]),(0,t.useEffect)(()=>()=>{d.forEach(a=>a.url&&URL.revokeObjectURL(a.url))},[d]);let c=a=>f(r=>[{id:R(),...a},...r]),w=a=>f(r=>{let n=r.find(s=>s.id===a);return n?.url&&URL.revokeObjectURL(n.url),r.filter(s=>s.id!==a)}),N=a=>{a==="file"?(l.current.file+=1,c({type:"file",name:`\u672A\u547D\u540D\u6A94\u6848 ${l.current.file}.txt`}),i(!1)):a==="folder"?(l.current.folder+=1,c({type:"folder",name:`\u65B0\u8CC7\u6599\u593E ${l.current.folder}`}),i(!1)):a==="image"&&(x.current?.click(),i(!1))},L=a=>{Array.from(a.target.files||[]).forEach(r=>c({type:"image",name:r.name,url:URL.createObjectURL(r)})),a.target.value=""};return(0,e.jsxs)("div",{className:"app",children:[(0,e.jsx)("style",{children:O}),(0,e.jsx)("div",{className:"orb orb-a"}),(0,e.jsx)("div",{className:"orb orb-b"}),(0,e.jsxs)("header",{className:"hero",children:[(0,e.jsx)("span",{className:"eyebrow",children:"WORKSPACE"}),(0,e.jsx)("h1",{children:"\u6211\u7684\u5DE5\u4F5C\u5340"}),(0,e.jsx)("p",{children:"\u9EDE\u53F3\u4E0B\u89D2\u7684 \uFF0B \u5C55\u958B\u52D5\u4F5C"})]}),(0,e.jsx)("main",{className:"board",children:d.length===0?(0,e.jsx)("div",{className:"empty",children:"\u5C1A\u7121\u9805\u76EE\uFF0C\u5F9E\u53F3\u4E0B\u89D2\u958B\u59CB\u5EFA\u7ACB\u5427"}):(0,e.jsx)("ul",{className:"grid",children:d.map(a=>(0,e.jsxs)("li",{className:"card",children:[(0,e.jsx)("button",{className:"card-del",onClick:()=>w(a.id),"aria-label":`\u522A\u9664 ${a.name}`,children:"\u2715"}),(0,e.jsx)("div",{className:"card-thumb",children:a.type==="image"?(0,e.jsx)("img",{src:a.url,alt:a.name}):(0,e.jsx)("span",{style:{color:E[a.type],display:"grid"},children:y[a.type]})}),(0,e.jsx)("div",{className:"card-name",title:a.name,children:a.name}),(0,e.jsx)("div",{className:"card-type",children:C[a.type]})]},a.id))})}),(0,e.jsx)("div",{className:`scrim ${o?"show":""}`,onClick:()=>i(!1)}),(0,e.jsxs)("div",{className:`fab-wrap ${o?"open":""}`,children:[h.map((a,r)=>{let n=a.angle*Math.PI/180,s=Math.round(u*Math.cos(n)),z=Math.round(-u*Math.sin(n)),I=o?r*70:(h.length-1-r)*40;return(0,e.jsxs)("button",{className:"action",style:{"--dx":`${s}px`,"--dy":`${z}px`,"--c":a.color,transitionDelay:`${I}ms`},onClick:()=>N(a.key),"aria-label":a.label,tabIndex:o?0:-1,children:[y[a.key],(0,e.jsx)("span",{className:"tip",children:a.label})]},a.key)}),(0,e.jsx)("button",{"data-testid":"go",className:"fab",onClick:()=>i(a=>!a),"aria-expanded":o,"aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE",children:(0,e.jsxs)("span",{className:"plus",children:[(0,e.jsx)("span",{}),(0,e.jsx)("span",{})]})})]}),(0,e.jsx)("input",{ref:x,type:"file",accept:"image/*",multiple:!0,onChange:L,style:{display:"none"}})]})}(0,k.createRoot)(document.getElementById("root")).render(v.default.createElement(b));
