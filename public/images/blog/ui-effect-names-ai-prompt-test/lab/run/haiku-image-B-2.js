import{b as g}from"./c-57MNAJFG.js";import{a as d,b as c}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var p=o(d(),1),m=o(g(),1);var t=o(d(),1),e=o(c(),1),b=`
*{box-sizing:border-box}
body{margin:0}
.page{min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0b1020;font-family:system-ui,"Microsoft JhengHei",sans-serif;color:#e2e8f0}
.card{display:flex;flex-direction:column;align-items:center;gap:16px;padding:20px;border-radius:16px;background:#151c33;box-shadow:0 10px 30px rgba(0,0,0,.4)}
.title{margin:0;font-size:18px;font-weight:600}
.frame{position:relative;width:320px;height:320px;border-radius:12px;overflow:hidden;background:#050812;border:1px solid #27304d}
.frame img{width:100%;height:100%;object-fit:cover;display:block;animation:reveal .8s ease-out}
.empty{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#64748b;font-size:14px}
@keyframes reveal{from{opacity:0;filter:blur(12px)}to{opacity:1;filter:blur(0)}}
.gen{position:absolute;inset:0;overflow:hidden;background:#050812}
.grid{position:absolute;inset:0;display:grid;grid-template-columns:repeat(16,1fr);grid-template-rows:repeat(16,1fr)}
.cell{background:linear-gradient(135deg,#7c3aed,#06b6d4);opacity:0;animation:flick 1.2s ease-in-out infinite}
@keyframes flick{0%,100%{opacity:0}50%{opacity:.85}}
.scan{position:absolute;left:0;right:0;top:-60px;height:60px;background:linear-gradient(to bottom,transparent,rgba(125,211,252,.6),transparent);animation:scan 1.6s linear infinite;mix-blend-mode:screen}
@keyframes scan{to{transform:translateY(400px)}}
.label{position:absolute;left:0;right:0;bottom:12px;text-align:center;font-size:14px;color:#e0f2fe;text-shadow:0 0 8px #0ea5e9}
.btn{padding:10px 32px;border:0;border-radius:999px;background:#6366f1;color:#fff;font-size:16px;cursor:pointer;transition:background .2s}
.btn:not(:disabled):hover{background:#4f46e5}
.btn:disabled{opacity:.5;cursor:not-allowed}
`,u=Array.from({length:256},(i,a)=>({key:a,delay:a*37%97/97*1.2}));function s(){let[i,a]=(0,t.useState)("idle"),n=(0,t.useRef)(null);(0,t.useEffect)(()=>()=>clearTimeout(n.current),[]);let f=()=>{i!=="loading"&&(a("loading"),clearTimeout(n.current),n.current=setTimeout(()=>a("done"),4e3))},r=i==="loading";return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:b}),(0,e.jsx)("div",{className:"page",children:(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("h2",{className:"title",children:"AI \u7522\u5716"}),(0,e.jsxs)("div",{className:"frame","aria-live":"polite",children:[i==="idle"&&(0,e.jsx)("div",{className:"empty",children:"\u6309\u4E0B\u300C\u7522\u751F\u300D\u958B\u59CB"}),r&&(0,e.jsxs)("div",{className:"gen",children:[(0,e.jsx)("div",{className:"grid",children:u.map(l=>(0,e.jsx)("div",{className:"cell",style:{animationDelay:`${l.delay}s`}},l.key))}),(0,e.jsx)("div",{className:"scan"}),(0,e.jsx)("div",{className:"label",children:"Image generation \u751F\u6210\u4E2D\u2026"})]}),i==="done"&&(0,e.jsx)("img",{src:"./photo.jpg",alt:"AI \u7522\u751F\u7684\u5716\u7247"})]}),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"btn",onClick:f,disabled:r,children:r?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"})]})})]})}(0,m.createRoot)(document.getElementById("root")).render(p.default.createElement(s));
