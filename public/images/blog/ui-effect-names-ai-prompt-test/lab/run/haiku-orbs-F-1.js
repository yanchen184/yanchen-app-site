import{a as p}from"./c-7XDJBWLF.js";import{b as x}from"./c-57MNAJFG.js";import{a as l,b as c}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var f=i(l(),1),g=i(x(),1);var t=i(l(),1);var e=i(c(),1),u="\u5E6B\u6211\u627E\u53F0\u5317\u7684\u9031\u672B\u6D3B\u52D5",m="\u4EE5\u4E0B\u662F\u5E7E\u500B\u9069\u5408\u9031\u672B\u53BB\u7684\u53F0\u5317\u6D3B\u52D5\u5EFA\u8B70\uFF1A",h=[{title:"\u83EF\u5C711914\u6587\u5316\u5275\u610F\u7522\u696D\u5712\u5340",desc:"\u9031\u672B\u5E38\u6709\u5E02\u96C6\u3001\u5C55\u89BD\u8207\u8857\u982D\u8868\u6F14\uFF0C\u9069\u5408\u901B\u8857\u3001\u62CD\u7167\uFF0C\u4E5F\u80FD\u9806\u8DEF\u5403\u98EF\u3002"},{title:"\u5927\u7A3B\u57D5\u78BC\u982D\u8207\u8FEA\u5316\u8857",desc:"\u508D\u665A\u6563\u6B65\u770B\u6CB3\u666F\uFF0C\u518D\u901B\u8001\u8857\u8CB7\u5E74\u8CA8\u98A8\u683C\u7684\u4F34\u624B\u79AE\u3001\u54C1\u5690\u5C0F\u5403\u3002"},{title:"\u53F0\u5317\u5E02\u7ACB\u7F8E\u8853\u9928",desc:"\u53EF\u4EE5\u5B89\u6392\u4E00\u500B\u4E0B\u5348\u770B\u5C55\uFF0C\u5C55\u5F8C\u5230\u5927\u5B89\u68EE\u6797\u516C\u5712\u8D70\u8D70\uFF0C\u7BC0\u594F\u5F88\u8F15\u9B06\u3002"},{title:"\u58EB\u6797\u591C\u5E02",desc:"\u508D\u665A\u4E4B\u5F8C\u4EBA\u6F6E\u6700\u71B1\u9B27\uFF0C\u5EFA\u8B70\u642D\u6377\u904B\uFF0C\u907F\u958B\u5C16\u5CF0\u6642\u6BB5\u51FA\u767C\u3002"},{title:"\u967D\u660E\u5C71\u570B\u5BB6\u516C\u5712",desc:"\u60F3\u8D70\u6236\u5916\u53EF\u4EE5\u9078\u64C7\u6B65\u9053\u8207\u8CDE\u666F\u9EDE\uFF0C\u51FA\u767C\u524D\u8A18\u5F97\u67E5\u770B\u5929\u6C23\u8207\u5C71\u5340\u8DEF\u6CC1\u3002"}],v="\u5BE6\u969B\u6D3B\u52D5\u6642\u9593\u8207\u7968\u52D9\u8ACB\u51FA\u767C\u524D\u5230\u5404\u5834\u9928\u5B98\u7DB2\u518D\u78BA\u8A8D\u4E00\u6B21\u3002";function n(){let[a,d]=(0,t.useState)("idle"),o=(0,t.useRef)(null);(0,t.useEffect)(()=>()=>clearTimeout(o.current),[]);let b=()=>{a!=="thinking"&&(clearTimeout(o.current),d("thinking"),o.current=setTimeout(()=>{d("done")},5e3))},s=a==="thinking";return(0,e.jsxs)("div",{className:"chat-page",children:[(0,e.jsx)("style",{children:`
        * { box-sizing: border-box; }
        body { margin: 0; }
        .chat-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px 16px;
          background: #eef1f5;
          font-family: "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", system-ui, sans-serif;
          color: #1f2937;
        }
        .chat-window {
          width: 100%;
          max-width: 640px;
          height: min(680px, calc(100vh - 48px));
          display: flex;
          flex-direction: column;
          background: #ffffff;
          border-radius: 16px;
          box-shadow: 0 10px 30px rgba(15, 23, 42, 0.12);
          overflow: hidden;
        }
        .chat-header {
          padding: 16px 20px;
          border-bottom: 1px solid #e5e7eb;
          font-weight: 600;
          font-size: 16px;
        }
        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .msg-row {
          display: flex;
          gap: 12px;
          align-items: flex-start;
        }
        .msg-row.user {
          flex-direction: row-reverse;
        }
        .avatar {
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          color: #ffffff;
          background: #4f46e5;
        }
        .avatar.user-avatar {
          background: #0ea5e9;
        }
        .orb-wrap {
          width: 64px;
          height: 64px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .bubble {
          max-width: 75%;
          padding: 12px 16px;
          border-radius: 14px;
          line-height: 1.6;
          font-size: 15px;
          word-break: break-word;
        }
        .bubble.user {
          background: #4f46e5;
          color: #ffffff;
          border-top-right-radius: 4px;
        }
        .bubble.ai {
          background: #f3f4f6;
          color: #1f2937;
          border-top-left-radius: 4px;
        }
        .thinking-box {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 64px;
        }
        .thinking-text {
          font-size: 15px;
          color: #6b7280;
        }
        .answer-list {
          margin: 8px 0 0;
          padding-left: 20px;
        }
        .answer-list li {
          margin-bottom: 8px;
        }
        .answer-list strong {
          display: block;
          color: #111827;
        }
        .answer-outro {
          margin: 10px 0 0;
          color: #6b7280;
          font-size: 13px;
        }
        .chat-footer {
          padding: 16px 20px;
          border-top: 1px solid #e5e7eb;
          display: flex;
          justify-content: flex-end;
        }
        .go-btn {
          padding: 10px 24px;
          border: none;
          border-radius: 999px;
          background: #4f46e5;
          color: #ffffff;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s, opacity 0.2s;
        }
        .go-btn:hover:not(:disabled) {
          background: #4338ca;
        }
        .go-btn:focus-visible {
          outline: 3px solid #a5b4fc;
          outline-offset: 2px;
        }
        .go-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}),(0,e.jsxs)("div",{className:"chat-window",children:[(0,e.jsx)("div",{className:"chat-header",children:"AI \u52A9\u7406"}),(0,e.jsxs)("div",{className:"chat-messages",children:[(0,e.jsxs)("div",{className:"msg-row user",children:[(0,e.jsx)("div",{className:"avatar user-avatar",children:"\u6211"}),(0,e.jsx)("div",{className:"bubble user",children:u})]}),a!=="idle"&&(0,e.jsxs)("div",{className:"msg-row",children:[s?(0,e.jsx)("div",{className:"orb-wrap",children:(0,e.jsx)(p,{state:"searching",size:64,theme:"light","aria-label":"AI \u6B63\u5728\u641C\u5C0B\u6D3B\u52D5"})}):(0,e.jsx)("div",{className:"avatar",children:"AI"}),s?(0,e.jsx)("div",{className:"bubble ai thinking-box",role:"status","aria-live":"polite",children:(0,e.jsx)("span",{className:"thinking-text",children:"\u601D\u8003\u4E2D\u2026"})}):(0,e.jsxs)("div",{className:"bubble ai",children:[(0,e.jsx)("div",{children:m}),(0,e.jsx)("ol",{className:"answer-list",children:h.map(r=>(0,e.jsxs)("li",{children:[(0,e.jsx)("strong",{children:r.title}),(0,e.jsx)("span",{children:r.desc})]},r.title))}),(0,e.jsx)("p",{className:"answer-outro",children:v})]})]})]}),(0,e.jsx)("div",{className:"chat-footer",children:(0,e.jsx)("button",{type:"button","data-testid":"go",className:"go-btn",onClick:b,disabled:s,children:a==="done"?"\u518D\u554F\u4E00\u6B21":"\u958B\u59CB"})})]})]})}(0,g.createRoot)(document.getElementById("root")).render(f.default.createElement(n));
