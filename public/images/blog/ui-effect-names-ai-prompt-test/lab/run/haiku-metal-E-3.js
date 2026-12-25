import{a as r}from"./c-BORD4HDR.js";import{b as p}from"./c-57MNAJFG.js";import{a as s,b as i}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var o=a(s(),1),n=a(p(),1);var e=a(i(),1),l=`
  * { box-sizing: border-box; }

  body {
    margin: 0;
  }

  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: radial-gradient(circle at top, #1f2430 0%, #0b0d12 70%);
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", "PingFang TC", sans-serif;
    color: #e2e2e2;
  }

  .card {
    width: 100%;
    max-width: 340px;
    padding: 32px 28px;
    border-radius: 20px;
    background: #14171f;
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45);
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .eyebrow {
    margin: 0 0 4px;
    font-size: 12px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #8b93a7;
  }

  .plan-name {
    margin: 0;
    font-size: 28px;
    font-weight: 600;
    color: #f2f2f2;
  }

  .price {
    margin: 0;
    display: flex;
    align-items: baseline;
    gap: 6px;
  }

  .amount {
    font-size: 40px;
    font-weight: 700;
    color: #ffffff;
  }

  .per {
    font-size: 15px;
    color: #8b93a7;
  }

  .features {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .features li {
    position: relative;
    padding-left: 28px;
    font-size: 15px;
    line-height: 1.5;
    color: #c9cdd8;
  }

  .features li::before {
    content: "";
    position: absolute;
    left: 4px;
    top: 7px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: linear-gradient(135deg, #e8e8ee, #8d93a3);
  }

  .cta-wrap {
    width: 100%;
    margin-top: 8px;
  }

  .cta {
    width: 100%;
    padding: 14px 20px;
    border: none;
    border-radius: 999px;
    background: #e2e2e2;
    color: #0b0d12;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
    transition: transform 0.15s ease, filter 0.15s ease;
  }

  .cta:hover {
    filter: brightness(1.05);
  }

  .cta:active {
    transform: scale(0.98);
  }

  .cta:focus-visible {
    outline: 2px solid #8fb4ff;
    outline-offset: 3px;
  }
`;function t(){return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:l}),(0,e.jsxs)("article",{className:"card","aria-labelledby":"plan-title",children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("p",{className:"eyebrow",children:"\u65B9\u6848"}),(0,e.jsx)("h2",{id:"plan-title",className:"plan-name",children:"Pro"})]}),(0,e.jsxs)("p",{className:"price",children:[(0,e.jsx)("span",{className:"amount",children:"NT$300"}),(0,e.jsx)("span",{className:"per",children:"/ \u6BCF\u6708"})]}),(0,e.jsxs)("ul",{className:"features",children:[(0,e.jsx)("li",{children:"\u7121\u9650\u5C08\u6848\u6578\u91CF"}),(0,e.jsx)("li",{children:"\u9032\u968E\u6578\u64DA\u5206\u6790\u5831\u8868"}),(0,e.jsx)("li",{children:"\u512A\u5148\u5BA2\u670D\u652F\u63F4"})]}),(0,e.jsx)("div",{className:"cta-wrap",children:(0,e.jsx)(r,{preset:"chromatic",strength:1,variant:"button",children:(0,e.jsx)("button",{type:"button",className:"cta","data-testid":"go",children:"\u5347\u7D1A Pro"})})})]})]})}(0,n.createRoot)(document.getElementById("root")).render(o.default.createElement(t));
