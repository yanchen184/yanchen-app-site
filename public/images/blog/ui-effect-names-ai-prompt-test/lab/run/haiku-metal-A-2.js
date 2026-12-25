import{b as g}from"./c-57MNAJFG.js";import{a as o,b as s}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var l=a(o(),1),d=a(g(),1);var p=a(o(),1),e=a(s(),1),x=[{title:"\u7121\u9650\u5C08\u6848",desc:"\u4E0D\u8A2D\u4E0A\u9650\uFF0C\u6240\u6709\u5C08\u6848\u90FD\u80FD\u540C\u6642\u9032\u884C\u8207\u7BA1\u7406"},{title:"\u9032\u968E\u5206\u6790\u5831\u8868",desc:"\u5373\u6642\u638C\u63E1\u6210\u9577\u8DA8\u52E2\uFF0C\u652F\u63F4\u532F\u51FA PDF \u8207 Excel"},{title:"\u512A\u5148\u5BA2\u670D\u652F\u63F4",desc:"\u5C08\u5C6C\u5BA2\u670D\u5718\u968A\uFF0C24 \u5C0F\u6642\u5167\u56DE\u8986\u60A8\u7684\u554F\u984C"}],f=`
  * { box-sizing: border-box; }
  body { margin: 0; }

  .pricing-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 48px 20px;
    background:
      radial-gradient(circle at 20% 10%, rgba(212, 175, 55, 0.18), transparent 40%),
      radial-gradient(circle at 85% 90%, rgba(99, 102, 241, 0.22), transparent 45%),
      linear-gradient(160deg, #0b0b10 0%, #14121c 100%);
    font-family: "Noto Sans TC", "Microsoft JhengHei", "PingFang TC", system-ui, sans-serif;
    color: #f5f1e6;
  }

  .plan-card {
    position: relative;
    width: 100%;
    max-width: 420px;
    padding: 44px 36px 36px;
    border-radius: 28px;
    background: linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02));
    border: 1px solid rgba(212, 175, 55, 0.35);
    box-shadow:
      0 30px 80px -20px rgba(0, 0, 0, 0.7),
      inset 0 1px 0 rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(18px);
    overflow: hidden;
    animation: rise 0.8s cubic-bezier(.2,.7,.2,1) both;
  }

  .plan-card::before {
    content: "";
    position: absolute;
    top: -120px;
    right: -120px;
    width: 260px;
    height: 260px;
    background: radial-gradient(circle, rgba(212, 175, 55, 0.35), transparent 70%);
    pointer-events: none;
  }

  .badge {
    display: inline-block;
    padding: 6px 14px;
    border-radius: 999px;
    font-size: 12px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #d4af37;
    border: 1px solid rgba(212, 175, 55, 0.4);
    background: rgba(212, 175, 55, 0.08);
  }

  .plan-name {
    margin: 22px 0 6px;
    font-family: "Playfair Display", Georgia, "Times New Roman", serif;
    font-size: 34px;
    font-weight: 600;
    letter-spacing: 0.02em;
  }

  .plan-sub {
    margin: 0;
    font-size: 14px;
    color: rgba(245, 241, 230, 0.6);
  }

  .price-row {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin: 28px 0 28px;
  }
  .price-currency {
    font-size: 20px;
    color: #d4af37;
  }
  .price-amount {
    font-family: Georgia, serif;
    font-size: 56px;
    font-weight: 700;
    line-height: 1;
    background: linear-gradient(135deg, #f7e7a1, #d4af37 60%, #b8902a);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .price-period {
    font-size: 15px;
    color: rgba(245, 241, 230, 0.55);
  }

  .divider {
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(212,175,55,0.5), transparent);
    margin-bottom: 24px;
  }

  .feature-list {
    list-style: none;
    margin: 0 0 32px;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .feature-item {
    display: flex;
    gap: 14px;
    align-items: flex-start;
  }
  .check {
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    margin-top: 1px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: linear-gradient(135deg, #f7e7a1, #d4af37);
    color: #1a1608;
  }
  .feature-title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 4px;
  }
  .feature-desc {
    font-size: 13px;
    line-height: 1.6;
    color: rgba(245, 241, 230, 0.6);
  }

  .cta {
    width: 100%;
    padding: 16px 0;
    border: none;
    border-radius: 16px;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #1a1608;
    background: linear-gradient(135deg, #f7e7a1 0%, #d4af37 55%, #b8902a 100%);
    box-shadow: 0 12px 30px -10px rgba(212, 175, 55, 0.6);
    cursor: pointer;
    transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
  }
  .cta:hover {
    transform: translateY(-2px);
    filter: brightness(1.05);
    box-shadow: 0 18px 40px -10px rgba(212, 175, 55, 0.75);
  }
  .cta:active { transform: translateY(0); }
  .cta:focus-visible {
    outline: 2px solid #f7e7a1;
    outline-offset: 3px;
  }

  .note {
    margin: 16px 0 0;
    text-align: center;
    font-size: 12px;
    color: rgba(245, 241, 230, 0.45);
  }

  @keyframes rise {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
`;function m(){return(0,e.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"3",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:(0,e.jsx)("polyline",{points:"20 6 9 17 4 12"})})}function i(){let[t,n]=(0,p.useState)("idle"),c=()=>{n("loading"),setTimeout(()=>n("done"),800)};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:f}),(0,e.jsx)("main",{className:"pricing-page",children:(0,e.jsxs)("section",{className:"plan-card","aria-labelledby":"plan-title",children:[(0,e.jsx)("span",{className:"badge",children:"Most Popular"}),(0,e.jsx)("h1",{id:"plan-title",className:"plan-name",children:"Pro"}),(0,e.jsx)("p",{className:"plan-sub",children:"\u70BA\u5C08\u696D\u4EBA\u58EB\u8207\u6210\u9577\u4E2D\u7684\u5718\u968A\u6253\u9020"}),(0,e.jsxs)("div",{className:"price-row",children:[(0,e.jsx)("span",{className:"price-currency",children:"NT$"}),(0,e.jsx)("span",{className:"price-amount",children:"300"}),(0,e.jsx)("span",{className:"price-period",children:"/ \u6BCF\u6708"})]}),(0,e.jsx)("div",{className:"divider"}),(0,e.jsx)("ul",{className:"feature-list",children:x.map(r=>(0,e.jsxs)("li",{className:"feature-item",children:[(0,e.jsx)("span",{className:"check",children:(0,e.jsx)(m,{})}),(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"feature-title",children:r.title}),(0,e.jsx)("div",{className:"feature-desc",children:r.desc})]})]},r.title))}),(0,e.jsx)("button",{type:"button",className:"cta","data-testid":"go",onClick:c,disabled:t==="loading",children:t==="loading"?"\u8655\u7406\u4E2D\u2026":t==="done"?"\u5DF2\u5347\u7D1A\u70BA Pro \u2713":"\u5347\u7D1A Pro"}),(0,e.jsx)("p",{className:"note",children:"\u96A8\u6642\u53EF\u53D6\u6D88\uFF0C\u4E0D\u9700\u7D81\u7D04"})]})})]})}(0,d.createRoot)(document.getElementById("root")).render(l.default.createElement(i));
