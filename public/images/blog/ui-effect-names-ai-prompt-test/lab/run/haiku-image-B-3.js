import{b as y}from"./c-57MNAJFG.js";import{a as c,b as p}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var g=n(c(),1),b=n(y(),1);var t=n(c(),1),e=n(p(),1),o=320,i=16,m=o/i,f=4e3,v=`
  * { box-sizing: border-box; }
  body { margin: 0; }

  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #0f0c29, #302b63 50%, #24243e);
    font-family: system-ui, -apple-system, "Microsoft JhengHei", sans-serif;
    padding: 24px;
  }

  .card {
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 20px;
    padding: 20px;
    width: ${o+40}px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(8px);
  }

  .title {
    margin: 0;
    color: #fff;
    font-size: 18px;
    font-weight: 600;
    text-align: center;
  }

  .frame {
    position: relative;
    width: ${o}px;
    height: ${o}px;
    border-radius: 14px;
    overflow: hidden;
    background: #1a1833;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .placeholder {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: rgba(255, 255, 255, 0.45);
    font-size: 14px;
  }

  .img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    animation: fadeIn 0.8s ease-out;
  }

  /* ---- Image generation effect ---- */
  .gen {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: repeat(${i}, ${m}px);
    grid-template-rows: repeat(${i}, ${m}px);
  }

  .cell {
    width: 100%;
    height: 100%;
    opacity: 0;
    animation: cellIn 0.5s ease-out forwards;
    filter: saturate(1.2);
  }

  .shimmer {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      110deg,
      transparent 30%,
      rgba(255, 255, 255, 0.25) 50%,
      transparent 70%
    );
    background-size: 250% 100%;
    animation: shimmer 1.4s linear infinite;
    mix-blend-mode: overlay;
    pointer-events: none;
  }

  .scan {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    height: 3px;
    background: linear-gradient(90deg, transparent, #c4b5fd, #67e8f9, transparent);
    box-shadow: 0 0 12px #a78bfa;
    animation: scan 1.6s linear infinite;
    pointer-events: none;
  }

  .label {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 12px;
    text-align: center;
    color: #fff;
    font-size: 14px;
    font-weight: 600;
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.7);
    pointer-events: none;
  }

  .dot {
    display: inline-block;
    opacity: 0;
    animation: dot 1.2s infinite;
  }
  .dot:nth-child(2) { animation-delay: 0.2s; }
  .dot:nth-child(3) { animation-delay: 0.4s; }

  .btn {
    appearance: none;
    border: none;
    border-radius: 12px;
    padding: 12px 20px;
    font-size: 16px;
    font-weight: 600;
    color: #fff;
    background: linear-gradient(135deg, #7c3aed, #06b6d4);
    cursor: pointer;
    transition: transform 0.15s, opacity 0.15s;
    box-shadow: 0 8px 24px rgba(124, 58, 237, 0.35);
  }
  .btn:hover:not(:disabled) { transform: translateY(-1px); }
  .btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  @keyframes cellIn {
    from { opacity: 0; transform: scale(0.2); }
    to   { opacity: 1; transform: scale(1); }
  }
  @keyframes shimmer {
    from { background-position: 150% 0; }
    to   { background-position: -150% 0; }
  }
  @keyframes scan {
    from { transform: translateY(0); }
    to   { transform: translateY(${o}px); }
  }
  @keyframes dot {
    0%, 20% { opacity: 0; }
    50%     { opacity: 1; }
    100%    { opacity: 0; }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
`;function s(){let[a,d]=(0,t.useState)("idle"),r=(0,t.useRef)(null);(0,t.useEffect)(()=>()=>clearTimeout(r.current),[]);let u=(0,t.useMemo)(()=>Array.from({length:i*i},()=>({hue:250+Math.random()*80,delay:Math.random()*(f/1e3-.6)})),[]),h=()=>{a!=="generating"&&(clearTimeout(r.current),d("generating"),r.current=setTimeout(()=>d("done"),f))};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:v}),(0,e.jsx)("div",{className:"page",children:(0,e.jsxs)("div",{className:"card",children:[(0,e.jsx)("h1",{className:"title",children:"AI \u7522\u5716"}),(0,e.jsxs)("div",{className:"frame",children:[a==="idle"&&(0,e.jsx)("div",{className:"placeholder",children:"\u6309\u4E0B\u300C\u7522\u751F\u300D\u958B\u59CB\u5EFA\u7ACB\u5716\u7247"}),a==="generating"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("div",{className:"gen",children:u.map((l,x)=>(0,e.jsx)("div",{className:"cell",style:{background:`hsl(${l.hue}, 85%, 62%)`,animationDelay:`${l.delay}s`}},x))}),(0,e.jsx)("div",{className:"shimmer"}),(0,e.jsx)("div",{className:"scan"}),(0,e.jsxs)("div",{className:"label",children:["AI \u751F\u6210\u4E2D",(0,e.jsx)("span",{className:"dot",children:"."}),(0,e.jsx)("span",{className:"dot",children:"."}),(0,e.jsx)("span",{className:"dot",children:"."})]})]}),a==="done"&&(0,e.jsx)("img",{className:"img",src:"./photo.jpg",alt:"AI \u751F\u6210\u7684\u5716\u7247"})]}),(0,e.jsx)("button",{"data-testid":"go",className:"btn",onClick:h,disabled:a==="generating",children:"\u7522\u751F"})]})})]})}(0,b.createRoot)(document.getElementById("root")).render(g.default.createElement(s));
