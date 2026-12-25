import{a as d}from"./c-SMUPS6KU.js";import{b as m}from"./c-57MNAJFG.js";import{a as n,b as s}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var c=o(n(),1),p=o(m(),1);var a=o(n(),1);var e=o(s(),1),l="./photo.jpg",f=4e3;function r(){let[t,i]=(0,a.useState)("idle");return(0,a.useEffect)(()=>{if(t!=="loading")return;let g=setTimeout(()=>i("done"),f);return()=>clearTimeout(g)},[t]),(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("style",{children:`
        * { box-sizing: border-box; }
        body { margin: 0; }
        .page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 24px;
          background: #0f1115;
          font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
        }
        .frame {
          width: 320px;
          height: 320px;
          border-radius: 20px;
          overflow: hidden;
          background: #1a1d24;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
          position: relative;
        }
        .frame > * {
          width: 320px;
          height: 320px;
        }
        .placeholder {
          display: flex;
          align-items: center;
          justify-content: center;
          color: #6b7280;
          font-size: 15px;
          background: linear-gradient(135deg, #1f2430, #14171f);
        }
        .result {
          object-fit: cover;
          display: block;
        }
        .go {
          padding: 12px 36px;
          border: none;
          border-radius: 999px;
          font-size: 16px;
          font-weight: 600;
          color: #fff;
          background: linear-gradient(90deg, #7c3aed, #ec4899);
          cursor: pointer;
          transition: opacity 0.2s, transform 0.1s;
        }
        .go:hover:not(:disabled) { transform: translateY(-1px); }
        .go:disabled { opacity: 0.6; cursor: not-allowed; }
      `}),(0,e.jsxs)("div",{className:"frame",children:[t==="loading"&&(0,e.jsx)(d,{preset:"pixels-organic",images:[l],autoReveal:!0,children:(0,e.jsx)("div",{className:"placeholder",style:{borderRadius:20}})},"generating"),t==="done"&&(0,e.jsx)("img",{className:"result",src:l,alt:"AI \u7522\u751F\u7684\u5716\u7247"}),t==="idle"&&(0,e.jsx)("div",{className:"placeholder",children:"\u6309\u4E0B\u300C\u7522\u751F\u300D\u958B\u59CB"})]}),(0,e.jsx)("button",{"data-testid":"go",className:"go",onClick:()=>{t!=="loading"&&i("loading")},disabled:t==="loading",children:t==="loading"?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"})]})}(0,p.createRoot)(document.getElementById("root")).render(c.default.createElement(r));
