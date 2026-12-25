import{b as c}from"./c-57MNAJFG.js";import{a as i,b as o}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var p=a(i(),1),d=a(c(),1);var s=a(i(),1),e=a(o(),1),l=`
  * { box-sizing: border-box; }

  .page {
    min-height: 100vh;
    margin: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 48px 16px;
    background:
      radial-gradient(900px 500px at 10% -10%, rgba(124, 92, 255, 0.35), transparent 60%),
      radial-gradient(800px 500px at 110% 110%, rgba(0, 200, 255, 0.25), transparent 60%),
      #0b0b14;
    font-family: "Segoe UI", "Microsoft JhengHei", "PingFang TC", system-ui, sans-serif;
    color: #f4f4fb;
  }

  .card-wrap {
    position: relative;
    width: 100%;
    max-width: 380px;
    border-radius: 28px;
    padding: 1.5px;
    background: linear-gradient(140deg, rgba(255,255,255,0.55), rgba(255,255,255,0.05) 40%, rgba(124,92,255,0.6));
    box-shadow: 0 30px 80px -20px rgba(0,0,0,0.7), 0 0 60px -10px rgba(124,92,255,0.35);
    transition: transform .5s cubic-bezier(.2,.8,.2,1), box-shadow .5s ease;
  }
  .card-wrap:hover {
    transform: translateY(-6px);
    box-shadow: 0 40px 90px -20px rgba(0,0,0,0.8), 0 0 80px -6px rgba(124,92,255,0.5);
  }

  .card {
    position: relative;
    overflow: hidden;
    border-radius: 26.5px;
    padding: 36px 32px 32px;
    background: linear-gradient(180deg, rgba(28,26,48,0.96), rgba(12,12,22,0.98));
  }

  .card::before {
    content: "";
    position: absolute;
    top: -120px;
    left: 50%;
    width: 320px;
    height: 240px;
    transform: translateX(-50%);
    background: radial-gradient(closest-side, rgba(168,140,255,0.35), transparent);
    pointer-events: none;
  }

  .badge {
    position: absolute;
    top: 22px;
    right: 22px;
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 11px;
    letter-spacing: .08em;
    font-weight: 600;
    color: #1a1033;
    background: linear-gradient(90deg, #f6d365, #fda085);
  }

  .plan-name {
    margin: 0;
    font-size: 13px;
    letter-spacing: .22em;
    text-transform: uppercase;
    color: #b9aef0;
    font-weight: 600;
  }

  .plan-desc {
    margin: 8px 0 0;
    font-size: 14px;
    color: #8d89a8;
  }

  .price-row {
    display: flex;
    align-items: flex-end;
    gap: 6px;
    margin: 28px 0 4px;
  }
  .currency {
    font-size: 20px;
    font-weight: 500;
    color: #c9c3ea;
    margin-bottom: 10px;
  }
  .amount {
    font-size: 60px;
    line-height: 1;
    font-weight: 700;
    letter-spacing: -.03em;
    background: linear-gradient(120deg, #ffffff 30%, #bba7ff 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .period {
    margin-bottom: 8px;
    font-size: 14px;
    color: #8d89a8;
  }

  .divider {
    height: 1px;
    margin: 24px 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent);
  }

  .features {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 16px;
  }
  .feature {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 15px;
    color: #e4e1f5;
  }
  .check {
    flex: 0 0 auto;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: linear-gradient(135deg, rgba(124,92,255,0.35), rgba(0,200,255,0.25));
    border: 1px solid rgba(190,170,255,0.35);
  }
  .check svg { width: 12px; height: 12px; }

  .cta {
    position: relative;
    overflow: hidden;
    width: 100%;
    margin-top: 32px;
    padding: 16px 20px;
    border: none;
    border-radius: 16px;
    cursor: pointer;
    font: inherit;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: .04em;
    color: #ffffff;
    background: linear-gradient(120deg, #7c5cff, #4fa8ff 55%, #00d4ff);
    box-shadow: 0 12px 30px -8px rgba(124,92,255,0.7), inset 0 1px 0 rgba(255,255,255,0.25);
    transition: transform .2s ease, box-shadow .3s ease, filter .3s ease;
  }
  .cta::after {
    content: "";
    position: absolute;
    top: 0;
    left: -75%;
    width: 50%;
    height: 100%;
    background: linear-gradient(100deg, transparent, rgba(255,255,255,0.45), transparent);
    transform: skewX(-20deg);
    transition: left .7s ease;
  }
  .cta:hover {
    transform: translateY(-2px);
    box-shadow: 0 18px 40px -8px rgba(124,92,255,0.9), inset 0 1px 0 rgba(255,255,255,0.3);
    filter: brightness(1.06);
  }
  .cta:hover::after { left: 125%; }
  .cta:active { transform: translateY(0) scale(.98); }
  .cta:focus-visible {
    outline: 2px solid #bba7ff;
    outline-offset: 3px;
  }
  .cta-note {
    margin: 14px 0 0;
    text-align: center;
    font-size: 12px;
    color: #6f6b8a;
  }
  .cta-done {
    background: linear-gradient(120deg, #1fd1a5, #2bd67b);
  }
`,f=["\u7121\u9650\u5C08\u6848\u8207\u5132\u5B58\u7A7A\u9593","\u9032\u968E\u6578\u64DA\u5206\u6790\u8207\u5373\u6642\u5831\u8868","\u512A\u5148\u5BA2\u670D\u8207\u5C08\u5C6C\u6280\u8853\u652F\u63F4"];function x(){return(0,e.jsx)("svg",{viewBox:"0 0 12 12",fill:"none","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M2.5 6.2L4.9 8.5L9.5 3.8",stroke:"#d8ccff",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round"})})}function t(){let[r,g]=(0,s.useState)(!1);return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:l}),(0,e.jsx)("main",{className:"page",children:(0,e.jsx)("div",{className:"card-wrap",children:(0,e.jsxs)("section",{className:"card",children:[(0,e.jsx)("span",{className:"badge",children:"\u6700\u53D7\u6B61\u8FCE"}),(0,e.jsx)("h2",{className:"plan-name",children:"Pro"}),(0,e.jsx)("p",{className:"plan-desc",children:"\u70BA\u6210\u9577\u4E2D\u7684\u5718\u968A\u6253\u9020\u7684\u5B8C\u6574\u9AD4\u9A57"}),(0,e.jsxs)("div",{className:"price-row",children:[(0,e.jsx)("span",{className:"currency",children:"NT$"}),(0,e.jsx)("span",{className:"amount",children:"300"}),(0,e.jsx)("span",{className:"period",children:"/ \u6708"})]}),(0,e.jsx)("div",{className:"divider"}),(0,e.jsx)("ul",{className:"features",children:f.map(n=>(0,e.jsxs)("li",{className:"feature",children:[(0,e.jsx)("span",{className:"check",children:(0,e.jsx)(x,{})}),n]},n))}),(0,e.jsx)("button",{type:"button","data-testid":"go",className:`cta${r?" cta-done":""}`,onClick:()=>g(!0),children:r?"\u5DF2\u5347\u7D1A\u70BA Pro \u2713":"\u5347\u7D1A Pro"}),(0,e.jsx)("p",{className:"cta-note",children:"\u96A8\u6642\u53EF\u53D6\u6D88\uFF0C\u4E0D\u53E6\u6536\u8CBB"})]})})})]})}(0,d.createRoot)(document.getElementById("root")).render(p.default.createElement(t));
