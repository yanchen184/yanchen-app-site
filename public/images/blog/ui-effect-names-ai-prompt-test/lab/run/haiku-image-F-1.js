import{a as l}from"./c-SMUPS6KU.js";import{b as m}from"./c-57MNAJFG.js";import{a as d,b as g}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var p=o(d(),1),u=o(m(),1);var t=o(d(),1);var e=o(g(),1),b=4e3;function s(){let n=(0,t.useRef)(null),i=(0,t.useRef)(null),[r,c]=(0,t.useState)("idle");(0,t.useEffect)(()=>()=>clearTimeout(i.current),[]);let f=()=>{r!=="generating"&&(c("generating"),n.current?.triggerHide(),clearTimeout(i.current),i.current=setTimeout(()=>{n.current?.triggerReveal({hold:"manual"}),c("done")},b))},a=r==="generating";return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("div",{className:"card-wrap",children:(0,e.jsx)(l,{ref:n,preset:"pixels-organic",images:["./photo.jpg"],role:"img","aria-label":a?"\u5716\u7247\u7522\u751F\u4E2D":"\u7522\u751F\u7D50\u679C","aria-busy":a,children:(0,e.jsx)("div",{className:"card-surface"})})}),(0,e.jsxs)("p",{className:"status",children:[r==="idle"&&"\u6309\u4E0B\u6309\u9215\u958B\u59CB\u7522\u751F\u5716\u7247",r==="generating"&&"\u7522\u751F\u4E2D\u2026",r==="done"&&"\u7522\u751F\u5B8C\u6210"]}),(0,e.jsx)("button",{"data-testid":"go",className:"go-btn",onClick:f,disabled:a,children:a?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"}),(0,e.jsx)("style",{children:`
        * { box-sizing: border-box; }

        body {
          margin: 0;
        }

        .page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 20px;
          background: #0b0b10;
          color: #e8e8f0;
          font-family: system-ui, -apple-system, "Segoe UI", "Noto Sans TC", sans-serif;
          padding: 24px;
        }

        .card-wrap {
          width: 320px;
          height: 320px;
        }

        .card-surface {
          width: 320px;
          height: 320px;
          border-radius: 20px;
          background: #1a1a26;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.45);
        }

        .status {
          margin: 0;
          min-height: 1.5em;
          font-size: 15px;
          color: #a0a0b8;
        }

        .go-btn {
          min-width: 140px;
          padding: 12px 28px;
          border: none;
          border-radius: 999px;
          background: #7c5cff;
          color: #fff;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s, opacity 0.2s;
        }

        .go-btn:hover:not(:disabled) {
          background: #8e72ff;
        }

        .go-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .go-btn:focus-visible {
          outline: 2px solid #c4b5ff;
          outline-offset: 3px;
        }
      `})]})}(0,u.createRoot)(document.getElementById("root")).render(p.default.createElement(s));
