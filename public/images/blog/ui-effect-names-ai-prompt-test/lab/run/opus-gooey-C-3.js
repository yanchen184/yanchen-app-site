import{a as M,b as P,c as I,d as R}from"./c-57WD6IZV.js";import{c as h,d as i,e as E,f as C,g as l}from"./c-JLFSAAZT.js";import"./c-7G6OCBBG.js";import"./c-63YRY2IV.js";import"./c-GDJQRAOI.js";import{b as T}from"./c-57MNAJFG.js";import{a as N,b as S}from"./c-K5K75P3W.js";import{b as d}from"./c-427Z5ASM.js";var z=d(N(),1),B=d(T(),1);var f=d(N(),1);var o=d(S(),1),k=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",Icon:M,offset:82,duration:.44},{id:"image",label:"\u52A0\u5165\u5716\u7247",Icon:I,offset:154,duration:.41},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",Icon:P,offset:226,duration:.38}],A=70,D=290,F=`
  body {
    margin: 0;
    background: #f1f3f1;
  }

  .fab {
    --fab-color: #cf3d1c;
    --fab-ink: #2b211e;
    position: fixed;
    right: calc(32px + env(safe-area-inset-right, 0px));
    bottom: calc(32px + env(safe-area-inset-bottom, 0px));
    z-index: 1000;
    width: 60px;
    height: 60px;
    font-family: "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", system-ui, sans-serif;
  }

  .fab *,
  .fab *::before {
    box-sizing: border-box;
  }

  .fab-goo {
    position: absolute;
    right: -40px;
    bottom: -40px;
    display: block;
    overflow: visible;
    pointer-events: none;
  }

  .fab-goo circle {
    fill: var(--fab-color);
  }

  .fab button {
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: #fff;
    font: inherit;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .fab button:focus-visible {
    outline: 3px solid var(--fab-ink);
    outline-offset: 3px;
  }

  .fab-main {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: grid;
    place-items: center;
    width: 60px;
    height: 60px;
  }

  .fab-main-icon,
  .fab-action-icon {
    display: grid;
    place-items: center;
  }

  .fab svg.lucide {
    display: block;
    transition: transform 140ms ease-out;
  }

  .fab button:active svg.lucide {
    transform: scale(0.86);
  }

  .fab-actions {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .fab-actions li {
    position: absolute;
    top: 6px;
    left: 6px;
    width: 48px;
    height: 48px;
  }

  .fab-action {
    position: relative;
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
  }

  .fab-main::before,
  .fab-action::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: #fff;
    opacity: 0;
    transition: opacity 140ms ease-out;
  }

  .fab-main-icon,
  .fab-action-icon {
    position: relative;
  }

  .fab-label {
    position: absolute;
    top: 50%;
    right: calc(100% + 12px);
    padding: 7px 12px;
    border-radius: 8px;
    background: #fff;
    color: var(--fab-ink);
    font-size: 14px;
    font-weight: 500;
    line-height: 20px;
    white-space: nowrap;
    box-shadow: 0 1px 4px rgb(43 33 30 / 0.16);
  }

  @media (hover: hover) {
    .fab-main:hover::before,
    .fab-action:hover::before {
      opacity: 0.14;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fab svg.lucide,
    .fab-main::before,
    .fab-action::before {
      transition: none;
    }
  }
`;function G({progress:a,offset:t}){let n=i(a,s=>D-t*s);return(0,o.jsx)(l.circle,{cx:A,cy:n,r:24})}function K({action:a,progress:t,onSelect:n}){let{label:s,Icon:u,offset:r}=a,p=i(t,x=>-r*x),b=i(t,[.35,.8],[0,1]),m=i(t,[.3,1],[.6,1]),y=i(t,[.65,.95],[0,1]),g=i(t,[.65,1],[10,0]);return(0,o.jsx)(l.li,{style:{y:p},children:(0,o.jsxs)("button",{type:"button",className:"fab-action",onClick:()=>n(a.id),children:[(0,o.jsx)(l.span,{className:"fab-action-icon",style:{opacity:b,scale:m},children:(0,o.jsx)(u,{size:22,strokeWidth:2,"aria-hidden":"true"})}),(0,o.jsx)(l.span,{className:"fab-label",style:{opacity:y,x:g,y:"-50%"},children:s})]})})}function U({onAction:a}){let[t,n]=(0,f.useState)(!1),s=(0,f.useRef)(null),u=E(),r=h(0),p=h(0),b=h(0),m=[r,p,b],y=i(r,e=>e*45);(0,f.useEffect)(()=>{let e=t?1:0,c=[r,p,b];if(u){c.forEach(v=>v.jump(e));return}c.forEach((v,O)=>{C(v,e,{type:"spring",visualDuration:k[O].duration,bounce:.28})})},[t,u,r,p,b]);let g=()=>{s.current?.focus({preventScroll:!0}),n(!1)},x=e=>{g(),a?.(e)};return(0,o.jsxs)("div",{className:"fab",onKeyDown:e=>{e.key==="Escape"&&t&&(e.stopPropagation(),g())},children:[(0,o.jsxs)("svg",{className:"fab-goo",width:"140",height:"360",viewBox:"0 0 140 360","aria-hidden":"true",children:[(0,o.jsx)("defs",{children:(0,o.jsxs)("filter",{id:"fab-goo-filter",filterUnits:"userSpaceOnUse",x:"0",y:"0",width:"140",height:"360",colorInterpolationFilters:"sRGB",children:[(0,o.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"12",result:"blur"}),(0,o.jsx)("feColorMatrix",{in:"blur",type:"matrix",values:`1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 22 -8.4`,result:"goo"}),(0,o.jsxs)("feMerge",{result:"shape",children:[(0,o.jsx)("feMergeNode",{in:"goo"}),(0,o.jsx)("feMergeNode",{in:"SourceGraphic"})]}),(0,o.jsx)("feDropShadow",{in:"shape",dx:"0",dy:"4",stdDeviation:"5",floodColor:"#5c1f10",floodOpacity:"0.28"})]})}),(0,o.jsxs)("g",{filter:"url(#fab-goo-filter)",children:[k.map((e,c)=>(0,o.jsx)(G,{progress:m[c],offset:e.offset},e.id)),(0,o.jsx)("circle",{cx:A,cy:D,r:30})]})]}),(0,o.jsx)("button",{ref:s,type:"button",className:"fab-main","data-testid":"go","aria-label":"\u65B0\u589E","aria-expanded":t,"aria-controls":"fab-actions",onClick:()=>n(e=>!e),children:(0,o.jsx)(l.span,{className:"fab-main-icon",style:{rotate:y},children:(0,o.jsx)(R,{size:28,strokeWidth:2.25,"aria-hidden":"true"})})}),(0,o.jsx)("ul",{id:"fab-actions",className:"fab-actions",inert:!t,children:k.map((e,c)=>(0,o.jsx)(K,{action:e,progress:m[c],onSelect:x},e.id))})]})}function w(){return(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)("style",{children:F}),(0,o.jsx)(U,{onAction:t=>{}})]})}(0,B.createRoot)(document.getElementById("root")).render(z.default.createElement(w));
