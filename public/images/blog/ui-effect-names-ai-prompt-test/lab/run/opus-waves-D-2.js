import{a as f}from"./c-WPLBAH2Q.js";import{b as x}from"./c-57MNAJFG.js";import{a as p,b as l}from"./c-K5K75P3W.js";import{b as r}from"./c-427Z5ASM.js";var m=r(p(),1),h=r(x(),1);var i=r(p(),1);var e=r(l(),1),g=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],u=g.reduce((t,o)=>t+o.price,0),a=t=>`NT$${t.toLocaleString("en-US")}`;function b(){let t=new Date;return`${[t.getFullYear(),t.getMonth()+1,t.getDate()].map(n=>String(n).padStart(2,"0")).join("")}-${Math.floor(1e3+Math.random()*9e3)}`}var v=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  grid-template-columns: minmax(0, 400px);
  place-content: center;
  padding: 24px 16px;
  background: #c8d3cd;
  color: #edf4ef;
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

.card {
  width: 100%;
  border-radius: 28px;
  overflow: hidden;
  background: #11211b;
  box-shadow: 0 24px 48px -20px rgba(17, 33, 27, 0.5);
}

.view {
  display: flex;
  flex-direction: column;
  min-height: 440px;
  padding: 32px 28px 28px;
  background: #11211b;
}
/* \u9810\u7559\u7D66\u758A\u5728\u4E0A\u5C64\u7684\u6309\u9215 */
.review { padding-bottom: 112px; }

.view h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  line-height: 1.3;
}
.view h1:focus { outline: none; }

.view dl { margin: 0; }
.row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
}
.row dt { color: #a5b9ae; }
.row dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.review dl {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 28px;
  font-size: 16px;
}
.review .total {
  margin-top: auto;
  padding-top: 20px;
  border-top: 1px solid #2d4238;
}
.review .total dt { color: #edf4ef; }
.review .total dd {
  font-size: 32px;
  font-weight: 600;
  line-height: 1.2;
}

.receipt { justify-content: space-between; }
.receipt h1 {
  margin-top: 20px;
  font-size: 36px;
  line-height: 1.2;
}
.check { display: block; color: #a9e5bf; }
.receipt dl {
  display: grid;
  gap: 14px;
  padding-top: 24px;
  border-top: 1px dashed #456052;
  font-size: 16px;
}

.go {
  align-self: end;
  position: absolute;
  left: 28px;
  right: 28px;
  bottom: 28px;
  height: 56px;
  border: 0;
  border-radius: 16px;
  background: #edf4ef;
  color: #11211b;
  font: inherit;
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color 150ms ease, opacity 220ms ease, visibility 220ms;
}
.go:hover { background: #ffffff; }
.go:active { background: #cddcd2; }
.go:focus-visible { outline: 3px solid #a9e5bf; outline-offset: 3px; }
.go[data-paid="true"] {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}
`;function w({hidden:t}){return(0,e.jsxs)("section",{className:"view review","aria-hidden":t,children:[(0,e.jsx)("h1",{children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsxs)("dl",{children:[g.map(o=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("dt",{children:o.name}),(0,e.jsx)("dd",{children:a(o.price)})]},o.name)),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("dt",{children:"\u5408\u8A08"}),(0,e.jsx)("dd",{children:a(u)})]})]})]})}function y({hidden:t,orderNumber:o,headingRef:n}){return(0,e.jsxs)("section",{className:"view receipt","aria-hidden":t,children:[(0,e.jsxs)("div",{children:[(0,e.jsxs)("svg",{className:"check",width:"48",height:"48",viewBox:"0 0 48 48",fill:"none","aria-hidden":"true",children:[(0,e.jsx)("circle",{cx:"24",cy:"24",r:"22.5",stroke:"currentColor",strokeWidth:"3"}),(0,e.jsx)("path",{d:"M15 24.5l6.5 6.5L33.5 18",stroke:"currentColor",strokeWidth:"3",strokeLinecap:"round",strokeLinejoin:"round"})]}),(0,e.jsx)("h1",{ref:n,tabIndex:-1,children:"\u4ED8\u6B3E\u5B8C\u6210"})]}),(0,e.jsxs)("dl",{children:[(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("dd",{children:o})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("dt",{children:"\u5408\u8A08"}),(0,e.jsx)("dd",{children:a(u)})]})]})]})}function d(){let[t,o]=(0,i.useState)(!1),[n]=(0,i.useState)(b),s=(0,i.useRef)(null),c=(0,i.useRef)(null);return(0,i.useEffect)(()=>{t&&c.current?.focus({preventScroll:!0})},[t]),(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:v}),(0,e.jsx)(f,{className:"card",type:"vertical",palette:"colorful",appearance:"dark",cornerRadius:28,revealed:t,source:s,revealedContent:(0,e.jsx)(y,{hidden:!t,orderNumber:n,headingRef:c}),overlay:(0,e.jsx)("button",{ref:s,type:"button",className:"go","data-testid":"go","data-paid":t,onClick:()=>o(!0),children:"\u78BA\u8A8D\u4ED8\u6B3E"}),children:(0,e.jsx)(w,{hidden:t})})]})}(0,h.createRoot)(document.getElementById("root")).render(m.default.createElement(d));
