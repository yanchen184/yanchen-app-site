import{a as c}from"./c-WPLBAH2Q.js";import{b as h}from"./c-57MNAJFG.js";import{a as d,b as p}from"./c-K5K75P3W.js";import{b as t}from"./c-427Z5ASM.js";var m=t(d(),1),g=t(h(),1);var a=t(d(),1);var e=t(p(),1),u=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: #f1ece4;
    font-family: system-ui, -apple-system, "Noto Sans TC", sans-serif;
    color: #2b2118;
  }
  .card {
    width: 100%;
    max-width: 380px;
    border-radius: 24px;
    overflow: hidden;
    background: #ffffff;
    box-shadow: 0 12px 40px rgba(60, 40, 20, 0.12);
  }
  .body {
    position: relative;
    background: #ffffff;
    padding: 28px 24px 120px;
    min-height: 340px;
  }
  .title { margin: 0 0 20px; font-size: 20px; font-weight: 700; }
  .row {
    display: flex;
    justify-content: space-between;
    padding: 10px 0;
    font-size: 15px;
  }
  .row span:first-child { color: #6b5d4f; }
  .divider { height: 1px; background: #e7dfd4; margin: 8px 0; }
  .total { font-size: 18px; font-weight: 700; }
  .overlay {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 24px;
    background: #ffffff;
    transition: opacity 0.3s ease;
  }
  .overlay.is-hidden { opacity: 0; pointer-events: none; }
  .go {
    width: 100%;
    padding: 14px;
    border: none;
    border-radius: 14px;
    background: #6f4e37;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
  }
  .go:hover { background: #5a3e2b; }
  .go:focus-visible { outline: 3px solid #c9a27e; outline-offset: 2px; }
  .receipt { text-align: center; padding-top: 48px; }
  .check {
    width: 56px;
    height: 56px;
    margin: 0 auto 16px;
    border-radius: 50%;
    background: #2e7d4f;
    color: #fff;
    font-size: 30px;
    line-height: 56px;
  }
  .receipt h2 { margin: 0 0 16px; font-size: 22px; }
  .label { margin: 0; color: #6b5d4f; font-size: 14px; }
  .order-no {
    margin: 6px 0 20px;
    font-family: ui-monospace, Menlo, Consolas, monospace;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.04em;
  }
  .amount { margin: 0; font-size: 15px; }
`,f=[{name:"\u5496\u5561\u8C46",price:420},{name:"\u904B\u8CBB",price:60}],l=f.reduce((o,i)=>o+i.price,0);function r(){let[o,i]=(0,a.useState)(!1),[x,b]=(0,a.useState)(""),s=(0,a.useRef)(null);return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:u}),(0,e.jsx)(c,{revealed:o,source:s,palette:"colorful",style:{width:"100%",maxWidth:380,borderRadius:24,overflow:"hidden"},revealedContent:(0,e.jsxs)("div",{className:"body receipt",children:[(0,e.jsx)("div",{className:"check",children:"\u2713"}),(0,e.jsx)("h2",{children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("p",{className:"label",children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("p",{className:"order-no","data-testid":"order-no",children:x}),(0,e.jsxs)("p",{className:"amount",children:["\u5DF2\u4ED8\u91D1\u984D NT$",l]})]}),overlay:(0,e.jsx)("div",{className:`overlay${o?" is-hidden":""}`,children:(0,e.jsx)("button",{ref:s,type:"button","data-testid":"go",className:"go",onClick:()=>{o||(b(`ORD-${Date.now().toString(36).toUpperCase()}`),i(!0))},disabled:o,children:"\u78BA\u8A8D\u4ED8\u6B3E"})}),children:(0,e.jsx)("div",{className:"card-body-wrapper",children:(0,e.jsxs)("div",{className:"body",children:[(0,e.jsx)("h2",{className:"title",children:"\u8A02\u55AE\u6458\u8981"}),f.map(n=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:n.name}),(0,e.jsxs)("span",{children:["NT$",n.price]})]},n.name)),(0,e.jsx)("div",{className:"divider"}),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsxs)("span",{children:["NT$",l]})]})]})})})]})}(0,g.createRoot)(document.getElementById("root")).render(m.default.createElement(r));
