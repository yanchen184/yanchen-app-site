import{a as l}from"./c-WPLBAH2Q.js";import{b as g}from"./c-57MNAJFG.js";import{a as d,b as c}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var x=a(d(),1),v=a(g(),1);var o=a(d(),1);var e=a(c(),1),m=420,f=60,i=m+f,h=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #f6efe6 0%, #e9dccd 100%);
    font-family: "Segoe UI", "Microsoft JhengHei", system-ui, sans-serif;
    padding: 24px;
  }
  .card-wrap { width: 380px; max-width: 100%; position: relative; }
  .panel {
    background: #fffdf9;
    color: #3b2a20;
    padding: 28px;
    min-height: 380px;
  }
  .eyebrow {
    font-size: 12px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #a0826d;
    margin: 0 0 6px;
  }
  .title { font-size: 22px; font-weight: 700; margin: 0 0 22px; }
  .row {
    display: flex;
    justify-content: space-between;
    font-size: 15px;
    padding: 10px 0;
  }
  .row span:last-child { font-variant-numeric: tabular-nums; }
  .divider { border: 0; border-top: 1px dashed #d8c7b5; margin: 8px 0; }
  .total { font-weight: 700; font-size: 18px; }
  .note { font-size: 12px; color: #8a7565; margin-top: 18px; }
  .spacer { height: 88px; }

  .overlay {
    position: absolute;
    left: 28px;
    right: 28px;
    bottom: 28px;
    pointer-events: none;
    transition: opacity 0.35s ease;
  }
  .overlay.hidden { opacity: 0; }
  .btn {
    pointer-events: auto;
    width: 100%;
    height: 54px;
    border: 0;
    border-radius: 14px;
    background: #3b2a20;
    color: #fffdf9;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    letter-spacing: 0.04em;
    box-shadow: 0 8px 20px rgba(59, 42, 32, 0.25);
    transition: transform 0.15s ease, background 0.2s ease;
  }
  .btn:hover { background: #4d3828; }
  .btn:active { transform: scale(0.98); }
  .btn:focus-visible { outline: 3px solid #e0a070; outline-offset: 3px; }

  .receipt { text-align: center; }
  .check {
    width: 64px;
    height: 64px;
    margin: 6px auto 16px;
    border-radius: 50%;
    background: #e3f1e4;
    color: #2e7d46;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    font-weight: 700;
  }
  .receipt h2 { font-size: 24px; margin: 0 0 6px; }
  .receipt .sub { font-size: 14px; color: #8a7565; margin: 0 0 22px; }
  .receipt .meta {
    text-align: left;
    border-top: 1px dashed #d8c7b5;
    padding-top: 14px;
  }
`;function u(){return(0,e.jsxs)("div",{className:"panel",children:[(0,e.jsx)("p",{className:"eyebrow",children:"Checkout"}),(0,e.jsx)("h1",{className:"title",children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u5496\u5561\u8C46"}),(0,e.jsxs)("span",{children:["NT$ ",m]})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u904B\u8CBB"}),(0,e.jsxs)("span",{children:["NT$ ",f]})]}),(0,e.jsx)("hr",{className:"divider"}),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsxs)("span",{children:["NT$ ",i]})]}),(0,e.jsx)("p",{className:"note",children:"\u78BA\u8A8D\u5F8C\u5C07\u7ACB\u5373\u6263\u6B3E\uFF0C\u4ED8\u6B3E\u6210\u529F\u6703\u986F\u793A\u6536\u64DA\u3002"}),(0,e.jsx)("div",{className:"spacer"})]})}function b({orderNo:t}){let n=new Date().toLocaleDateString("zh-TW",{year:"numeric",month:"2-digit",day:"2-digit"});return(0,e.jsxs)("div",{className:"panel receipt",children:[(0,e.jsx)("div",{className:"check",children:"\u2713"}),(0,e.jsx)("h2",{children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("p",{className:"sub",children:"\u611F\u8B1D\u60A8\u7684\u8CFC\u8CB7"}),(0,e.jsxs)("div",{className:"meta",children:[(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("span",{children:t})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u4ED8\u6B3E\u65E5\u671F"}),(0,e.jsx)("span",{children:n})]}),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5DF2\u4ED8\u91D1\u984D"}),(0,e.jsxs)("span",{children:["NT$ ",i]})]})]})]})}function s(){let[t,r]=(0,o.useState)(!1),[n]=(0,o.useState)(()=>"ORD-"+Math.floor(1e5+Math.random()*9e5)),p=(0,o.useRef)(null);return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:h}),(0,e.jsx)("div",{className:"card-wrap",children:(0,e.jsx)(l,{revealed:t,source:p,type:"vertical",palette:"colorful",revealedContent:(0,e.jsx)(b,{orderNo:n}),overlay:(0,e.jsx)("div",{className:`overlay${t?" hidden":""}`,children:(0,e.jsxs)("button",{ref:p,"data-testid":"go",className:"btn",onClick:()=>r(!0),disabled:t,children:["\u78BA\u8A8D\u4ED8\u6B3E NT$ ",i]})}),style:{width:380,maxWidth:"100%",borderRadius:28,overflow:"hidden"},children:(0,e.jsx)(u,{})})})]})}(0,v.createRoot)(document.getElementById("root")).render(x.default.createElement(s));
