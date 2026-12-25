import{b as D}from"./c-57MNAJFG.js";import{a as z,b as C}from"./c-K5K75P3W.js";import{b as w}from"./c-427Z5ASM.js";var O=w(z(),1),_=w(D(),1);var c=w(z(),1),r=w(C(),1),G=32,K=26,y=[78,146,214],T=y.map((t,n)=>t-(n?y[n-1]:0)),J=[84,92,100],Q=[170,145,125],F=.92,U=.8,I=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",icon:(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)("path",{d:"M13.5 3H7a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 7 21h10a1.5 1.5 0 0 0 1.5-1.5V8z"}),(0,r.jsx)("path",{d:"M13.5 3v5h5M12 11.5v6M9 14.5h6"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",icon:(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)("rect",{x:"3.5",y:"4.5",width:"17",height:"15",rx:"2"}),(0,r.jsx)("circle",{cx:"8.75",cy:"9.5",r:"1.5"}),(0,r.jsx)("path",{d:"m4 17 4.5-4 3 2.5 4-4.5 5 5"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)("path",{d:"M3.5 18V6A1.5 1.5 0 0 1 5 4.5h4.2l2.3 2.5H19a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z"}),(0,r.jsx)("path",{d:"M12 10.5v5.5M9.25 13.25h5.5"})]})}],x=(t,n,s)=>Math.min(s,Math.max(n,t)),Y=()=>({y:[0,0,0],v:[0,0,0],joined:[!0,!0,!0],neck:[1,1,1],main:1,mainV:0,hover:[0,0,0,0]}),$=(t,n)=>K*(.7+.3*x(t.y[n]/y[n],0,1))+t.hover[n]*2,B=t=>G*t.main+t.hover[3]*2;function V(t,n,s,o,e){let l=t+s*n*.5,f=t+s*n*.95,m=t+s*o,b=n*.85,a=v=>v.toFixed(2);return`M${a(-b)} ${a(-l)}Q${a(-e)} ${a(-f)} ${a(-e)} ${a(-m)}L${a(e)} ${a(-m)}Q${a(e)} ${a(-f)} ${a(b)} ${a(-l)}Z`}function Z(t,n){let s=n?t.y[n-1]:0,o=t.y[n],e=o-s,l=t.neck[n];if(e<10||l<.02)return"";let f=n?$(t,n-1):B(t),m=$(t,n),b=(e-f-m)/2,a=Math.min(4+24*Math.max(0,F-e/T[n]),m*.8)*l,v=l>.96?1:0,h=b>0?b*l:b;return V(s,f,1,f+h+v,a)+V(o,m,-1,m+h+v,a)}function W(t,n,s,o){for(let e=0;e<3;e++){let l=n?y[e]:0,f=n?J[e]:Q[e],m=n?t.joined[e]?.72:.56:.84,b=2*Math.sqrt(f)*m;t.v[e]+=(f*(l-t.y[e])-b*t.v[e])*o,t.y[e]+=t.v[e]*o}for(let e=0;e<3;e++){let l=(t.y[e]-(e?t.y[e-1]:0))/T[e];t.joined[e]&&l>F?t.joined[e]=!1:!t.joined[e]&&!n&&l<U&&(t.joined[e]=!0);let f=t.joined[e]?26:15;t.neck[e]+=((t.joined[e]?1:0)-t.neck[e])*(1-Math.exp(-f*o))}t.mainV+=(300*(1-t.main)-17*t.mainV-t.v[0]*.07)*o,t.main+=t.mainV*o;for(let e=0;e<4;e++){let l=s===e?1:0;t.hover[e]+=(l-t.hover[e])*(1-Math.exp(-16*o))}}function q(t,n,s){for(let o=0;o<3;o++)t.y[o]=n?y[o]:0,t.v[o]=0,t.joined[o]=!n,t.neck[o]=n?0:1;t.main=1,t.mainV=0;for(let o=0;o<4;o++)t.hover[o]=s===o?1:0}function X(t,n,s){return t.y.every((o,e)=>Math.abs(o-(n?y[e]:0))<.1)&&t.v.every(o=>Math.abs(o)<1)&&t.neck.every(o=>Math.abs(o-(n?0:1))<.02)&&Math.abs(t.main-1)<.001&&Math.abs(t.mainV)<.01&&t.hover.every((o,e)=>Math.abs(o-(s===e?1:0))<.01)}function L({children:t}){return(0,r.jsx)("svg",{className:"icon",viewBox:"0 0 24 24","aria-hidden":"true",children:t})}function tt({onSelect:t}){let[n,s]=(0,c.useState)(!1),o=(0,c.useRef)(null),e=(0,c.useRef)(null),l=(0,c.useRef)(null),f=(0,c.useRef)([]),m=(0,c.useRef)([]),b=(0,c.useRef)([]),a=(0,c.useRef)(null);a.current===null&&(a.current=Y());let v=(0,c.useRef)(!1),h=(0,c.useRef)(-1),g=(0,c.useRef)(0),k=(0,c.useCallback)(()=>{let i=a.current,u=x(i.v[0]/3500*i.neck[0],-.1,.1),d=B(i);l.current.setAttribute("rx",d*(1-u*.6)),l.current.setAttribute("ry",d*(1+u));for(let p=0;p<3;p++){let M=x(Math.abs(i.v[p])/5e3,0,.18),P=$(i,p),E=f.current[p];E.setAttribute("cy",-i.y[p]),E.setAttribute("rx",P*(1-M*.7)),E.setAttribute("ry",P*(1+M)),m.current[p].setAttribute("d",Z(i,p));let j=i.y[p]/y[p],S=b.current[p];S.style.transform=`translateY(${-i.y[p]}px)`,S.style.setProperty("--ink",x((j-.4)/.4,0,1)),S.style.setProperty("--size",.5+.5*x(j,0,1.1))}},[]),A=(0,c.useCallback)(()=>{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){cancelAnimationFrame(g.current),g.current=0,q(a.current,v.current,h.current),k();return}if(g.current)return;let i=performance.now(),u=d=>{let p=x((d-i)/1e3,0,.03333333333333333);i=d;for(let M=0;M<4;M++)W(a.current,v.current,h.current,p/4);X(a.current,v.current,h.current)?(q(a.current,v.current,h.current),g.current=0):g.current=requestAnimationFrame(u),k()};g.current=requestAnimationFrame(u)},[k]);(0,c.useLayoutEffect)(()=>(v.current=n,!n&&h.current!==3&&(h.current=-1),k(),A(),()=>{cancelAnimationFrame(g.current),g.current=0}),[n,k,A]),(0,c.useEffect)(()=>{if(!n)return;let i=d=>{o.current.contains(d.target)||s(!1)},u=d=>{d.key==="Escape"&&(e.current.focus(),s(!1))};return document.addEventListener("pointerdown",i),document.addEventListener("keydown",u),()=>{document.removeEventListener("pointerdown",i),document.removeEventListener("keydown",u)}},[n]);let R=i=>({onPointerEnter:u=>{u.pointerType==="mouse"&&(h.current=i,A())},onPointerLeave:()=>{h.current===i&&(h.current=-1,A())}}),H=i=>{e.current.focus({preventScroll:!0}),s(!1),t?.(i)};return(0,r.jsxs)("div",{className:"fab",ref:o,"data-open":n,children:[(0,r.jsxs)("svg",{className:"liquid",viewBox:"-80 -280 160 360","aria-hidden":"true",children:[(0,r.jsx)("defs",{children:(0,r.jsxs)("filter",{id:"droplet-goo",filterUnits:"userSpaceOnUse",x:"-80",y:"-280",width:"160",height:"360",colorInterpolationFilters:"sRGB",children:[(0,r.jsx)("feGaussianBlur",{stdDeviation:"6"}),(0,r.jsx)("feColorMatrix",{values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"})]})}),(0,r.jsxs)("g",{filter:"url(#droplet-goo)",children:[I.map((i,u)=>(0,r.jsxs)("g",{children:[(0,r.jsx)("path",{ref:d=>{m.current[u]=d}}),(0,r.jsx)("ellipse",{ref:d=>{f.current[u]=d}})]},i.id)),(0,r.jsx)("ellipse",{ref:l})]})]}),(0,r.jsx)("button",{ref:e,type:"button",className:"btn go","data-testid":"go","aria-label":n?"\u6536\u5408\u65B0\u589E\u9078\u55AE":"\u5C55\u958B\u65B0\u589E\u9078\u55AE","aria-expanded":n,"aria-controls":"droplet-actions",onClick:()=>s(i=>!i),...R(3),children:(0,r.jsx)(L,{children:(0,r.jsx)("path",{d:"M12 4.5v15M4.5 12h15"})})}),(0,r.jsx)("div",{id:"droplet-actions",role:"group","aria-label":"\u65B0\u589E",inert:!n,children:I.map((i,u)=>(0,r.jsxs)("button",{ref:d=>{b.current[u]=d},type:"button",className:"btn item",onClick:()=>H(i.id),...R(u),children:[(0,r.jsx)(L,{children:i.icon}),(0,r.jsx)("span",{className:"label",style:{"--delay":`${300-u*50}ms`},children:i.label})]},i.id))})]})}function N(){return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)("style",{children:et}),(0,r.jsx)("main",{className:"page",children:(0,r.jsx)(tt,{onSelect:n=>{}})})]})}var et=`
  body { margin: 0; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    background: #dfe8e3;
    font-family: "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", system-ui, sans-serif;
  }

  .fab {
    --liquid: #0b4f45;
    position: fixed;
    right: calc(32px + env(safe-area-inset-right, 0px));
    bottom: calc(32px + env(safe-area-inset-bottom, 0px));
    width: 64px;
    height: 64px;
    z-index: 10;
  }

  .liquid {
    position: absolute;
    left: -48px;
    bottom: -48px;
    width: 160px;
    height: 360px;
    fill: var(--liquid);
    pointer-events: none;
    filter: drop-shadow(0 5px 8px rgb(5 45 38 / 0.26));
  }

  .btn {
    position: absolute;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: #fff;
    font: inherit;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  .btn:focus { outline: none; }
  .btn:focus-visible {
    outline: 3px solid var(--liquid);
    outline-offset: 4px;
  }

  .go { inset: 0; z-index: 1; }
  .item { left: 6px; top: 6px; width: 52px; height: 52px; }

  .icon {
    width: 24px;
    height: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .go .icon {
    width: 28px;
    height: 28px;
    stroke-width: 2.25;
    transition: transform 460ms cubic-bezier(0.3, 1.4, 0.5, 1);
  }
  .fab[data-open="true"] .go .icon { transform: rotate(135deg); }
  .go:active .icon { scale: 0.86; }

  .item .icon {
    opacity: var(--ink, 0);
    transform: scale(var(--size, 0.5));
  }
  .item:active .icon { scale: 0.88; }

  .label {
    position: absolute;
    right: calc(100% + 12px);
    top: 50%;
    padding: 6px 12px;
    border-radius: 999px;
    background: #fff;
    color: #0a342e;
    font-size: 14px;
    line-height: 20px;
    font-weight: 500;
    white-space: nowrap;
    opacity: 0;
    transform: translate(10px, -50%);
    transition: opacity 90ms ease-out, transform 90ms ease-out;
  }
  .fab[data-open="true"] .label {
    opacity: 1;
    transform: translate(0, -50%);
    transition: opacity 200ms ease-out var(--delay),
                transform 280ms cubic-bezier(0.2, 0.9, 0.3, 1) var(--delay);
  }

  @media (prefers-reduced-motion: reduce) {
    .go .icon,
    .label,
    .fab[data-open="true"] .label { transition: none; }
  }
`;(0,_.createRoot)(document.getElementById("root")).render(O.default.createElement(N));
