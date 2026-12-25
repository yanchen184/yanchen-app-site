import{a as l}from"./c-WPLBAH2Q.js";import{b as h}from"./c-57MNAJFG.js";import{a as d,b as c}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var m=a(d(),1),f=a(h(),1);var n=a(d(),1);var e=a(c(),1),o={beans:420,shipping:60},s=o.beans+o.shipping;function v(){let t=Date.now().toString(36).toUpperCase(),i=Math.floor(Math.random()*1296).toString(36).toUpperCase().padStart(2,"0");return`ORD-${t}${i}`}function u(){return(0,e.jsxs)("div",{className:"panel review",children:[(0,e.jsx)("p",{className:"eyebrow",children:"\u4ED8\u6B3E"}),(0,e.jsx)("h2",{className:"title",children:"\u8A02\u55AE\u6458\u8981"}),(0,e.jsxs)("div",{className:"rows",children:[(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u5496\u5561\u8C46"}),(0,e.jsxs)("span",{children:["NT$ ",o.beans]})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u904B\u8CBB"}),(0,e.jsxs)("span",{children:["NT$ ",o.shipping]})]})]}),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsxs)("span",{children:["NT$ ",s]})]}),(0,e.jsx)("div",{className:"action-space"})]})}function b({orderId:t}){return(0,e.jsxs)("div",{className:"panel receipt",children:[(0,e.jsx)("div",{className:"check","aria-hidden":"true",children:"\u2713"}),(0,e.jsx)("h2",{className:"title",children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsx)("p",{className:"muted",children:"\u611F\u8B1D\u60A8\u7684\u8CFC\u8CB7\uFF0C\u6211\u5011\u5DF2\u6536\u5230\u60A8\u7684\u4ED8\u6B3E\u3002"}),(0,e.jsxs)("div",{className:"rows",children:[(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,e.jsx)("span",{className:"mono",children:t})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u4ED8\u6B3E\u91D1\u984D"}),(0,e.jsxs)("span",{children:["NT$ ",s]})]})]})]})}function r(){let[t,i]=(0,n.useState)(!1),[g,x]=(0,n.useState)(""),p=(0,n.useRef)(null);return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:`
        * { box-sizing: border-box; }
        body { margin: 0; }
        .page {
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 24px;
          background: #f4efe7;
          font-family: "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
          color: #2b2118;
        }
        .wave-card {
          position: relative;
          width: 100%;
          max-width: 420px;
          border-radius: 28px;
          overflow: hidden;
          box-shadow: 0 18px 50px rgba(60, 40, 20, 0.18);
        }
        .panel {
          background: #fffdf9;
          padding: 32px 28px;
          min-height: 420px;
          display: flex;
          flex-direction: column;
        }
        .eyebrow {
          margin: 0;
          font-size: 12px;
          letter-spacing: 0.16em;
          color: #9a7b55;
        }
        .title {
          margin: 6px 0 20px;
          font-size: 24px;
          font-weight: 700;
        }
        .rows { display: flex; flex-direction: column; gap: 14px; }
        .row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 16px;
        }
        .total {
          margin-top: 22px;
          padding-top: 18px;
          border-top: 1px dashed #d8c7ad;
          font-size: 20px;
          font-weight: 700;
        }
        .action-space { flex: 1; min-height: 96px; }
        .actions {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          padding: 24px 28px 28px;
          transition: opacity 0.2s ease;
        }
        .actions.hidden {
          opacity: 0;
          pointer-events: none;
        }
        .pay-btn {
          width: 100%;
          height: 56px;
          border: none;
          border-radius: 16px;
          background: #3b2a1a;
          color: #fff;
          font-size: 17px;
          font-weight: 700;
          cursor: pointer;
          letter-spacing: 0.04em;
          transition: transform 0.15s ease, background 0.2s ease;
        }
        .pay-btn:hover { background: #2a1d11; }
        .pay-btn:active { transform: scale(0.98); }
        .pay-btn:focus-visible { outline: 3px solid #e0a96d; outline-offset: 3px; }
        .receipt { align-items: center; text-align: center; justify-content: center; }
        .check {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: #2f7d4f;
          color: #fff;
          font-size: 32px;
          line-height: 64px;
          font-weight: 700;
          margin-bottom: 14px;
        }
        .receipt .title { margin: 0 0 8px; }
        .receipt .rows { width: 100%; margin-top: 24px; text-align: left; }
        .muted { margin: 0; color: #7a6850; font-size: 14px; }
        .mono { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 14px; }
      `}),(0,e.jsx)(l,{className:"wave-card",revealed:t,source:p,type:"vertical",palette:"colorful",revealedContent:(0,e.jsx)(b,{orderId:g}),overlay:(0,e.jsx)("div",{className:`actions${t?" hidden":""}`,children:(0,e.jsxs)("button",{ref:p,"data-testid":"go",className:"pay-btn",onClick:()=>{x(v()),i(!0)},disabled:t,children:["\u78BA\u8A8D\u4ED8\u6B3E NT$ ",s]})}),style:{width:"100%",maxWidth:420,borderRadius:28,overflow:"hidden"},children:(0,e.jsx)(u,{})})]})}(0,f.createRoot)(document.getElementById("root")).render(m.default.createElement(r));
