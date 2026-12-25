import{b as k}from"./c-57MNAJFG.js";import{a as h,b as x}from"./c-K5K75P3W.js";import{b as t}from"./c-427Z5ASM.js";var b=t(h(),1),v=t(k(),1);var u=t(h(),1),a=t(x(),1),N=[{title:"\u7121\u9650\u5C08\u6848",detail:"\u60F3\u958B\u5E7E\u500B\u5C31\u958B\u5E7E\u500B"},{title:"\u9032\u968E\u5206\u6790",detail:"\u5B8C\u6574\u5831\u8868\uFF0C\u96A8\u6642\u532F\u51FA"},{title:"\u512A\u5148\u652F\u63F4",detail:"\u4F60\u7684\u554F\u984C\u6392\u5728\u6700\u524D\u9762"}];function g(r,s,l,i){return Array.from({length:i},(e,n)=>{let d=n/i*Math.PI*2,p="";for(let o=0;o<360;o++){let c=o/360*Math.PI*2,f=r+s*Math.sin(l*c+d),y=(f*Math.cos(c)).toFixed(1),w=(f*Math.sin(c)).toFixed(1);p+=`${o?"L":"M"}${y} ${w}`}return`${p}Z`})}var z=[{opacity:.38,paths:g(150,34,10,14)},{opacity:.55,paths:g(88,26,8,12)},{opacity:.75,paths:g(36,20,6,10)}],P=`
  html, body { margin: 0; }

  .plan-page {
    --pine: #0f3a33;
    --pine-deep: #0a2b26;
    --mint: #a5d3c1;
    --ink: #16211e;
    --muted: #586661;
    --line: #dbe1dd;
    --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100svh;
    display: grid;
    place-items: center;
    padding: 32px 20px;
    background: #e3e8e4;
    color: var(--ink);
    font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .plan-page *, .plan-page *::before { box-sizing: border-box; }

  .plan-card {
    width: 100%;
    max-width: 400px;
    overflow: hidden;
    border-radius: 14px;
    background: #fcfdfc;
    box-shadow:
      0 1px 2px rgba(10, 43, 38, .12),
      0 28px 56px -24px rgba(10, 43, 38, .42);
  }

  .plan-head {
    position: relative;
    height: 196px;
    overflow: hidden;
    display: flex;
    align-items: flex-end;
    padding: 0 32px 22px;
    background: var(--pine);
    color: #f5faf7;
  }
  .plan-engraving {
    position: absolute;
    top: 50%;
    right: -120px;
    width: 380px;
    height: 380px;
    margin-top: -190px;
    fill: none;
    stroke: var(--mint);
    stroke-width: .6;
    transition: transform 1.6s cubic-bezier(.2, .7, .2, 1);
  }
  .plan-card:hover .plan-engraving { transform: rotate(18deg); }

  .plan-name {
    position: relative;
    margin: 0;
    display: flex;
    align-items: baseline;
    gap: 10px;
    font-weight: 400;
    line-height: 1;
  }
  .plan-name span:first-child {
    font-family: var(--serif);
    font-size: 68px;
    letter-spacing: -.03em;
  }
  .plan-name span:last-child { font-size: 17px; }

  .plan-body { padding: 28px 32px 32px; }

  .plan-price {
    margin: 0;
    display: flex;
    align-items: baseline;
    gap: 8px;
  }
  .plan-period { font-size: 15px; color: var(--muted); }
  .plan-amount {
    font-family: var(--serif);
    font-size: 40px;
    line-height: 1.1;
    letter-spacing: -.01em;
    font-variant-numeric: lining-nums;
    white-space: nowrap;
  }

  .plan-features {
    list-style: none;
    margin: 24px 0 28px;
    padding: 0;
    border-top: 1px solid var(--line);
  }
  .plan-features li {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 2px 16px;
    padding: 14px 0;
    border-bottom: 1px solid var(--line);
    line-height: 1.5;
  }
  .plan-features strong { font-size: 16px; font-weight: 600; }
  .plan-features span { font-size: 14px; color: var(--muted); }

  .plan-button {
    width: 100%;
    min-height: 54px;
    padding: 12px 20px;
    border: 0;
    border-radius: 8px;
    background: var(--pine);
    color: #f5faf7;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color .2s, transform .12s;
  }
  .plan-button:hover { background: var(--pine-deep); }
  .plan-button:active { transform: scale(.985); }
  .plan-button:focus-visible { outline: 2px solid var(--pine); outline-offset: 3px; }

  .plan-status {
    min-height: 21px;
    margin: 12px 0 -8px;
    text-align: center;
    font-size: 14px;
    line-height: 1.5;
    color: var(--muted);
  }

  @media (max-width: 360px) {
    .plan-head { padding-inline: 24px; }
    .plan-body { padding-inline: 24px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .plan-engraving, .plan-button { transition: none; }
    .plan-card:hover .plan-engraving, .plan-button:active { transform: none; }
  }
`;function m({onUpgrade:r}){let[s,l]=(0,u.useState)(!1),i=()=>{l(!0),r?.()};return(0,a.jsxs)("main",{className:"plan-page",children:[(0,a.jsx)("style",{children:P}),(0,a.jsxs)("article",{className:"plan-card","aria-labelledby":"plan-name",children:[(0,a.jsxs)("header",{className:"plan-head",children:[(0,a.jsx)("svg",{className:"plan-engraving",viewBox:"-190 -190 380 380","aria-hidden":"true",children:z.map((e,n)=>(0,a.jsx)("g",{opacity:e.opacity,children:e.paths.map((d,p)=>(0,a.jsx)("path",{d},p))},n))}),(0,a.jsxs)("h1",{className:"plan-name",id:"plan-name",children:[(0,a.jsx)("span",{children:"Pro"}),(0,a.jsx)("span",{children:"\u65B9\u6848"})]})]}),(0,a.jsxs)("div",{className:"plan-body",children:[(0,a.jsxs)("p",{className:"plan-price",children:[(0,a.jsx)("span",{className:"plan-period",children:"\u6BCF\u6708"}),(0,a.jsx)("span",{className:"plan-amount",children:"NT$300"})]}),(0,a.jsx)("ul",{className:"plan-features",children:N.map(({title:e,detail:n})=>(0,a.jsxs)("li",{children:[(0,a.jsx)("strong",{children:e}),(0,a.jsx)("span",{children:n})]},e))}),(0,a.jsx)("button",{type:"button",className:"plan-button","data-testid":"go",onClick:i,children:"\u5347\u7D1A Pro"}),(0,a.jsx)("p",{className:"plan-status",role:"status",children:s?"\u5DF2\u9078\u64C7 Pro \u65B9\u6848":""})]})]})]})}(0,v.createRoot)(document.getElementById("root")).render(b.default.createElement(m));
