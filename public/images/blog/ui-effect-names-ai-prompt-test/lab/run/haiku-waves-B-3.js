import{b as C}from"./c-57MNAJFG.js";import{a as y,b as w}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var S=i(y(),1),R=i(C(),1);var a=i(y(),1),e=i(w(),1),k=[{name:"\u5496\u5561\u8C46",price:420}],u=60,A=k.reduce((t,n)=>t+n.price,0),N=A+u,E=900,P=90,o=t=>`NT$${t.toLocaleString("zh-TW")}`;function D(){let t=new Date,n=t.getFullYear().toString()+String(t.getMonth()+1).padStart(2,"0")+String(t.getDate()).padStart(2,"0"),s=Math.random().toString(36).slice(2,7).toUpperCase();return`ORD-${n}-${s}`}function f(){let[t,n]=(0,a.useState)(null),[s,c]=(0,a.useState)(!1),d=(0,a.useRef)(null),g=(0,a.useRef)(null),p=(0,a.useRef)(0);(0,a.useEffect)(()=>()=>cancelAnimationFrame(p.current),[]);let b=r=>new Promise(h=>{if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){r(),h();return}let M=performance.now(),x=!1,v=z=>{let l=Math.min((z-M)/E,1),m=Math.sin(l*Math.PI);d.current?.setAttribute("scale",(m*P).toFixed(2)),g.current?.setAttribute("baseFrequency",`${(.01+m*.03).toFixed(4)} ${(.04+m*.06).toFixed(4)}`),!x&&l>=.5&&(x=!0,r()),l<1?p.current=requestAnimationFrame(v):(d.current?.setAttribute("scale","0"),h())};p.current=requestAnimationFrame(v)}),T=()=>{s||t||(c(!0),b(()=>n(D())).then(()=>c(!1)))},F=()=>{s||(c(!0),b(()=>n(null)).then(()=>c(!1)))};return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("svg",{className:"svg-defs","aria-hidden":"true",children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"wave",x:"-20%",y:"-20%",width:"140%",height:"140%",children:[(0,e.jsx)("feTurbulence",{ref:g,type:"fractalNoise",baseFrequency:"0.01 0.04",numOctaves:"2",seed:"7",result:"noise"}),(0,e.jsx)("feDisplacementMap",{ref:d,in:"SourceGraphic",in2:"noise",scale:"0",xChannelSelector:"R",yChannelSelector:"G"})]})})}),(0,e.jsx)("div",{className:"card-wrap",style:{filter:"url(#wave)"},children:t===null?(0,e.jsxs)("section",{className:"card",children:[(0,e.jsx)("h1",{className:"title",children:"\u4ED8\u6B3E"}),(0,e.jsx)("p",{className:"subtitle",children:"\u8ACB\u78BA\u8A8D\u8A02\u55AE\u5167\u5BB9"}),(0,e.jsxs)("div",{className:"summary",children:[k.map(r=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:r.name}),(0,e.jsx)("span",{children:o(r.price)})]},r.name)),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u904B\u8CBB"}),(0,e.jsx)("span",{children:o(u)})]}),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsx)("span",{children:o(N)})]})]}),(0,e.jsx)("button",{"data-testid":"go",className:"primary",onClick:T,disabled:s,children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}):(0,e.jsxs)("section",{className:"card receipt",children:[(0,e.jsx)("div",{className:"check","aria-hidden":"true",children:(0,e.jsx)("svg",{viewBox:"0 0 24 24",width:"36",height:"36",children:(0,e.jsx)("path",{d:"M5 12.5l4.5 4.5L19 7.5",fill:"none",stroke:"currentColor",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round"})})}),(0,e.jsx)("h1",{className:"title",children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("p",{className:"subtitle",children:"\u611F\u8B1D\u60A8\u7684\u8CFC\u8CB7"}),(0,e.jsxs)("div",{className:"summary",children:[(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("span",{className:"mono",children:t})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u5496\u5561\u8C46"}),(0,e.jsx)("span",{children:o(A)})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u904B\u8CBB"}),(0,e.jsx)("span",{children:o(u)})]}),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5DF2\u4ED8\u91D1\u984D"}),(0,e.jsx)("span",{children:o(N)})]})]}),(0,e.jsx)("button",{className:"ghost",onClick:F,disabled:s,children:"\u8FD4\u56DE\u4ED8\u6B3E\u9801"})]})}),(0,e.jsx)("style",{children:`
        * { box-sizing: border-box; }
        body { margin: 0; }
        .page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background: linear-gradient(135deg, #f5ebe0 0%, #e3d5ca 100%);
          font-family: "Microsoft JhengHei", "PingFang TC", system-ui, sans-serif;
          color: #3b2a20;
        }
        .svg-defs {
          position: absolute;
          width: 0;
          height: 0;
          overflow: hidden;
        }
        .card-wrap { width: 100%; max-width: 380px; }
        .card {
          background: #fffaf5;
          border-radius: 20px;
          padding: 32px 28px;
          box-shadow: 0 18px 40px rgba(59, 42, 32, 0.15);
          animation: rise 0.4s ease both;
        }
        @keyframes rise {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: none; }
        }
        .title { margin: 0 0 4px; font-size: 24px; }
        .subtitle { margin: 0 0 24px; color: #8a7060; font-size: 14px; }
        .summary {
          border: 1px solid #efe3d6;
          border-radius: 14px;
          padding: 16px 18px;
          margin-bottom: 24px;
        }
        .row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 6px 0;
          font-size: 15px;
        }
        .row.total {
          margin-top: 8px;
          padding-top: 12px;
          border-top: 1px dashed #d9c7b5;
          font-weight: 700;
          font-size: 17px;
        }
        .mono {
          font-family: ui-monospace, Consolas, monospace;
          font-size: 14px;
          word-break: break-all;
          text-align: right;
        }
        button {
          width: 100%;
          padding: 14px;
          border-radius: 12px;
          font-size: 16px;
          font-family: inherit;
          cursor: pointer;
          transition: transform 0.15s, opacity 0.2s, background 0.2s;
        }
        button:disabled { opacity: 0.6; cursor: wait; }
        button:not(:disabled):active { transform: scale(0.98); }
        .primary {
          border: none;
          background: #6f4e37;
          color: #fff;
          font-weight: 700;
        }
        .primary:not(:disabled):hover { background: #5a3e2b; }
        .ghost {
          border: 1px solid #6f4e37;
          background: transparent;
          color: #6f4e37;
        }
        .check {
          width: 64px;
          height: 64px;
          margin: 0 auto 16px;
          border-radius: 50%;
          background: #e6f2e6;
          color: #3c8c4a;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .receipt .title, .receipt .subtitle { text-align: center; }
        @media (prefers-reduced-motion: reduce) {
          .card { animation: none; }
        }
      `})]})}(0,R.createRoot)(document.getElementById("root")).render(S.default.createElement(f));
