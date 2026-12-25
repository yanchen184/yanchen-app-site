import{a as l}from"./c-SMUPS6KU.js";import{b as m}from"./c-57MNAJFG.js";import{a as d,b as g}from"./c-K5K75P3W.js";import{b as o}from"./c-427Z5ASM.js";var c=o(d(),1),p=o(m(),1);var t=o(d(),1);var e=o(g(),1),u=4e3;function n(){let a=(0,t.useRef)(null),[r,s]=(0,t.useState)("idle"),i=r==="generating";return(0,t.useEffect)(()=>{if(r==="generating"){a.current?.triggerHide();let f=setTimeout(()=>s("done"),u);return()=>clearTimeout(f)}r==="done"&&a.current?.triggerReveal({hold:"manual"})},[r]),(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:`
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
          color: #e8eaf0;
          font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
        }
        .card {
          width: 320px;
          height: 320px;
          border-radius: 20px;
          background: #1b1f27;
          overflow: hidden;
        }
        .go {
          padding: 10px 32px;
          border: 0;
          border-radius: 999px;
          background: #7c5cff;
          color: #fff;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: opacity 0.2s, transform 0.1s;
        }
        .go:hover:not(:disabled) { transform: translateY(-1px); }
        .go:disabled { opacity: 0.5; cursor: not-allowed; }
        .status {
          font-size: 14px;
          color: #9aa3b5;
          min-height: 20px;
        }
      `}),(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)(l,{ref:a,preset:"pixels-organic",images:["./photo.jpg"],role:"img","aria-label":i?"\u7522\u751F\u4E2D":"\u7522\u751F\u7D50\u679C","aria-busy":i,children:(0,e.jsx)("div",{className:"card",style:{width:320,height:320,borderRadius:20}})}),(0,e.jsx)("button",{type:"button",className:"go","data-testid":"go",onClick:()=>s("generating"),disabled:i,children:"\u7522\u751F"}),(0,e.jsx)("div",{className:"status","aria-live":"polite",children:i?"\u7522\u751F\u4E2D\u2026":""})]})]})}(0,p.createRoot)(document.getElementById("root")).render(c.default.createElement(n));
