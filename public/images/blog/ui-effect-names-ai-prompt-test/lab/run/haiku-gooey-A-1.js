import{b as y}from"./c-57MNAJFG.js";import{a as g,b as u}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var m=i(g(),1),h=i(y(),1);var o=i(g(),1),e=i(u(),1),w=`
  html, body, #root { height: 100%; margin: 0; }
  * { box-sizing: border-box; }

  .page {
    position: relative;
    min-height: 100vh;
    overflow: hidden;
    font-family: "Segoe UI", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
    color: #e8e8f0;
    background: radial-gradient(1200px 600px at 20% -10%, #1b1640 0%, transparent 60%),
                radial-gradient(900px 600px at 110% 110%, #0f2a3a 0%, transparent 60%),
                #07070d;
  }
  .orb {
    position: absolute; border-radius: 50%; filter: blur(70px); opacity: .55;
    animation: drift 14s ease-in-out infinite alternate; pointer-events: none;
  }
  .orb-1 { width: 380px; height: 380px; background: #6d4bff; top: -80px; left: -80px; }
  .orb-2 { width: 320px; height: 320px; background: #14b8a6; bottom: -100px; right: -60px; animation-delay: -6s; }
  @keyframes drift {
    from { transform: translate(0, 0) scale(1); }
    to   { transform: translate(40px, 30px) scale(1.08); }
  }

  .hero { position: relative; z-index: 1; padding: 96px 48px; max-width: 640px; }
  .hero h1 {
    margin: 0 0 12px; font-size: 44px; font-weight: 700; letter-spacing: -.02em;
    background: linear-gradient(120deg, #fff 30%, #a5b4fc 90%);
    -webkit-background-clip: text; background-clip: text; color: transparent;
  }
  .hero p { margin: 0; font-size: 16px; color: #9ca3af; line-height: 1.7; }

  .overlay {
    position: fixed; inset: 0; z-index: 5;
    background: rgba(5, 5, 12, .45);
    backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
    opacity: 0; pointer-events: none;
    transition: opacity .35s ease;
  }
  .overlay.show { opacity: 1; pointer-events: auto; }

  .fab-wrap {
    position: fixed; right: 32px; bottom: 32px; width: 64px; height: 64px; z-index: 10;
  }

  .fab {
    position: absolute; inset: 0; width: 64px; height: 64px; border: 0; border-radius: 50%;
    display: grid; place-items: center; cursor: pointer; color: #fff;
    background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 45%, #06b6d4 100%);
    box-shadow: 0 10px 30px -8px rgba(99, 102, 241, .7), inset 0 1px 0 rgba(255,255,255,.35);
    transition: transform .35s cubic-bezier(.34,1.56,.64,1), box-shadow .35s ease;
    outline: none;
  }
  .fab:hover { transform: scale(1.06); box-shadow: 0 14px 38px -8px rgba(99, 102, 241, .9), inset 0 1px 0 rgba(255,255,255,.4); }
  .fab:active { transform: scale(.94); }
  .fab:focus-visible { box-shadow: 0 0 0 4px rgba(165,180,252,.5); }
  .fab::before {
    content: ""; position: absolute; inset: -6px; border-radius: 50%;
    border: 2px solid rgba(139, 92, 246, .55); pointer-events: none;
    animation: pulse 2.6s ease-out infinite;
  }
  .fab-wrap.open .fab::before { animation: none; opacity: 0; }
  @keyframes pulse {
    0%   { transform: scale(1); opacity: .8; }
    100% { transform: scale(1.5); opacity: 0; }
  }
  .fab-icon {
    width: 28px; height: 28px; transition: transform .55s cubic-bezier(.34,1.56,.64,1);
  }
  .fab-wrap.open .fab-icon { transform: rotate(135deg); }

  .mini {
    position: absolute; right: 6px; bottom: 6px; width: 52px; height: 52px;
    transform: translate(0, 0) scale(.3);
    opacity: 0; pointer-events: none;
    transition: transform .45s cubic-bezier(.34,1.56,.64,1), opacity .25s ease;
  }
  .fab-wrap.open .mini {
    transform: translate(var(--x), var(--y)) scale(1);
    opacity: 1; pointer-events: auto;
    transition-delay: var(--d);
  }

  .mini-btn {
    width: 52px; height: 52px; border-radius: 50%; cursor: pointer; color: #e0e7ff;
    display: grid; place-items: center; padding: 0;
    background: linear-gradient(160deg, rgba(255,255,255,.18), rgba(255,255,255,.04));
    border: 1px solid rgba(255,255,255,.18);
    backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
    box-shadow: 0 8px 24px -6px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.25);
    transition: transform .25s ease, background .25s ease, color .25s ease;
    outline: none;
  }
  .mini-btn svg { width: 22px; height: 22px; }
  .mini-btn:hover { transform: scale(1.12); color: #fff; background: linear-gradient(160deg, rgba(139,92,246,.7), rgba(6,182,212,.5)); }
  .mini-btn:focus-visible { box-shadow: 0 0 0 3px rgba(165,180,252,.6); }

  .mini-label {
    position: absolute; right: calc(100% + 14px); top: 50%;
    transform: translate(8px, -50%); white-space: nowrap;
    padding: 6px 12px; border-radius: 999px; font-size: 13px; color: #f3f4f6;
    background: rgba(17, 17, 27, .75); border: 1px solid rgba(255,255,255,.1);
    backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
    opacity: 0; pointer-events: none; transition: opacity .2s ease, transform .2s ease;
  }
  .mini:hover .mini-label, .mini-btn:focus-visible + .mini-label { opacity: 1; transform: translate(0, -50%); }

  .toast {
    position: fixed; left: 50%; bottom: 36px; z-index: 20;
    transform: translate(-50%, 20px); opacity: 0; pointer-events: none;
    padding: 12px 20px; border-radius: 14px; font-size: 14px; color: #f9fafb;
    background: rgba(17, 17, 27, .85); border: 1px solid rgba(255,255,255,.1);
    box-shadow: 0 12px 40px -10px rgba(0,0,0,.7);
    backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
    transition: opacity .3s ease, transform .4s cubic-bezier(.34,1.56,.64,1);
  }
  .toast.show { opacity: 1; transform: translate(-50%, 0); }
`,z=()=>(0,e.jsx)("svg",{className:"fab-icon",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2.2",strokeLinecap:"round",children:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"})}),N=()=>(0,e.jsxs)("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"}),(0,e.jsx)("path",{d:"M14 3v5h5"}),(0,e.jsx)("path",{d:"M12 12v6M9 15h6"})]}),L=()=>(0,e.jsxs)("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("rect",{x:"3",y:"3",width:"18",height:"18",rx:"3"}),(0,e.jsx)("circle",{cx:"8.5",cy:"8.5",r:"1.5"}),(0,e.jsx)("path",{d:"M21 15l-5-5L5 21"})]}),M=()=>(0,e.jsxs)("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}),(0,e.jsx)("path",{d:"M12 11v5M9.5 13.5h5"})]}),C=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",icon:(0,e.jsx)(N,{}),x:0,y:-118},{id:"image",label:"\u52A0\u5165\u5716\u7247",icon:(0,e.jsx)(L,{}),x:-84,y:-84},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:(0,e.jsx)(M,{}),x:-118,y:0}];function d(){let[r,n]=(0,o.useState)(!1),[c,b]=(0,o.useState)(""),s=(0,o.useRef)(null),f=(0,o.useRef)(null),p=(0,o.useRef)(null);(0,o.useEffect)(()=>{if(!r)return;let t=l=>l.key==="Escape"&&n(!1),a=l=>{s.current&&!s.current.contains(l.target)&&n(!1)};return window.addEventListener("keydown",t),document.addEventListener("pointerdown",a),()=>{window.removeEventListener("keydown",t),document.removeEventListener("pointerdown",a)}},[r]),(0,o.useEffect)(()=>()=>clearTimeout(p.current),[]);let x=t=>{b(t),clearTimeout(p.current),p.current=setTimeout(()=>b(""),2400)},v=t=>{if(n(!1),t==="image"){f.current?.click();return}x(t==="file"?"\u5DF2\u65B0\u589E\u6A94\u6848":"\u5DF2\u65B0\u589E\u8CC7\u6599\u593E")},k=t=>{let a=t.target.files?.[0];a&&x(`\u5DF2\u52A0\u5165\u5716\u7247\uFF1A${a.name}`),t.target.value=""};return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:w}),(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("div",{className:"orb orb-1"}),(0,e.jsx)("div",{className:"orb orb-2"}),(0,e.jsxs)("main",{className:"hero",children:[(0,e.jsx)("h1",{children:"\u6A94\u6848\u5DE5\u4F5C\u5340"}),(0,e.jsx)("p",{children:"\u9EDE\u64CA\u53F3\u4E0B\u89D2\u7684\u6309\u9215\uFF0C\u5FEB\u901F\u5EFA\u7ACB\u6A94\u6848\u3001\u52A0\u5165\u5716\u7247\u6216\u65B0\u589E\u8CC7\u6599\u593E\u3002"})]}),(0,e.jsx)("div",{className:`overlay ${r?"show":""}`,"aria-hidden":"true"}),(0,e.jsxs)("div",{className:`fab-wrap ${r?"open":""}`,ref:s,children:[C.map((t,a)=>(0,e.jsxs)("div",{className:"mini",style:{"--x":`${t.x}px`,"--y":`${t.y}px`,"--d":`${a*55}ms`},children:[(0,e.jsx)("button",{type:"button",className:"mini-btn","aria-label":t.label,tabIndex:r?0:-1,onClick:()=>v(t.id),children:t.icon}),(0,e.jsx)("span",{className:"mini-label",children:t.label})]},t.id)),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"fab","aria-label":r?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE","aria-expanded":r,onClick:()=>n(t=>!t),children:(0,e.jsx)(z,{})})]}),(0,e.jsx)("div",{className:`toast ${c?"show":""}`,role:"status","aria-live":"polite",children:c}),(0,e.jsx)("input",{ref:f,type:"file",accept:"image/*",hidden:!0,onChange:k})]})]})}(0,h.createRoot)(document.getElementById("root")).render(m.default.createElement(d));
