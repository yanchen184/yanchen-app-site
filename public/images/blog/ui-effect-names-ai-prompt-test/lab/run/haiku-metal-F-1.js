import{a as s}from"./c-BORD4HDR.js";import{b as l}from"./c-57MNAJFG.js";import{a as p,b as o}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var n=a(p(),1),r=a(l(),1);var e=a(o(),1),d=`
  * { box-sizing: border-box; }
  body { margin: 0; background: #0b0b0f; }
  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: #0b0b0f;
    font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", "PingFang TC", sans-serif;
    color: #e5e5e5;
  }
  .card {
    width: 100%;
    max-width: 340px;
    background: #16161d;
    border: 1px solid #2a2a35;
    border-radius: 20px;
    padding: 32px 28px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
  }
  .tag {
    font-size: 13px;
    letter-spacing: 0.08em;
    color: #9a9aa8;
    text-transform: uppercase;
  }
  .name {
    margin: 8px 0 0;
    font-size: 28px;
    font-weight: 700;
    color: #ffffff;
  }
  .price {
    margin: 16px 0 0;
    display: flex;
    align-items: baseline;
    gap: 6px;
  }
  .amount {
    font-size: 40px;
    font-weight: 700;
    color: #ffffff;
  }
  .unit {
    font-size: 15px;
    color: #9a9aa8;
  }
  .list {
    list-style: none;
    padding: 0;
    margin: 24px 0 28px;
    display: grid;
    gap: 12px;
  }
  .list li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 15px;
    color: #d4d4dc;
  }
  .check {
    color: #7dd3a8;
    font-weight: 700;
  }
  .cta {
    width: 100%;
    height: 48px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: #ffffff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
  }
  .cta:focus-visible {
    outline: 2px solid #7dd3a8;
    outline-offset: 3px;
  }
`,c=["\u7121\u9650\u5C08\u6848","\u9032\u968E\u5206\u6790\u5831\u8868","\u512A\u5148\u5BA2\u670D\u652F\u63F4"];function t(){return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:d}),(0,e.jsxs)("section",{className:"card","aria-labelledby":"plan-name",children:[(0,e.jsx)("div",{className:"tag",children:"\u65B9\u6848"}),(0,e.jsx)("h2",{id:"plan-name",className:"name",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{className:"amount",children:"NT$300"}),(0,e.jsx)("span",{className:"unit",children:"/ \u6708"})]}),(0,e.jsx)("ul",{className:"list",children:c.map(i=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"check","aria-hidden":"true",children:"\u2713"}),(0,e.jsx)("span",{children:i})]},i))}),(0,e.jsx)(s,{preset:"chromatic",strength:.9,style:{display:"flex",width:"100%"},children:(0,e.jsx)("button",{type:"button","data-testid":"go",className:"cta",children:"\u5347\u7D1A Pro"})})]})]})}(0,r.createRoot)(document.getElementById("root")).render(n.default.createElement(t));
