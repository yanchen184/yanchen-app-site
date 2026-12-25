import{a as c}from"./c-SMUPS6KU.js";import{b as g}from"./c-57MNAJFG.js";import{a as s,b as d}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var p=o(s(),1),m=o(g(),1);var i=o(s(),1);var e=o(d(),1),b=`
  * { box-sizing: border-box; }
  body {
    margin: 0;
    min-height: 100vh;
    display: grid;
    place-items: center;
    background: #0f1115;
    font-family: system-ui, -apple-system, "Segoe UI", "Noto Sans TC", sans-serif;
  }
  .card {
    width: 320px;
    background: #1a1d24;
    border-radius: 20px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
  }
  .frame {
    width: 320px;
    height: 320px;
    border-radius: 16px;
    overflow: hidden;
    background: #232832;
    position: relative;
  }
  .frame img,
  .frame .fx {
    width: 320px;
    height: 320px;
    display: block;
    object-fit: cover;
  }
  .placeholder {
    width: 100%;
    height: 100%;
    display: grid;
    place-items: center;
    color: #6b7280;
    font-size: 14px;
  }
  .btn {
    width: 100%;
    height: 44px;
    border: none;
    border-radius: 12px;
    background: linear-gradient(135deg, #7c5cff, #3ea6ff);
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.2s, transform 0.1s;
  }
  .btn:hover:not(:disabled) { opacity: 0.9; }
  .btn:active:not(:disabled) { transform: scale(0.98); }
  .btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`,l="./photo.jpg",u=4e3;function r(){let[t,n]=(0,i.useState)("idle");(0,i.useEffect)(()=>{if(t!=="generating")return;let f=setTimeout(()=>n("done"),u);return()=>clearTimeout(f)},[t]);let a=t==="generating";return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:b}),(0,e.jsxs)("main",{className:"card",children:[(0,e.jsxs)("div",{className:"frame",children:[t==="idle"&&(0,e.jsx)("div",{className:"placeholder",children:"\u6309\u4E0B\u300C\u7522\u751F\u300D\u958B\u59CB"}),a&&(0,e.jsx)(c,{className:"fx",preset:"pixels-organic",images:[l],autoReveal:!0,children:(0,e.jsx)("div",{className:"fx",style:{width:320,height:320,borderRadius:16}})}),t==="done"&&(0,e.jsx)("img",{src:l,alt:"AI \u7522\u751F\u7684\u5716\u7247"})]}),(0,e.jsx)("button",{"data-testid":"go",className:"btn",onClick:()=>n("generating"),disabled:a,children:a?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"})]})]})}(0,m.createRoot)(document.getElementById("root")).render(p.default.createElement(r));
