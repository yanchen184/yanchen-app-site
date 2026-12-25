import{a as r}from"./c-BORD4HDR.js";import{b as l}from"./c-57MNAJFG.js";import{a as p,b as o}from"./c-K5K75P3W.js";import{b as t}from"./c-427Z5ASM.js";var s=t(p(),1),n=t(l(),1);var e=t(o(),1),c=["\u7121\u9650\u5C08\u6848\u6578\u91CF","\u9032\u968E\u6578\u64DA\u5206\u6790","\u512A\u5148\u5BA2\u670D\u652F\u63F4"],d=`
  body {
    margin: 0;
    background: #0b0d12;
  }
  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    background: #0b0d12;
    font-family: system-ui, "Noto Sans TC", "Microsoft JhengHei", sans-serif;
  }
  .card {
    width: min(360px, 90vw);
    box-sizing: border-box;
    padding: 32px;
    background: #151923;
    color: #e2e2e2;
    border: 1px solid #262c3a;
    border-radius: 20px;
  }
  .eyebrow {
    margin: 0;
    color: #9ca3af;
    font-size: 14px;
    letter-spacing: 0.08em;
  }
  .title {
    margin: 8px 0 0;
    font-size: 28px;
    font-weight: 600;
    line-height: 1.2;
    color: #e2e2e2;
  }
  .price {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin: 16px 0 20px;
  }
  .amount {
    font-size: 36px;
    font-weight: 700;
    line-height: 1;
    color: #e2e2e2;
  }
  .per {
    color: #9ca3af;
    font-size: 16px;
  }
  .features {
    list-style: none;
    margin: 0 0 28px;
    padding: 0;
    display: grid;
    gap: 10px;
  }
  .features li {
    color: #e2e2e2;
    font-size: 15px;
  }
  .cta-wrap {
    width: 100%;
  }
  .cta {
    width: 100%;
    padding: 14px 20px;
    border: 0;
    border-radius: 12px;
    background: #1d4ed8;
    color: #ffffff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
  }
  .cta:focus-visible {
    outline: 2px solid #93c5fd;
    outline-offset: 3px;
  }
`;function a(){return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:d}),(0,e.jsxs)("section",{className:"card","aria-labelledby":"plan-title",children:[(0,e.jsx)("p",{className:"eyebrow",children:"\u65B9\u6848"}),(0,e.jsx)("h2",{id:"plan-title",className:"title",children:"Pro"}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{className:"amount",children:"NT$300"}),(0,e.jsx)("span",{className:"per",children:"/ \u6708"})]}),(0,e.jsx)("ul",{className:"features",children:c.map(i=>(0,e.jsxs)("li",{children:["\u2713 ",i]},i))}),(0,e.jsx)("div",{className:"cta-wrap",children:(0,e.jsx)(r,{preset:"chromatic",theme:"dark",strength:1,variant:"button",children:(0,e.jsx)("button",{type:"button",className:"cta","data-testid":"go",children:"\u5347\u7D1A Pro"})})})]})]})}(0,n.createRoot)(document.getElementById("root")).render(s.default.createElement(a));
