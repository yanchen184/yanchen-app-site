import{a as l}from"./c-WPLBAH2Q.js";import{b as x}from"./c-57MNAJFG.js";import{a as d,b as c}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var m=o(d(),1),g=o(x(),1);var i=o(d(),1);var e=o(c(),1),f=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],r=f.reduce((t,n)=>t+n.price,0),a=t=>`NT$${t.toLocaleString("zh-TW")}`,v=`
  * { box-sizing: border-box; }
  .page {
    min-height: 100vh;
    margin: 0;
    padding: 24px;
    display: grid;
    place-items: center;
    background: #ece7e1;
    font-family: system-ui, "Microsoft JhengHei", "PingFang TC", sans-serif;
    color: #2b1d14;
  }
  .view {
    height: 420px;
    padding: 28px;
    display: flex;
    flex-direction: column;
    background: #fffaf4;
    color: #2b1d14;
  }
  .view h2 { margin: 0 0 18px; font-size: 20px; }
  .row {
    display: flex;
    justify-content: space-between;
    padding: 10px 0;
    font-size: 16px;
  }
  .row.total {
    margin-top: 8px;
    padding-top: 16px;
    border-top: 1px dashed #cdbfb2;
    font-size: 18px;
    font-weight: 700;
  }
  .overlay {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 20px 28px 28px;
    pointer-events: none;
  }
  .pay {
    pointer-events: auto;
    width: 100%;
    height: 52px;
    border: 0;
    border-radius: 16px;
    background: #3b2a1e;
    color: #fff;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.2s;
  }
  .pay:hover { background: #4d3726; }
  .pay:focus-visible { outline: 3px solid #c98a4b; outline-offset: 3px; }
  .pay:disabled { cursor: default; }
  .receipt {
    align-items: center;
    justify-content: center;
    text-align: center;
    background: #f1fbf4;
    color: #1d3d2a;
  }
  .check {
    width: 64px;
    height: 64px;
    margin-bottom: 16px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: #2f9e5b;
    color: #fff;
    font-size: 32px;
  }
  .receipt h2 { color: #1d5b36; font-size: 26px; margin-bottom: 12px; }
  .receipt .label { font-size: 14px; color: #4b6a57; margin: 6px 0 0; }
  .receipt .no {
    font-family: ui-monospace, Consolas, monospace;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.5px;
    margin: 4px 0 14px;
  }
  .receipt .amount { font-size: 22px; font-weight: 700; margin: 0; }
`;function h(){return(0,e.jsxs)("div",{className:"view",style:{paddingBottom:110},children:[(0,e.jsx)("h2",{children:"\u8A02\u55AE\u6458\u8981"}),f.map(t=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:t.name}),(0,e.jsx)("span",{children:a(t.price)})]},t.name)),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsx)("span",{children:a(r)})]})]})}function y({orderNo:t}){return(0,e.jsxs)("div",{className:"view receipt",children:[(0,e.jsx)("div",{className:"check","aria-hidden":"true",children:"\u2713"}),(0,e.jsx)("h2",{children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("p",{className:"label",children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("p",{className:"no",children:t}),(0,e.jsx)("p",{className:"label",children:"\u5BE6\u4ED8\u91D1\u984D"}),(0,e.jsx)("p",{className:"amount",children:a(r)})]})}function p(){let[t,n]=(0,i.useState)(!1),[b,u]=(0,i.useState)(""),s=(0,i.useRef)(null);return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:v}),(0,e.jsx)(l,{revealed:t,source:s,type:"vertical",revealedContent:(0,e.jsx)(y,{orderNo:b}),overlay:(0,e.jsx)("div",{className:"overlay",children:(0,e.jsxs)("button",{ref:s,"data-testid":"go",className:"pay",onClick:()=>{u(`ORD-${Date.now().toString(36).toUpperCase()}`),n(!0)},disabled:t,style:{visibility:t?"hidden":"visible"},children:["\u78BA\u8A8D\u4ED8\u6B3E ",a(r)]})}),style:{position:"relative",width:380,borderRadius:24,overflow:"hidden",boxShadow:"0 20px 50px rgba(43, 29, 20, 0.18)"},children:(0,e.jsx)(h,{})})]})}(0,g.createRoot)(document.getElementById("root")).render(m.default.createElement(p));
