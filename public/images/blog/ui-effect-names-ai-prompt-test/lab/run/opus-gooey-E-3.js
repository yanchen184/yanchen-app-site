import{a as s}from"./c-UT543AQW.js";import{b as k}from"./c-57MNAJFG.js";import{a as h,b as m}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var v=i(h(),1),y=i(k(),1);var a=i(h(),1);var t=i(m(),1),l={viewBox:"0 0 24 24",width:22,height:22,fill:"none",stroke:"currentColor",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":!0},g=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",y:-74,icon:(0,t.jsxs)("svg",{...l,children:[(0,t.jsx)("path",{d:"M13.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"}),(0,t.jsx)("path",{d:"M13.5 3v5.5H19M12 12v5M9.5 14.5h5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",y:-142,icon:(0,t.jsxs)("svg",{...l,children:[(0,t.jsx)("rect",{x:"3.5",y:"4.5",width:"17",height:"15",rx:"2.5"}),(0,t.jsx)("circle",{cx:"8.75",cy:"9.5",r:"1.5"}),(0,t.jsx)("path",{d:"m4 17 4.5-4 3 2.5 4-4.5 5 5"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",y:-210,icon:(0,t.jsxs)("svg",{...l,children:[(0,t.jsx)("path",{d:"M3.5 7a2 2 0 0 1 2-2h3.6a2 2 0 0 1 1.5.7L12 7.3h6.5a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"}),(0,t.jsx)("path",{d:"M12 10.5v5M9.5 13h5"})]})}],w=`
  body { margin: 0; background: #e6eaed; }

  .fab {
    --fab-fill: #c93d1c;
    --fab-ink: #fff;
    position: fixed;
    right: max(8px, env(safe-area-inset-right));
    bottom: max(8px, env(safe-area-inset-bottom));
    z-index: 50;
    font-family: system-ui, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
    pointer-events: none;
  }

  .fab-btn {
    position: relative;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--fab-ink);
    font: inherit;
    cursor: pointer;
    pointer-events: auto;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color .15s ease;
  }
  .fab-btn:active { background: rgba(0, 0, 0, .14); }
  .fab-btn:focus-visible { outline: 3px solid #17212b; outline-offset: 3px; }
  @media (hover: hover) {
    .fab-btn:hover:not(:active) { background: rgba(255, 255, 255, .13); }
  }

  .fab-plus {
    width: 28px;
    height: 28px;
    transition: transform .4s cubic-bezier(.3, 1.5, .5, 1);
  }
  .fab-btn[aria-expanded="true"] .fab-plus { transform: rotate(45deg); }

  .fab-action { pointer-events: none; }
  .fab-action svg {
    opacity: 0;
    transform: scale(.6);
    transition: opacity .12s ease, transform .2s ease;
  }
  .fab-label {
    position: absolute;
    right: calc(100% + 12px);
    top: 50%;
    padding: 6px 12px;
    border-radius: 8px;
    background: #fff;
    color: #17212b;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
    white-space: nowrap;
    box-shadow: 0 1px 4px rgba(23, 33, 43, .14);
    opacity: 0;
    transform: translate(8px, -50%);
    transition: opacity .1s ease, transform .2s ease;
  }

  .fab.is-open .fab-action { pointer-events: auto; }
  .fab.is-open .fab-action svg {
    opacity: 1;
    transform: none;
    transition-delay: calc(var(--i) * 40ms + 90ms);
  }
  .fab.is-open .fab-label {
    opacity: 1;
    transform: translate(0, -50%);
    transition-duration: .2s, .25s;
    transition-delay: calc(var(--i) * 40ms + 180ms);
  }

  @media (prefers-reduced-motion: reduce) {
    .fab *, .fab.is-open .fab-action svg, .fab.is-open .fab-label {
      transition-duration: 0s;
      transition-delay: 0s;
    }
  }
`;function I({onAction:b}){let[o,r]=(0,a.useState)(!1),p=(0,a.useRef)(null),d=(0,a.useRef)(null),u=(0,a.useId)();(0,a.useEffect)(()=>{if(!o)return;let e=c=>{p.current?.contains(c.target)||r(!1)},n=c=>{c.key==="Escape"&&(d.current?.focus(),r(!1))};return document.addEventListener("pointerdown",e),document.addEventListener("keydown",n),()=>{document.removeEventListener("pointerdown",e),document.removeEventListener("keydown",n)}},[o]);let x=e=>{d.current?.focus(),r(!1),b?.(e)};return(0,t.jsx)("div",{ref:p,className:o?"fab is-open":"fab",children:(0,t.jsxs)(s,{id:u,role:"group","aria-label":"\u65B0\u589E\u5167\u5BB9",blur:6,contrast:18,fill:"var(--fab-fill)",shadow:"0 4px 12px rgba(74, 24, 12, .26)",style:{width:112,height:340},children:[(0,t.jsx)(s.Item,{style:{position:"absolute",left:24,bottom:24,width:64,height:64,zIndex:2},children:(0,t.jsx)("button",{ref:d,type:"button",className:"fab-btn","data-testid":"go","aria-label":o?"\u6536\u5408\u65B0\u589E\u9078\u55AE":"\u5C55\u958B\u65B0\u589E\u9078\u55AE","aria-expanded":o,"aria-controls":u,onClick:()=>r(e=>!e),children:(0,t.jsx)("svg",{...l,className:"fab-plus",strokeWidth:2.2,children:(0,t.jsx)("path",{d:"M12 5v14M5 12h14"})})})}),g.map((e,n)=>(0,t.jsx)(s.Item,{x:0,y:o?e.y:0,transition:o?"bouncy":"smooth",delay:(o?n:g.length-1-n)*40,style:{position:"absolute",left:30,bottom:30,width:52,height:52,zIndex:1},children:(0,t.jsxs)("button",{type:"button",className:"fab-btn fab-action",style:{"--i":n},inert:!o,onClick:()=>x(e.id),children:[e.icon,(0,t.jsx)("span",{className:"fab-label",children:e.label})]})},e.id))]})})}function f(){return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("style",{children:w}),(0,t.jsx)(I,{onAction:o=>{console.log("action:",o)}})]})}(0,y.createRoot)(document.getElementById("root")).render(v.default.createElement(f));
