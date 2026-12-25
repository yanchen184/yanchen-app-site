import{a as c}from"./c-WPLBAH2Q.js";import{b}from"./c-57MNAJFG.js";import{a as p,b as d}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var g=n(p(),1),u=n(b(),1);var o=n(p(),1);var e=n(d(),1),f=[{label:"\u5496\u5561\u8C46",amount:420},{label:"\u904B\u8CBB",amount:60}],m=f.reduce((t,a)=>t+a.amount,0),s=t=>`NT$${t.toLocaleString("zh-TW")}`;function h(){let t=new Date,a=[t.getFullYear(),String(t.getMonth()+1).padStart(2,"0"),String(t.getDate()).padStart(2,"0")].join(""),i=Math.random().toString(36).slice(2,7).toUpperCase();return`ORD-${a}-${i}`}function y(){return(0,e.jsxs)("div",{className:"card-face summary",children:[(0,e.jsx)("p",{className:"eyebrow",children:"\u4ED8\u6B3E\u78BA\u8A8D"}),(0,e.jsx)("h1",{className:"title",children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsx)("ul",{className:"items",children:f.map(t=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{children:t.label}),(0,e.jsx)("span",{children:s(t.amount)})]},t.label))}),(0,e.jsx)("div",{className:"divider"}),(0,e.jsxs)("div",{className:"total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsx)("span",{className:"total-amount",children:s(m)})]})]})}function v({orderNo:t}){return(0,e.jsxs)("div",{className:"card-face receipt",children:[(0,e.jsx)("div",{className:"check","aria-hidden":"true",children:"\u2713"}),(0,e.jsx)("h2",{className:"done",children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("p",{className:"order-label",children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("p",{className:"order-no",children:t}),(0,e.jsxs)("p",{className:"paid-amount",children:["\u5DF2\u4ED8 ",s(m)]}),(0,e.jsx)("p",{className:"thanks",children:"\u611F\u8B1D\u60A8\u7684\u8CFC\u8CB7"})]})}function r(){let[t,a]=(0,o.useState)(!1),[i,x]=(0,o.useState)(""),l=(0,o.useRef)(null);return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:N}),(0,e.jsx)(c,{revealed:t,source:l,palette:"ocean",type:"vertical",revealedContent:(0,e.jsx)(v,{orderNo:i}),overlay:(0,e.jsx)("div",{className:`overlay ${t?"is-hidden":""}`,style:{position:"absolute",inset:0},children:(0,e.jsx)("button",{ref:l,"data-testid":"go",className:"pay-btn",onClick:()=>{x(h()),a(!0)},disabled:t,children:"\u78BA\u8A8D\u4ED8\u6B3E"})}),style:{width:380,borderRadius:28,overflow:"hidden"},children:(0,e.jsx)(y,{})})]})}var N=`
  * { box-sizing: border-box; }

  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5efe6;
    font-family: "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    color: #3b2a1e;
    padding: 24px;
  }

  .card-face {
    background: #ffffff;
    min-height: 460px;
    padding: 32px 28px;
    display: flex;
    flex-direction: column;
  }

  .summary {
    padding-bottom: 104px;
  }

  .eyebrow {
    margin: 0;
    font-size: 12px;
    letter-spacing: 0.12em;
    color: #9a7b5f;
  }

  .title {
    margin: 6px 0 24px;
    font-size: 26px;
    font-weight: 700;
  }

  .items {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .items li {
    display: flex;
    justify-content: space-between;
    font-size: 16px;
  }

  .divider {
    height: 1px;
    background: #ece3d8;
    margin: 22px 0 18px;
  }

  .total {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 16px;
    font-weight: 600;
  }

  .total-amount {
    font-size: 28px;
    font-weight: 800;
    color: #1d6f8c;
  }

  .overlay {
    display: flex;
    align-items: flex-end;
    padding: 28px;
    pointer-events: none;
    transition: opacity 0.25s ease;
  }

  .overlay.is-hidden {
    opacity: 0;
  }

  .pay-btn {
    pointer-events: auto;
    width: 100%;
    height: 56px;
    border: none;
    border-radius: 16px;
    background: #3b2a1e;
    color: #fff;
    font-size: 17px;
    font-weight: 700;
    letter-spacing: 0.06em;
    cursor: pointer;
    transition: transform 0.15s ease, background 0.2s ease;
  }

  .pay-btn:hover:not(:disabled) {
    background: #1d6f8c;
    transform: translateY(-1px);
  }

  .pay-btn:active:not(:disabled) {
    transform: translateY(1px);
  }

  .pay-btn:disabled {
    cursor: default;
  }

  .receipt {
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 6px;
  }

  .check {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: #1d6f8c;
    color: #fff;
    font-size: 32px;
    line-height: 64px;
    font-weight: 700;
    margin-bottom: 10px;
  }

  .done {
    margin: 0;
    font-size: 26px;
    font-weight: 700;
  }

  .order-label {
    margin: 18px 0 0;
    font-size: 13px;
    color: #9a7b5f;
  }

  .order-no {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.04em;
    font-variant-numeric: tabular-nums;
  }

  .paid-amount {
    margin: 10px 0 0;
    font-size: 16px;
  }

  .thanks {
    margin: 18px 0 0;
    font-size: 14px;
    color: #7a6a5c;
  }
`;(0,u.createRoot)(document.getElementById("root")).render(g.default.createElement(r));
