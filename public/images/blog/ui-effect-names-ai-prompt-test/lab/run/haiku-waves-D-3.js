import{a as l}from"./c-WPLBAH2Q.js";import{b as x}from"./c-57MNAJFG.js";import{a as p,b as d}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var m=o(p(),1),y=o(x(),1);var n=o(p(),1);var e=o(d(),1),c=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],f=c.reduce((t,a)=>t+a.price,0),i=t=>`NT$${t.toLocaleString("zh-TW")}`;function b(){let t=Date.now().toString(36).toUpperCase(),a=Math.random().toString(36).slice(2,6).toUpperCase();return`ORD-${t}-${a}`}function h(){return(0,e.jsxs)("div",{className:"pay-body",children:[(0,e.jsx)("h2",{className:"pay-title",children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsx)("ul",{className:"pay-list",children:c.map(t=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{children:t.name}),(0,e.jsx)("span",{children:i(t.price)})]},t.name))}),(0,e.jsxs)("div",{className:"pay-total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsx)("strong",{children:i(f)})]})]})}function v({orderNo:t}){return(0,e.jsxs)("div",{className:"pay-body receipt",children:[(0,e.jsx)("div",{className:"check",children:"\u2713"}),(0,e.jsx)("h2",{className:"pay-title",children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("p",{className:"muted",children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("p",{className:"order-no",children:t}),(0,e.jsxs)("div",{className:"pay-total",children:[(0,e.jsx)("span",{children:"\u5DF2\u4ED8\u91D1\u984D"}),(0,e.jsx)("strong",{children:i(f)})]})]})}var N=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: #f4efe8;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
    color: #2b2118;
  }
  .pay-body {
    padding: 32px 28px 112px;
    background: #fffdf9;
    min-height: 420px;
  }
  .pay-title {
    margin: 0 0 20px;
    font-size: 22px;
    font-weight: 700;
  }
  .pay-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .pay-list li {
    display: flex;
    justify-content: space-between;
    padding: 14px 0;
    border-bottom: 1px dashed #e0d5c6;
    font-size: 16px;
  }
  .pay-total {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-top: 18px;
    font-size: 16px;
  }
  .pay-total strong {
    font-size: 26px;
    color: #7a4a1e;
  }
  .pay-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: 24px 28px;
    pointer-events: none;
    transition: opacity 0.2s ease;
  }
  .pay-btn {
    pointer-events: auto;
    width: 100%;
    padding: 16px;
    border: none;
    border-radius: 14px;
    background: #7a4a1e;
    color: #fffdf9;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
  }
  .pay-btn:disabled {
    cursor: default;
    opacity: 0.6;
  }
  .receipt {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .receipt .pay-total {
    width: 100%;
    margin-top: auto;
  }
  .check {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: #2f7d4f;
    color: #fff;
    font-size: 34px;
    line-height: 64px;
    margin-bottom: 16px;
  }
  .muted {
    margin: 12px 0 4px;
    color: #8a7a68;
    font-size: 14px;
  }
  .order-no {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.5px;
    word-break: break-all;
  }
`;function r(){let[t,a]=(0,n.useState)(!1),[g,u]=(0,n.useState)(""),s=(0,n.useRef)(null);return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:N}),(0,e.jsx)(l,{revealed:t,source:s,revealedContent:(0,e.jsx)(v,{orderNo:g}),overlay:(0,e.jsx)("div",{className:"pay-overlay",style:{opacity:t?0:1},children:(0,e.jsx)("button",{ref:s,"data-testid":"go",className:"pay-btn",onClick:()=>{t||(u(b()),a(!0))},disabled:t,children:"\u78BA\u8A8D\u4ED8\u6B3E"})}),style:{position:"relative",width:"100%",maxWidth:420,borderRadius:28,overflow:"hidden",boxShadow:"0 12px 40px rgba(60, 40, 20, 0.15)"},children:(0,e.jsx)(h,{})})]})}(0,y.createRoot)(document.getElementById("root")).render(m.default.createElement(r));
