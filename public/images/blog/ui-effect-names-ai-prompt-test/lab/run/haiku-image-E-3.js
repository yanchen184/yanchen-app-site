import{a as l}from"./c-SMUPS6KU.js";import{b as f}from"./c-57MNAJFG.js";import{a as d,b as s}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var c=n(d(),1),p=n(f(),1);var a=n(d(),1);var t=n(s(),1),u=4e3;function i(){let[e,r]=(0,a.useState)("idle"),[g,m]=(0,a.useState)(0);return(0,a.useEffect)(()=>{if(e!=="generating")return;let o=setTimeout(()=>r("done"),u);return()=>clearTimeout(o)},[e]),(0,t.jsx)("div",{className:"page",children:(0,t.jsxs)("div",{className:"card",children:[(0,t.jsxs)("div",{className:"frame",children:[e==="idle"&&(0,t.jsx)("div",{className:"placeholder",children:"\u6309\u4E0B\u300C\u7522\u751F\u300D\u958B\u59CB"}),e==="generating"&&(0,t.jsx)(l,{preset:"pixels-organic",images:["./photo.jpg"],autoReveal:!0,children:(0,t.jsx)("div",{className:"fx-target",style:{width:320,height:320,borderRadius:20}})},g),e==="done"&&(0,t.jsx)("img",{className:"result",src:"./photo.jpg",alt:"\u7522\u751F\u7684\u5716\u7247"})]}),(0,t.jsx)("button",{"data-testid":"go",className:"btn",onClick:()=>{e!=="generating"&&(m(o=>o+1),r("generating"))},disabled:e==="generating",children:e==="generating"?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"})]})})}var b=`
  * { box-sizing: border-box; }

  body {
    margin: 0;
    font-family: system-ui, -apple-system, "Microsoft JhengHei", sans-serif;
    background: #0f1115;
  }

  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
  }

  .card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    padding: 24px;
    border-radius: 24px;
    background: #181b22;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
  }

  .frame {
    position: relative;
    width: 320px;
    height: 320px;
    border-radius: 20px;
    overflow: hidden;
    background: #22262f;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .placeholder {
    color: #7b8190;
    font-size: 15px;
  }

  .fx-target {
    background: #22262f;
  }

  .result {
    width: 320px;
    height: 320px;
    object-fit: cover;
    display: block;
  }

  .btn {
    min-width: 140px;
    padding: 12px 28px;
    font-size: 16px;
    font-weight: 600;
    color: #fff;
    background: linear-gradient(135deg, #6d5bff, #3ea8ff);
    border: none;
    border-radius: 999px;
    cursor: pointer;
    transition: opacity 0.2s, transform 0.1s;
  }

  .btn:hover:not(:disabled) { opacity: 0.9; }
  .btn:active:not(:disabled) { transform: scale(0.97); }
  .btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;if(typeof document<"u"&&!document.getElementById("app-styles")){let e=document.createElement("style");e.id="app-styles",e.textContent=b,document.head.appendChild(e)}(0,p.createRoot)(document.getElementById("root")).render(c.default.createElement(i));
