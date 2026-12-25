import{a as c}from"./c-SMUPS6KU.js";import{b as g}from"./c-57MNAJFG.js";import{a as s,b as d}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var l=o(s(),1),f=o(g(),1);var i=o(s(),1);var e=o(d(),1),p="./photo.jpg",u=4e3;function r(){let[t,n]=(0,i.useState)("idle");(0,i.useEffect)(()=>{if(t!=="generating")return;let m=setTimeout(()=>n("done"),u);return()=>clearTimeout(m)},[t]);let a=t==="generating";return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:`
        .page {
          min-height: 100vh;
          margin: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0f1115;
          font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
        }
        .card {
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding: 20px;
          border-radius: 24px;
          background: #181b22;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
        }
        .frame {
          width: 320px;
          height: 320px;
          border-radius: 20px;
          overflow: hidden;
          position: relative;
          background: #222630;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .frame img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .fx {
          width: 320px;
          height: 320px;
          border-radius: 20px;
        }
        .placeholder {
          color: #7a8090;
          font-size: 15px;
        }
        .btn {
          height: 48px;
          border: none;
          border-radius: 14px;
          background: linear-gradient(135deg, #7c5cff, #3ec8ff);
          color: #fff;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: opacity 0.2s, transform 0.1s;
        }
        .btn:hover:not(:disabled) {
          opacity: 0.9;
        }
        .btn:active:not(:disabled) {
          transform: scale(0.98);
        }
        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}),(0,e.jsxs)("div",{className:"card",children:[(0,e.jsxs)("div",{className:"frame",children:[a&&(0,e.jsx)(c,{preset:"pixels-organic",images:[p],autoReveal:!0,children:(0,e.jsx)("div",{className:"fx"})}),t==="done"&&(0,e.jsx)("img",{src:p,alt:"AI \u7522\u751F\u7684\u5716\u7247"}),t==="idle"&&(0,e.jsx)("span",{className:"placeholder",children:"\u6309\u4E0B\u7522\u751F\u958B\u59CB"})]}),(0,e.jsx)("button",{type:"button",className:"btn","data-testid":"go",onClick:()=>n("generating"),disabled:a,children:a?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"})]})]})}(0,f.createRoot)(document.getElementById("root")).render(l.default.createElement(r));
