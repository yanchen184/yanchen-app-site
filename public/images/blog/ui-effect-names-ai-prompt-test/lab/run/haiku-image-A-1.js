import{b as u}from"./c-57MNAJFG.js";import{a as c,b as g}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var b=i(c(),1),m=i(u(),1);var a=i(c(),1),e=i(g(),1),f=4e3,h=`
  * { box-sizing: border-box; }

  .app {
    min-height: 100vh;
    margin: 0;
    display: grid;
    place-items: center;
    padding: 24px;
    background:
      radial-gradient(900px 600px at 15% 10%, rgba(124, 92, 255, 0.35), transparent 60%),
      radial-gradient(800px 600px at 90% 90%, rgba(0, 200, 255, 0.25), transparent 60%),
      linear-gradient(160deg, #0b0b14 0%, #12101f 100%);
    font-family: "Segoe UI", "Helvetica Neue", "PingFang TC", "Noto Sans TC", system-ui, sans-serif;
    color: #f4f4f8;
  }

  .card {
    width: 100%;
    max-width: 360px;
    padding: 24px;
    border-radius: 28px;
    background: linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02));
    border: 1px solid rgba(255,255,255,0.12);
    box-shadow:
      0 30px 80px -20px rgba(0,0,0,0.6),
      inset 0 1px 0 rgba(255,255,255,0.12);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    display: flex;
    flex-direction: column;
    gap: 20px;
    animation: rise 0.7s cubic-bezier(.2,.7,.2,1) both;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .title {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.02em;
  }

  .badge {
    font-size: 11px;
    padding: 4px 10px;
    border-radius: 999px;
    background: linear-gradient(90deg, rgba(124,92,255,0.25), rgba(0,200,255,0.25));
    border: 1px solid rgba(255,255,255,0.15);
    color: #d9d4ff;
    letter-spacing: 0.08em;
  }

  .frame {
    position: relative;
    width: 320px;
    height: 320px;
    max-width: 100%;
    align-self: center;
    border-radius: 22px;
    overflow: hidden;
    background: #0e0d18;
    border: 1px solid rgba(255,255,255,0.1);
    box-shadow: 0 20px 50px -20px rgba(124,92,255,0.5);
  }

  .frame img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    animation: reveal 0.9s ease both;
  }

  .placeholder {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    text-align: center;
    color: rgba(255,255,255,0.4);
    font-size: 13px;
    padding: 24px;
  }

  .shimmer {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.12) 50%, transparent 70%),
      linear-gradient(135deg, #1a1630, #0f1d2e);
    background-size: 250% 100%, 100% 100%;
    animation: sweep 1.6s linear infinite;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }

  .ring {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    border: 3px solid rgba(255,255,255,0.12);
    border-top-color: #a993ff;
    border-right-color: #5fd3ff;
    animation: spin 0.9s linear infinite;
  }

  .status {
    font-size: 13px;
    color: rgba(255,255,255,0.75);
    letter-spacing: 0.04em;
  }

  .bar {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 3px;
    background: rgba(255,255,255,0.08);
  }

  .bar span {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, #7c5cff, #00c8ff);
    box-shadow: 0 0 12px rgba(0,200,255,0.8);
    animation: fill ${f}ms linear forwards;
  }

  .btn {
    position: relative;
    width: 100%;
    height: 52px;
    border: none;
    border-radius: 16px;
    cursor: pointer;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.06em;
    color: #fff;
    background: linear-gradient(90deg, #7c5cff, #3d8bff 55%, #00c8ff);
    background-size: 200% 100%;
    box-shadow: 0 12px 30px -10px rgba(92,120,255,0.8), inset 0 1px 0 rgba(255,255,255,0.3);
    transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
    overflow: hidden;
  }

  .btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 16px 36px -10px rgba(92,120,255,0.9), inset 0 1px 0 rgba(255,255,255,0.3);
    filter: brightness(1.08);
  }

  .btn:active:not(:disabled) { transform: translateY(0) scale(0.98); }

  .btn:focus-visible {
    outline: 2px solid #a993ff;
    outline-offset: 3px;
  }

  .btn:disabled {
    cursor: not-allowed;
    opacity: 0.6;
    background-position: 100% 0;
  }

  .btn-inner {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
  }

  .dot {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.35);
    border-top-color: #fff;
    animation: spin 0.8s linear infinite;
  }

  .spark { font-size: 16px; }

  .hint {
    margin: 0;
    text-align: center;
    font-size: 12px;
    color: rgba(255,255,255,0.45);
  }

  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes sweep { to { background-position: -250% 0, 0 0; } }
  @keyframes fill { from { width: 0%; } to { width: 100%; } }
  @keyframes rise {
    from { opacity: 0; transform: translateY(16px) scale(0.98); }
    to   { opacity: 1; transform: none; }
  }
  @keyframes reveal {
    from { opacity: 0; transform: scale(1.06); filter: blur(12px); }
    to   { opacity: 1; transform: none; filter: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    .card, .frame img, .shimmer, .ring, .dot, .bar span, .btn { animation: none !important; transition: none !important; }
  }
`;function s(){let[r,d]=(0,a.useState)("idle"),[p,l]=(0,a.useState)(!1),n=(0,a.useRef)(null);(0,a.useEffect)(()=>()=>clearTimeout(n.current),[]);let x=()=>{r!=="generating"&&(clearTimeout(n.current),l(!1),d("generating"),n.current=setTimeout(()=>{d("done")},f))},t=r==="generating",o=r==="done";return(0,e.jsxs)("div",{className:"app",children:[(0,e.jsx)("style",{children:h}),(0,e.jsxs)("main",{className:"card",children:[(0,e.jsxs)("div",{className:"header",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u5F71\u50CF\u751F\u6210"}),(0,e.jsx)("span",{className:"badge",children:"BETA"})]}),(0,e.jsxs)("div",{className:"frame","aria-busy":t,"aria-live":"polite",children:[o&&!p&&(0,e.jsx)("img",{src:"./photo.jpg",alt:"AI \u751F\u6210\u7684\u5716\u7247",onError:()=>l(!0)},r+Date.now()),o&&p&&(0,e.jsx)("div",{className:"placeholder",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u78BA\u8A8D ./photo.jpg \u662F\u5426\u5B58\u5728"}),t&&(0,e.jsxs)("div",{className:"shimmer",children:[(0,e.jsx)("div",{className:"ring"}),(0,e.jsx)("div",{className:"status",children:"\u6B63\u5728\u751F\u6210\u4F60\u7684\u4F5C\u54C1\u2026"}),(0,e.jsx)("div",{className:"bar",children:(0,e.jsx)("span",{})})]}),r==="idle"&&(0,e.jsx)("div",{className:"placeholder",children:(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{style:{fontSize:28,marginBottom:8},children:"\u2726"}),"\u6309\u4E0B\u300C\u7522\u751F\u300D\u958B\u59CB\u5275\u4F5C"]})})]}),(0,e.jsx)("button",{"data-testid":"go",className:"btn",onClick:x,disabled:t,children:(0,e.jsx)("span",{className:"btn-inner",children:t?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("span",{className:"dot"}),"\u7522\u751F\u4E2D"]}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("span",{className:"spark",children:"\u2726"}),o?"\u91CD\u65B0\u7522\u751F":"\u7522\u751F"]})})}),(0,e.jsx)("p",{className:"hint",children:t?"\u7D04 4 \u79D2\uFF0C\u8ACB\u7A0D\u5019":"\u9EDE\u64CA\u6309\u9215\u5373\u53EF\u751F\u6210\u5716\u7247"})]})]})}(0,m.createRoot)(document.getElementById("root")).render(b.default.createElement(s));
