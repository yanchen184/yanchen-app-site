import{a as b}from"./c-UT543AQW.js";import{b as M}from"./c-57MNAJFG.js";import{a as h,b as g}from"./c-K5K75P3W.js";import{b as f}from"./c-427Z5ASM.js";var k=f(h(),1),w=f(M(),1);var n=f(h(),1);var t=f(g(),1),o=64,i=52,x=14,v=o/2+x+i/2,y=i+x,m=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M13.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"}),(0,t.jsx)("path",{d:"M13.5 3v5.5H19M12 12v5.5M9.25 14.75h5.5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("rect",{x:"3.5",y:"4.5",width:"17",height:"15",rx:"2.5"}),(0,t.jsx)("circle",{cx:"8.75",cy:"9.5",r:"1.5"}),(0,t.jsx)("path",{d:"m4 17 4.5-4 3 2.5 4-4.5 5 5"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("path",{d:"M3.5 7a2 2 0 0 1 2-2h3.6a2 2 0 0 1 1.5.7L12 7.3h6.5a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"}),(0,t.jsx)("path",{d:"M12 10.5v5M9.5 13h5"})]})}],E=o/2+v+y*(m.length-1)+i/2,z=`
  body {
    margin: 0;
    min-height: 100dvh;
    background: #e4ecea;
    color: #12332f;
    color-scheme: light;
    font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei UI", "Noto Sans TC", sans-serif;
  }

  .fab {
    position: fixed;
    z-index: 50;
    right: calc(28px + env(safe-area-inset-right, 0px));
    bottom: calc(28px + env(safe-area-inset-bottom, 0px));
    pointer-events: none;
  }

  .fab-btn {
    position: relative;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: #fff;
    font: inherit;
    cursor: pointer;
    pointer-events: auto;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 160ms ease;
  }
  .fab-main { width: ${o}px; height: ${o}px; }
  .fab-action { width: ${i}px; height: ${i}px; }

  .fab-btn:active { background: rgba(255, 255, 255, .2); }
  .fab-btn:focus-visible { outline: 2px solid #fff; outline-offset: -6px; }
  @media (hover: hover) {
    .fab-btn:hover:not(:active) { background: rgba(255, 255, 255, .12); }
  }

  .fab-btn svg {
    display: block;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .fab-main svg {
    stroke-width: 2;
    transition: transform 380ms cubic-bezier(.3, 1.5, .5, 1);
  }
  .fab-main[aria-expanded="true"] svg { transform: rotate(45deg); }

  .fab-action svg,
  .fab-label {
    opacity: 0;
    transition: opacity 90ms ease, transform 90ms ease;
  }
  .fab-label {
    position: absolute;
    right: calc(100% + 12px);
    top: 50%;
    padding: 7px 12px;
    border-radius: 9px;
    background: #fff;
    color: #12332f;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
    white-space: nowrap;
    transform: translate(8px, -50%);
  }
  .is-open .fab-action svg { opacity: 1; transition: opacity 180ms ease 110ms; }
  .is-open .fab-label {
    opacity: 1;
    transform: translate(0, -50%);
    transition: opacity 200ms ease 200ms, transform 260ms cubic-bezier(.2, .8, .3, 1) 200ms;
  }

  .fab-status {
    position: fixed;
    left: calc(28px + env(safe-area-inset-left, 0px));
    bottom: calc(28px + env(safe-area-inset-bottom, 0px));
    height: ${o}px;
    margin: 0;
    display: flex;
    align-items: center;
    font-size: 15px;
  }

  @media (prefers-reduced-motion: reduce) {
    .fab-btn, .fab-btn svg, .fab-label,
    .is-open .fab-action svg, .is-open .fab-label { transition: none; }
  }
`;function A({onAction:s}){let[a,r]=(0,n.useState)(!1),c=(0,n.useRef)(null),d=(0,n.useRef)(null);(0,n.useEffect)(()=>{if(!a)return;let e=p=>{c.current?.contains(p.target)||r(!1)},l=p=>{p.key==="Escape"&&(d.current?.focus(),r(!1))};return document.addEventListener("pointerdown",e),document.addEventListener("keydown",l),()=>{document.removeEventListener("pointerdown",e),document.removeEventListener("keydown",l)}},[a]);let I=e=>{d.current?.focus({preventScroll:!0}),r(!1),s?.(e)};return(0,t.jsx)("div",{ref:c,className:a?"fab is-open":"fab",children:(0,t.jsxs)(b,{blur:7,contrast:18,fill:"#0d5148",shadow:"0 2px 4px rgba(8,48,42,.18), 0 8px 18px rgba(8,48,42,.2)",filterPadding:48,style:{width:o,height:E},children:[(0,t.jsx)(b.Item,{x:0,y:0,style:{position:"absolute",left:0,bottom:0,zIndex:1},children:(0,t.jsx)("button",{ref:d,type:"button",className:"fab-btn fab-main","data-testid":"go","aria-label":"\u65B0\u589E","aria-expanded":a,"aria-controls":"fab-actions-file fab-actions-image fab-actions-folder",onClick:()=>r(e=>!e),children:(0,t.jsx)("svg",{width:"28",height:"28",viewBox:"0 0 24 24","aria-hidden":"true",children:(0,t.jsx)("path",{d:"M12 5v14M5 12h14"})})})}),m.map((e,l)=>(0,t.jsx)(b.Item,{x:0,y:a?-(v+y*l):0,transition:a?"bouncy":"snappy",delay:a?l*40:(m.length-1-l)*30,style:{position:"absolute",left:(o-i)/2,bottom:(o-i)/2},children:(0,t.jsxs)("button",{id:`fab-actions-${e.id}`,type:"button",className:"fab-btn fab-action",inert:!a,onClick:()=>I(e),children:[(0,t.jsx)("svg",{width:"24",height:"24",viewBox:"0 0 24 24","aria-hidden":"true",children:e.icon}),(0,t.jsx)("span",{className:"fab-label",children:e.label})]})},e.id))]})})}function u(){let[s,a]=(0,n.useState)(null);(0,n.useEffect)(()=>{if(!s)return;let c=setTimeout(()=>a(null),2400);return()=>clearTimeout(c)},[s]);let r=c=>a({label:c.label});return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("style",{children:z}),(0,t.jsx)("p",{className:"fab-status",role:"status",children:s?`\u5DF2\u9078\u53D6\u300C${s.label}\u300D`:""}),(0,t.jsx)(A,{onAction:r})]})}(0,w.createRoot)(document.getElementById("root")).render(k.default.createElement(u));
