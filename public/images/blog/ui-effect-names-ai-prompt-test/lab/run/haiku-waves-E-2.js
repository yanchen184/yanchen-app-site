import{a as c}from"./c-WPLBAH2Q.js";import{b}from"./c-57MNAJFG.js";import{a as d,b as l}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var f=a(d(),1),m=a(b(),1);var n=a(d(),1);var e=a(l(),1),i=[{label:"\u5496\u5561\u8C46",amount:420},{label:"\u904B\u8CBB",amount:60}],s=i.reduce((o,t)=>o+t.amount,0),u=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: #f3efe8;
    font-family: system-ui, "Microsoft JhengHei", "PingFang TC", sans-serif;
    color: #2b2118;
  }
  .wave-card {
    position: relative;
    width: 420px;
    max-width: 100%;
    border-radius: 28px;
    overflow: hidden;
    box-shadow: 0 20px 50px rgba(60, 40, 20, 0.15);
  }
  .panel {
    background: #fffdf9;
    padding: 32px 28px;
    min-height: 420px;
  }
  .review { padding-bottom: 120px; }
  .eyebrow {
    font-size: 13px;
    letter-spacing: 0.08em;
    color: #8a7560;
    margin: 0 0 6px;
  }
  .title {
    font-size: 24px;
    font-weight: 700;
    margin: 0 0 24px;
  }
  .row {
    display: flex;
    justify-content: space-between;
    padding: 12px 0;
    font-size: 16px;
    border-bottom: 1px dashed #e4d9c8;
  }
  .row.total {
    border-bottom: none;
    font-size: 20px;
    font-weight: 700;
    padding-top: 18px;
  }
  .footer {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 20px 28px 28px;
  }
  .go {
    width: 100%;
    height: 54px;
    border: none;
    border-radius: 16px;
    background: #2b2118;
    color: #fffdf9;
    font-size: 17px;
    font-weight: 700;
    cursor: pointer;
    transition: transform 0.15s ease, opacity 0.2s ease;
  }
  .go:hover { transform: translateY(-1px); }
  .go:active { transform: translateY(1px); }
  .go:focus-visible { outline: 3px solid #f0a35e; outline-offset: 3px; }
  .go.hidden { visibility: hidden; }
  .receipt { text-align: center; }
  .check {
    width: 64px;
    height: 64px;
    margin: 12px auto 16px;
    border-radius: 50%;
    background: #2f9e6e;
    color: #fff;
    font-size: 34px;
    line-height: 64px;
  }
  .done {
    font-size: 26px;
    font-weight: 700;
    margin: 0 0 24px;
  }
  .box {
    border: 1px dashed #d8c9b2;
    border-radius: 16px;
    padding: 16px;
    text-align: left;
    font-size: 15px;
  }
  .box .line {
    display: flex;
    justify-content: space-between;
    padding: 6px 0;
  }
  .box .order-no {
    font-family: ui-monospace, Consolas, monospace;
    font-weight: 700;
  }
  .thanks {
    margin-top: 20px;
    font-size: 14px;
    color: #8a7560;
  }
`;function h(){return(0,e.jsxs)("div",{className:"panel review",children:[(0,e.jsx)("p",{className:"eyebrow",children:"PAYMENT"}),(0,e.jsx)("h2",{className:"title",children:"\u8A02\u55AE\u6458\u8981"}),i.map(o=>(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:o.label}),(0,e.jsxs)("span",{children:["NT$",o.amount]})]},o.label)),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsxs)("span",{children:["NT$",s]})]})]})}function v({orderNo:o}){return(0,e.jsxs)("div",{className:"panel receipt",children:[(0,e.jsx)("div",{className:"check",children:"\u2713"}),(0,e.jsx)("h2",{className:"done",children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsxs)("div",{className:"box",children:[(0,e.jsxs)("div",{className:"line",children:[(0,e.jsx)("span",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("span",{className:"order-no",children:o})]}),i.map(t=>(0,e.jsxs)("div",{className:"line",children:[(0,e.jsx)("span",{children:t.label}),(0,e.jsxs)("span",{children:["NT$",t.amount]})]},t.label)),(0,e.jsxs)("div",{className:"line",children:[(0,e.jsx)("span",{children:"\u904B\u8CBB"}),(0,e.jsx)("span",{children:"\u542B\u65BC\u4E0A\u65B9"})]}),(0,e.jsxs)("div",{className:"line",style:{fontWeight:700},children:[(0,e.jsx)("span",{children:"\u5DF2\u4ED8\u91D1\u984D"}),(0,e.jsxs)("span",{children:["NT$",s]})]})]}),(0,e.jsx)("p",{className:"thanks",children:"\u611F\u8B1D\u60A8\u7684\u8CFC\u8CB7\uFF0C\u6536\u64DA\u5DF2\u5BC4\u51FA\u3002"})]})}function r(){let[o,t]=(0,n.useState)(!1),[x,g]=(0,n.useState)(""),p=(0,n.useRef)(null);return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:u}),(0,e.jsx)("main",{className:"page",children:(0,e.jsx)(c,{revealed:o,source:p,type:"vertical",palette:"colorful",revealedContent:(0,e.jsx)(v,{orderNo:x}),overlay:(0,e.jsx)("div",{className:"footer",children:(0,e.jsxs)("button",{ref:p,"data-testid":"go",className:`go${o?" hidden":""}`,onClick:()=>{o||(g(`ORD-${Date.now().toString(36).toUpperCase()}`),t(!0))},disabled:o,children:["\u78BA\u8A8D\u4ED8\u6B3E NT$",s]})}),style:{width:420,maxWidth:"100%",borderRadius:28,overflow:"hidden"},children:(0,e.jsx)(h,{})})})]})}(0,m.createRoot)(document.getElementById("root")).render(f.default.createElement(r));
