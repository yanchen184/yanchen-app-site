import{b as g}from"./c-57MNAJFG.js";import{a as o,b as s}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var d=a(o(),1),l=a(g(),1);var p=a(o(),1),e=a(s(),1),x=`
  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    min-height: 100vh;
    background: radial-gradient(circle at 20% 20%, #1e1b4b 0%, #0f0a1f 45%, #05030d 100%);
    font-family: "Noto Sans TC", "Microsoft JhengHei", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    color: #e9e7f5;
  }

  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 48px 20px;
  }

  .card {
    position: relative;
    width: 100%;
    max-width: 380px;
    padding: 40px 32px 32px;
    border-radius: 24px;
    background: linear-gradient(160deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.02) 100%);
    border: 1px solid rgba(255,255,255,0.12);
    backdrop-filter: blur(18px);
    box-shadow:
      0 30px 60px -20px rgba(0,0,0,0.6),
      inset 0 1px 0 rgba(255,255,255,0.15);
    overflow: hidden;
    transition: transform 0.4s ease, box-shadow 0.4s ease;
  }

  .card:hover {
    transform: translateY(-4px);
    box-shadow:
      0 40px 80px -20px rgba(124,58,237,0.45),
      inset 0 1px 0 rgba(255,255,255,0.2);
  }

  .card::before {
    content: "";
    position: absolute;
    top: -120px;
    right: -120px;
    width: 280px;
    height: 280px;
    background: radial-gradient(circle, rgba(168,85,247,0.35), transparent 70%);
    pointer-events: none;
  }

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 12px;
    letter-spacing: 0.08em;
    font-weight: 600;
    color: #e9d5ff;
    background: rgba(168,85,247,0.15);
    border: 1px solid rgba(192,132,252,0.35);
  }

  .plan-name {
    margin-top: 20px;
    font-size: 28px;
    font-weight: 700;
    letter-spacing: 0.02em;
    background: linear-gradient(90deg, #f5f3ff, #c4b5fd);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }

  .desc {
    margin-top: 6px;
    font-size: 14px;
    color: rgba(233,231,245,0.6);
  }

  .price {
    margin-top: 28px;
    display: flex;
    align-items: baseline;
    gap: 6px;
  }

  .price-currency {
    font-size: 18px;
    font-weight: 500;
    color: rgba(233,231,245,0.7);
  }

  .price-amount {
    font-size: 52px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1;
  }

  .price-unit {
    font-size: 14px;
    color: rgba(233,231,245,0.55);
  }

  .divider {
    height: 1px;
    margin: 28px 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent);
  }

  .features {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .feature {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 15px;
    color: rgba(233,231,245,0.9);
  }

  .check {
    flex-shrink: 0;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: linear-gradient(135deg, #a855f7, #6366f1);
    box-shadow: 0 4px 12px rgba(168,85,247,0.4);
  }

  .check svg { width: 12px; height: 12px; }

  .btn {
    position: relative;
    margin-top: 32px;
    width: 100%;
    padding: 16px;
    border: none;
    border-radius: 14px;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: #fff;
    cursor: pointer;
    background: linear-gradient(135deg, #a855f7 0%, #6366f1 100%);
    box-shadow: 0 12px 28px -8px rgba(124,58,237,0.7), inset 0 1px 0 rgba(255,255,255,0.25);
    transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
  }

  .btn:hover {
    transform: translateY(-2px);
    filter: brightness(1.08);
    box-shadow: 0 16px 36px -8px rgba(124,58,237,0.85), inset 0 1px 0 rgba(255,255,255,0.3);
  }

  .btn:active { transform: translateY(0) scale(0.98); }

  .btn:focus-visible {
    outline: 2px solid #c4b5fd;
    outline-offset: 3px;
  }
`,f=["\u7121\u9650\u6B21\u6578\u5C08\u6848\u8207\u96F2\u7AEF\u540C\u6B65","\u9032\u968E\u5206\u6790\u5831\u8868\u8207\u532F\u51FA\u529F\u80FD","\u512A\u5148\u5BA2\u670D\u8207\u5C08\u5C6C\u652F\u63F4"];function b(){return(0,e.jsx)("svg",{viewBox:"0 0 12 12",fill:"none","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M2.5 6.2L5 8.5L9.5 3.8",stroke:"#fff",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round"})})}function r(){let[t,n]=(0,p.useState)(!1),c=()=>{n(!0),setTimeout(()=>n(!1),1200)};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:x}),(0,e.jsx)("main",{className:"page",children:(0,e.jsxs)("section",{className:"card","aria-labelledby":"plan-title",children:[(0,e.jsx)("span",{className:"badge",children:"\u2605 \u63A8\u85A6\u65B9\u6848"}),(0,e.jsx)("h2",{id:"plan-title",className:"plan-name",children:"Pro \u65B9\u6848"}),(0,e.jsx)("p",{className:"desc",children:"\u70BA\u5C08\u696D\u4F7F\u7528\u8005\u6253\u9020\u7684\u5B8C\u6574\u9AD4\u9A57"}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{className:"price-currency",children:"NT$"}),(0,e.jsx)("span",{className:"price-amount",children:"300"}),(0,e.jsx)("span",{className:"price-unit",children:"/ \u6708"})]}),(0,e.jsx)("div",{className:"divider"}),(0,e.jsx)("ul",{className:"features",children:f.map(i=>(0,e.jsxs)("li",{className:"feature",children:[(0,e.jsx)("span",{className:"check",children:(0,e.jsx)(b,{})}),i]},i))}),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"btn",onClick:c,disabled:t,style:t?{opacity:.75,cursor:"wait"}:void 0,children:t?"\u8655\u7406\u4E2D\u2026":"\u5347\u7D1A Pro"})]})})]})}(0,l.createRoot)(document.getElementById("root")).render(d.default.createElement(r));
