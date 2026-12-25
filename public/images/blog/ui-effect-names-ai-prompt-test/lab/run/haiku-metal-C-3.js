import{b as p}from"./c-57MNAJFG.js";import{a as s,b as n}from"./c-K5K75P3W.js";import{b as a}from"./c-427Z5ASM.js";var r=a(s(),1),o=a(p(),1);var e=a(n(),1);function i(){return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:`
        * { box-sizing: border-box; }

        .page {
          min-height: 100vh;
          margin: 0;
          display: grid;
          place-items: center;
          background: radial-gradient(circle at 50% 0%, #1d2330 0%, #0b0d12 70%);
          font-family: system-ui, "Microsoft JhengHei", "PingFang TC", sans-serif;
          padding: 24px;
        }

        .card {
          width: 320px;
          padding: 32px 28px;
          border-radius: 24px;
          background: linear-gradient(180deg, #181c26 0%, #11141b 100%);
          border: 1px solid rgba(255, 255, 255, 0.06);
          box-shadow: 0 30px 60px rgba(0, 0, 0, 0.5);
          color: #e8eaf0;
        }

        .tag {
          display: inline-block;
          margin: 0 0 12px;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #c9ced8;
          background: rgba(255, 255, 255, 0.07);
        }

        .plan {
          margin: 0;
          font-size: 26px;
          font-weight: 700;
        }

        .price {
          margin: 16px 0 24px;
          display: flex;
          align-items: baseline;
          gap: 4px;
          font-size: 44px;
          font-weight: 800;
          line-height: 1;
        }

        .currency {
          font-size: 18px;
          font-weight: 600;
          color: #9aa1ad;
          margin-right: 2px;
        }

        .period {
          font-size: 15px;
          font-weight: 500;
          color: #9aa1ad;
          margin-left: 4px;
        }

        .features {
          list-style: none;
          margin: 0 0 28px;
          padding: 0;
          display: grid;
          gap: 12px;
        }

        .features li {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 15px;
          color: #d3d7df;
        }

        .check {
          display: grid;
          place-items: center;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          font-size: 12px;
          font-weight: 700;
          color: #1a1d24;
          background: linear-gradient(135deg, #ffffff, #9ea4ad);
          flex-shrink: 0;
        }

        /* ===== Liquid metal \u6309\u9215 ===== */
        .liquid-btn {
          position: relative;
          width: 100%;
          padding: 15px 20px;
          border: none;
          border-radius: 999px;
          overflow: hidden;
          cursor: pointer;
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 0.04em;
          color: #1a1d24;
          background:
            linear-gradient(
              115deg,
              #7d838c 0%,
              #e9ecf1 18%,
              #9ca2ab 38%,
              #ffffff 52%,
              #8a9099 70%,
              #d5d9e0 86%,
              #7d838c 100%
            );
          background-size: 220% 100%;
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.9),
            inset 0 -2px 4px rgba(0, 0, 0, 0.35),
            0 8px 20px rgba(0, 0, 0, 0.45);
          animation: metalFlow 7s ease-in-out infinite;
          transition: transform 0.25s ease, filter 0.35s ease, box-shadow 0.35s ease;
        }

        /* \u6162\u6162\u6D41\u52D5\u7684\u53CD\u5149\u689D */
        .liquid-btn::before {
          content: "";
          position: absolute;
          top: 0;
          left: -60%;
          width: 50%;
          height: 100%;
          pointer-events: none;
          background: linear-gradient(
            105deg,
            transparent 0%,
            rgba(255, 255, 255, 0.15) 35%,
            rgba(255, 255, 255, 0.9) 50%,
            rgba(255, 255, 255, 0.15) 65%,
            transparent 100%
          );
          mix-blend-mode: overlay;
          opacity: 0.8;
          animation: sheen 4.5s ease-in-out infinite;
          transition: opacity 0.35s ease;
        }

        .liquid-btn-label {
          position: relative;
          z-index: 1;
        }

        /* hover\uFF1A\u6574\u9AD4\u66F4\u4EAE\u3001\u5149\u6FA4\u52A0\u5F37\u3001\u6D41\u52D5\u52A0\u5FEB */
        .liquid-btn:hover {
          transform: translateY(-1px);
          filter: brightness(1.12) saturate(1.1);
          box-shadow:
            inset 0 1px 2px rgba(255, 255, 255, 1),
            inset 0 -2px 4px rgba(0, 0, 0, 0.25),
            0 10px 28px rgba(200, 210, 230, 0.25),
            0 8px 20px rgba(0, 0, 0, 0.45);
          animation-duration: 3.5s, 4.5s;
        }

        .liquid-btn:hover::before {
          opacity: 1;
          animation-duration: 2.2s;
        }

        .liquid-btn:active {
          transform: translateY(0);
          filter: brightness(0.98);
        }

        .liquid-btn:focus-visible {
          outline: 2px solid #ffffff;
          outline-offset: 3px;
        }

        @keyframes metalFlow {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        @keyframes sheen {
          0% { left: -60%; }
          100% { left: 120%; }
        }
      `}),(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("span",{className:"tag",children:"PRO"}),(0,e.jsx)("h2",{className:"plan",children:"Pro \u65B9\u6848"}),(0,e.jsxs)("div",{className:"price",children:[(0,e.jsx)("span",{className:"currency",children:"NT$"}),"300",(0,e.jsx)("span",{className:"period",children:"/ \u6708"})]}),(0,e.jsx)("ul",{className:"features",children:["\u7121\u9650\u5C08\u6848\u8207\u5718\u968A\u6210\u54E1","\u9032\u968E\u6578\u64DA\u5206\u6790\u8207\u532F\u51FA","\u512A\u5148\u5BA2\u670D\u8207\u5C08\u5C6C\u652F\u63F4"].map(t=>(0,e.jsxs)("li",{children:[(0,e.jsx)("span",{className:"check",children:"\u2713"}),t]},t))}),(0,e.jsx)("button",{className:"liquid-btn","data-testid":"go",type:"button",children:(0,e.jsx)("span",{className:"liquid-btn-label",children:"\u5347\u7D1A Pro"})})]})]})}(0,o.createRoot)(document.getElementById("root")).render(r.default.createElement(i));
