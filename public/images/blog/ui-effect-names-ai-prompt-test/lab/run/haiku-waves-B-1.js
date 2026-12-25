import{b as O}from"./c-57MNAJFG.js";import{a as k,b as S}from"./c-K5K75P3W.js";import{b as s}from"./c-427Z5ASM.js";var M=s(k(),1),R=s(O(),1);var t=s(k(),1),e=s(S(),1),z=[{id:"coffee",name:"\u5496\u5561\u8C46",price:420}],A=60,$=z.reduce((r,n)=>r+n.price,0),N=$+A,D=1e3,d=r=>`NT$${r.toLocaleString("zh-TW")}`;function q(){let r=new Date,n=[r.getFullYear(),String(r.getMonth()+1).padStart(2,"0"),String(r.getDate()).padStart(2,"0")].join(""),p=Math.random().toString(36).slice(2,8).toUpperCase().padEnd(6,"X");return`ORD-${n}-${p}`}var B=`
* { box-sizing: border-box; }
.page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: linear-gradient(135deg, #f5efe6, #e8dccb);
  font-family: system-ui, "Microsoft JhengHei", "PingFang TC", sans-serif;
  color: #2b2118;
}
.svg-defs { position: absolute; width: 0; height: 0; overflow: hidden; }
.card {
  width: 100%;
  max-width: 380px;
  background: #fff;
  border-radius: 20px;
  padding: 28px;
  box-shadow: 0 20px 50px rgba(60, 40, 20, 0.18);
}
h1 { font-size: 22px; margin: 0 0 16px; }
h2 {
  font-size: 14px; color: #8a7762; font-weight: 600;
  margin: 0 0 10px; letter-spacing: 0.05em;
}
.lines { list-style: none; margin: 0; padding: 0; }
.lines li {
  display: flex; justify-content: space-between;
  padding: 8px 0; border-bottom: 1px dashed #e3d7c6; font-size: 15px;
}
.total {
  display: flex; justify-content: space-between; align-items: baseline;
  margin: 16px 0 22px; font-size: 15px;
}
.total strong { font-size: 22px; color: #6b4423; }
.primary {
  width: 100%; padding: 14px; border: 0; border-radius: 12px;
  background: #6b4423; color: #fff; font-size: 16px; cursor: pointer;
}
.primary:hover:not(:disabled) { background: #563619; }
.ghost {
  width: 100%; padding: 12px; border: 1px solid #c9b79f; border-radius: 12px;
  background: transparent; color: #6b4423; font-size: 15px; cursor: pointer;
}
button:disabled { opacity: 0.6; cursor: default; }
.receipt { text-align: center; }
.check {
  width: 64px; height: 64px; margin: 0 auto 12px; border-radius: 50%;
  background: #2e7d4f; color: #fff; font-size: 32px; line-height: 64px;
}
.muted { color: #8a7762; font-size: 14px; margin: 0 0 18px; }
.order {
  background: #faf6f0; border-radius: 12px; padding: 14px;
  margin-bottom: 4px; font-size: 14px; color: #6b5a48;
}
.order strong {
  display: block; font-size: 17px; color: #2b2118;
  margin-top: 4px; word-break: break-all;
}
.receipt .total { margin-top: 12px; }
`;function m(){let[r,n]=(0,t.useState)("form"),[p,T]=(0,t.useState)(""),[l,g]=(0,t.useState)(!1),f=(0,t.useRef)(null),i=(0,t.useRef)(null),u=(0,t.useRef)(0),c=(0,t.useRef)(!1);(0,t.useEffect)(()=>()=>cancelAnimationFrame(u.current),[]);let b=(o,h)=>{if(c.current)return;c.current=!0;let x=()=>{h&&T(h),n(o)};if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){x(),c.current=!1;return}g(!0);let C=performance.now(),y=!1,v=E=>{let a=Math.min((E-C)/D,1),w=Math.sin(a*Math.PI);f.current&&f.current.setAttribute("scale",String(w*48)),i.current&&(i.current.setAttribute("baseFrequency",`${.008+w*.012} ${.05+a*.12}`),i.current.setAttribute("seed",String(Math.floor(a*6)))),!y&&a>=.5&&(y=!0,x()),a<1?u.current=requestAnimationFrame(v):(g(!1),c.current=!1)};u.current=requestAnimationFrame(v)},F=()=>b("receipt",q()),I=()=>b("form");return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:B}),(0,e.jsx)("svg",{className:"svg-defs","aria-hidden":"true",focusable:"false",children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"wave-distort",x:"-10%",y:"-10%",width:"120%",height:"120%",colorInterpolationFilters:"sRGB",children:[(0,e.jsx)("feTurbulence",{ref:i,type:"fractalNoise",baseFrequency:"0.01 0.05",numOctaves:"2",seed:"1",result:"noise"}),(0,e.jsx)("feDisplacementMap",{ref:f,in:"SourceGraphic",in2:"noise",scale:"0",xChannelSelector:"R",yChannelSelector:"G"})]})})}),(0,e.jsx)("div",{className:"card",style:l?{filter:"url(#wave-distort)"}:void 0,children:r==="form"?(0,e.jsxs)("section",{children:[(0,e.jsx)("h1",{children:"\u78BA\u8A8D\u4ED8\u6B3E"}),(0,e.jsx)("h2",{children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsxs)("ul",{className:"lines",children:[z.map(o=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{children:o.name}),(0,e.jsx)("span",{children:d(o.price)})]},o.id)),(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{children:"\u904B\u8CBB"}),(0,e.jsx)("span",{children:d(A)})]})]}),(0,e.jsxs)("div",{className:"total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsx)("strong",{children:d(N)})]}),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"primary",onClick:F,disabled:l,children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}):(0,e.jsxs)("section",{className:"receipt",children:[(0,e.jsx)("div",{className:"check",children:"\u2713"}),(0,e.jsx)("h1",{children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("p",{className:"muted",children:"\u611F\u8B1D\u60A8\u7684\u8CFC\u8CB7\uFF0C\u4EE5\u4E0B\u70BA\u60A8\u7684\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsxs)("div",{className:"order",children:["\u8A02\u55AE\u7DE8\u865F",(0,e.jsx)("strong",{children:p})]}),(0,e.jsxs)("div",{className:"total",children:[(0,e.jsx)("span",{children:"\u5DF2\u4ED8\u91D1\u984D"}),(0,e.jsx)("strong",{children:d(N)})]}),(0,e.jsx)("button",{type:"button",className:"ghost",onClick:I,disabled:l,children:"\u8FD4\u56DE\u4ED8\u6B3E\u9801"})]})})]})}(0,R.createRoot)(document.getElementById("root")).render(M.default.createElement(m));
