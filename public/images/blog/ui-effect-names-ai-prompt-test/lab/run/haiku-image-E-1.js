import{a as c}from"./c-SMUPS6KU.js";import{b as m}from"./c-57MNAJFG.js";import{a as s,b as d}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var p=o(s(),1),l=o(m(),1);var i=o(s(),1);var e=o(d(),1),f=4e3,b=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #0f1115;
    font-family: system-ui, "Microsoft JhengHei", sans-serif;
  }
  .card-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
  }
  .frame {
    position: relative;
    width: 320px;
    height: 320px;
    border-radius: 20px;
    overflow: hidden;
    background: #1b1e26;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
  }
  .placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #6b7280;
    font-size: 15px;
  }
  .fx-box {
    width: 320px;
    height: 320px;
    border-radius: 20px;
  }
  .result {
    display: block;
    width: 320px;
    height: 320px;
    object-fit: cover;
  }
  .btn {
    min-width: 140px;
    padding: 12px 24px;
    border: none;
    border-radius: 999px;
    background: #6366f1;
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s, opacity 0.2s;
  }
  .btn:hover:not(:disabled) { background: #4f46e5; }
  .btn:disabled { opacity: 0.6; cursor: not-allowed; }
`;function r(){let[t,a]=(0,i.useState)("idle");(0,i.useEffect)(()=>{if(t!=="generating")return;let g=setTimeout(()=>a("done"),f);return()=>clearTimeout(g)},[t]);let n=t==="generating";return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:b}),(0,e.jsxs)("div",{className:"card-wrap",children:[(0,e.jsxs)("div",{className:"frame",children:[t==="idle"&&(0,e.jsx)("div",{className:"placeholder",children:"\u6309\u4E0B\u300C\u7522\u751F\u300D\u958B\u59CB"}),t==="generating"&&(0,e.jsx)(c,{preset:"pixels-organic",images:["./photo.jpg"],autoReveal:!0,children:(0,e.jsx)("div",{className:"fx-box"})}),t==="done"&&(0,e.jsx)("img",{className:"result",src:"./photo.jpg",alt:"\u7522\u751F\u7D50\u679C"})]}),(0,e.jsx)("button",{"data-testid":"go",className:"btn",disabled:n,onClick:()=>a("generating"),children:n?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"})]})]})}(0,l.createRoot)(document.getElementById("root")).render(p.default.createElement(r));
