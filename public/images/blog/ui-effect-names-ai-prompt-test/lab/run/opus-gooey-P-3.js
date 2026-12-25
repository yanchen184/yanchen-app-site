import{b as F}from"./c-57MNAJFG.js";import{a as N,b as V}from"./c-K5K75P3W.js";import{b as $}from"./c-427Z5ASM.js";var S=$(N(),1),q=$(F(),1);var x=$(N(),1),o=$(V(),1),B=32,H=26,A=[86,166,246],T=24,I=20,P=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",icon:(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)("path",{d:"M13.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"}),(0,o.jsx)("path",{d:"M13.5 3v5.5H19M12 12v5M9.5 14.5h5"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",icon:(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)("rect",{x:"3.5",y:"4.5",width:"17",height:"15",rx:"2.5"}),(0,o.jsx)("circle",{cx:"8.7",cy:"9.5",r:"1.5"}),(0,o.jsx)("path",{d:"m4 17 4.6-4.2 3.2 2.8 3.7-4 5 5"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)("path",{d:"M3.5 7a2 2 0 0 1 2-2h3.8l2.2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"}),(0,o.jsx)("path",{d:"M12 10.8v5M9.5 13.3h5"})]})}],w=(e,t=0,r=1)=>Math.min(r,Math.max(t,e)),h=e=>e.toFixed(2);function k(e,t,r,s,l,n){let u=Math.sin(s),g=Math.cos(s),m=t*u,c=e+r*t*g,p=Math.abs(n-c),v=Math.max(0,m-l),y=Math.min(.6*Math.hypot(v,p),v/Math.max(g,.01),p/Math.max(u,.01)),b=m-g*y,a=c+r*u*y,i=n-r*p*.4;return`M${h(m)} ${h(c)}C${h(b)} ${h(a)} ${h(l)} ${h(i)} ${h(l)} ${h(n)}L${h(-l)} ${h(n)}C${h(-l)} ${h(i)} ${h(-b)} ${h(a)} ${h(-m)} ${h(c)}Z`}function G(e,t,r){let s=t.y-e.y,l=s-e.r-t.r;if(!r.attached){if(r.reach<.3)return"";let b=.6*Math.sqrt(w(r.reach/(T/2)));return k(-e.y,e.r,-1,b,.5,-(e.y+e.r+r.reach))+k(-t.y,t.r,1,b,.5,-(t.y-t.r-r.reach))}let n=Math.sqrt(Math.abs(e.r**2-t.r**2));if(s<=n+.01)return"";let u=w((s-n)/20),g=Math.min(e.r,t.r),m=.6*g*u*r.strength,c,p;if(l>=0)c=Math.max(.8,m*Math.pow(w(1-l/T),.8)),p=e.r+l/2;else{p=(s*s+e.r**2-t.r**2)/(2*s);let b=Math.sqrt(Math.max(0,e.r**2-p**2));c=Math.min(g,Math.hypot(m,b))}let v=b=>Math.min(Math.PI/2,Math.asin(w(c/b))+.6*u),y=-(e.y+p);return k(-e.y,e.r,-1,v(e.r),c,y)+k(-t.y,t.r,1,v(t.r),c,y)}var _=()=>({open:!1,pos:[0,0,0],vel:[0,0,0],delay:[0,0,0],links:[0,1,2].map(()=>({attached:!0,reach:0,strength:1})),hoverTarget:[0,0,0,0],hover:[0,0,0,0],pulse:0,pulseVel:0,frame:0,last:0});function C(e){return[{y:0,r:B+e.pulse+e.hover[0]},...e.pos.map((t,r)=>({y:t,r:18+(H-18)*w(t/A[r])+e.hover[r+1]}))]}function R(e,t){let r=e[0];for(let s=1;s<=t;s++)e[s].y+e[s].r>r.y+r.r&&(r=e[s]);return r}function D(e,t){let r=e.open?110:150,s=e.open?13.5:22;for(let n=0;n<3;n++){if(e.delay[n]>0){e.delay[n]-=t;continue}let u=e.open?A[n]:0;e.vel[n]+=((u-e.pos[n])*r-e.vel[n]*s)*t,e.pos[n]+=e.vel[n]*t}e.pulseVel+=(-e.pulse*320-e.pulseVel*14)*t,e.pulse+=e.pulseVel*t;for(let n=0;n<4;n++)e.hover[n]+=(e.hoverTarget[n]-e.hover[n])*(1-Math.exp(-t*18));let l=C(e);e.links.forEach((n,u)=>{let g=l[u+1],m=R(l,u),c=g.y-m.y-m.r-g.r;if(n.attached)n.strength+=(1-n.strength)*(1-Math.exp(-t*16)),c>T&&(n.attached=!1,n.reach=c/2,n.strength=0,e.pulseVel-=22);else{let p=c<(e.open?4:I),v=p?c/2+2:0;n.reach+=(v-n.reach)*(1-Math.exp(-t*(p?30:15))),(c<=0||p&&n.reach>=c/2)&&(n.attached=!0,n.strength=0,e.pulseVel+=28)}})}function j(e){return e.pos.every((t,r)=>e.delay[r]<=0&&Math.abs(t-(e.open?A[r]:0))<.05&&Math.abs(e.vel[r])<.5)&&Math.abs(e.pulse)<.02&&Math.abs(e.pulseVel)<.3&&e.hover.every((t,r)=>Math.abs(t-e.hoverTarget[r])<.02)&&e.links.every(t=>t.attached?t.strength>.99:t.reach<.1)}function L({onAction:e}){let[t,r]=(0,x.useState)(!1),s=(0,x.useRef)(null);s.current===null&&(s.current=_());let l=(0,x.useRef)([]),n=(0,x.useRef)([]),u=(0,x.useRef)([]),g=(0,x.useRef)(null);function m(){let a=s.current,i=C(a);i.forEach((f,d)=>{l.current[d]?.setAttribute("cy",h(-f.y)),l.current[d]?.setAttribute("r",h(f.r))}),a.links.forEach((f,d)=>{n.current[d]?.setAttribute("d",G(R(i,d),i[d+1],f));let M=u.current[d];if(M){let z=w((a.pos[d]/A[d]-.5)/.4);M.style.transform=`translateY(${h(-a.pos[d])}px)`,M.style.setProperty("--shown",z.toFixed(3))}})}function c(a){let i=s.current,f=Math.min((a-i.last)/1e3,1/30);i.last=a;let d=Math.max(1,Math.ceil(f*240));for(let M=0;M<d;M++)D(i,f/d);m(),i.frame=j(i)?0:requestAnimationFrame(c)}function p(){let a=s.current;a.frame||(a.last=performance.now(),a.frame=requestAnimationFrame(c))}(0,x.useEffect)(()=>{let a=s.current,i=a.open!==t;return a.open=t,window.matchMedia("(prefers-reduced-motion: reduce)").matches?(a.pos=t?[...A]:[0,0,0],a.vel=[0,0,0],a.delay=[0,0,0],a.pulse=0,a.pulseVel=0,a.links.forEach(f=>{f.attached=!t,f.reach=0,f.strength=t?0:1}),m()):(i&&(a.delay=t?[.09,.045,0]:[0,.05,.1],a.pulseVel-=60),m(),p()),()=>{cancelAnimationFrame(a.frame),a.frame=0}},[t]);function v(a,i){window.matchMedia("(prefers-reduced-motion: reduce)").matches||(s.current.hoverTarget[a]=i?2:0,p())}let y=a=>({onPointerEnter:i=>i.pointerType==="mouse"&&v(a,!0),onPointerLeave:()=>v(a,!1)});function b(){s.current.hoverTarget=[0,0,0,0],g.current?.focus({preventScroll:!0}),r(!1)}return(0,o.jsxs)("div",{className:"fab",onKeyDown:a=>{a.key==="Escape"&&t&&b()},children:[(0,o.jsxs)("svg",{className:"fab-liquid",viewBox:"-60 -300 120 350","aria-hidden":"true",children:[P.map((a,i)=>(0,o.jsx)("path",{ref:f=>{n.current[i]=f}},a.id)),[0,1,2,3].map(a=>(0,o.jsx)("circle",{cx:"0",ref:i=>{l.current[a]=i}},a))]}),(0,o.jsx)("button",{ref:g,type:"button",className:"fab-main","data-testid":"go","aria-expanded":t,"aria-controls":"fab-actions","aria-label":t?"\u6536\u5408\u65B0\u589E\u9078\u55AE":"\u5C55\u958B\u65B0\u589E\u9078\u55AE",onClick:()=>r(a=>!a),...y(0),children:(0,o.jsx)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:(0,o.jsx)("path",{d:"M12 4.5v15M4.5 12h15"})})}),(0,o.jsx)("div",{id:"fab-actions",role:"group","aria-label":"\u65B0\u589E",inert:!t,children:P.map((a,i)=>(0,o.jsxs)("button",{type:"button",className:"fab-item",ref:f=>{u.current[i]=f},onClick:()=>{b(),e?.(a)},...y(i+1),children:[(0,o.jsx)("span",{className:"fab-label",children:a.label}),(0,o.jsx)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:a.icon})]},a.id))})]})}function E(){let[e,t]=(0,x.useState)("");return(0,x.useEffect)(()=>{if(!e)return;let r=setTimeout(()=>t(""),2200);return()=>clearTimeout(r)},[e]),(0,o.jsxs)("main",{className:"page",children:[(0,o.jsx)("style",{children:O}),(0,o.jsx)("p",{className:"status",role:"status",children:e&&(0,o.jsx)("span",{children:e},e)}),(0,o.jsx)(L,{onAction:r=>t(`\u5DF2\u9078\u64C7\u300C${r.label}\u300D`)})]})}var O=`
  body { margin: 0; background: #dce9e2; }

  .page {
    min-height: 100vh;
    min-height: 100dvh;
    color: #1b2b25;
    font-family: system-ui, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  }

  .fab {
    position: fixed;
    right: calc(32px + env(safe-area-inset-right, 0px));
    bottom: calc(32px + env(safe-area-inset-bottom, 0px));
    width: 64px;
    height: 64px;
    z-index: 10;
  }

  .fab-liquid {
    position: absolute;
    left: -28px;
    top: -268px;
    width: 120px;
    height: 350px;
    pointer-events: none;
    fill: #db3d27;
    stroke: #db3d27;
    stroke-width: 1;
    stroke-linejoin: round;
    filter: drop-shadow(0 5px 7px rgb(88 32 20 / .24));
  }

  .fab button {
    position: absolute;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: #fff;
    font: inherit;
    cursor: pointer;
    display: grid;
    place-items: center;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .fab button:focus-visible {
    outline: 3px solid #1b2b25;
    outline-offset: 4px;
  }

  .fab button > svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .fab .fab-main { inset: 0; width: 64px; height: 64px; z-index: 1; }

  .fab-main > svg {
    width: 30px;
    height: 30px;
    transition: transform .5s cubic-bezier(.3, 1.5, .5, 1);
  }
  .fab-main[aria-expanded="true"] > svg { transform: rotate(135deg); }
  .fab-main:active > svg { scale: .86; }

  .fab .fab-item {
    --shown: 0;
    left: 6px;
    top: 6px;
    width: 52px;
    height: 52px;
  }

  .fab-item > svg {
    width: 24px;
    height: 24px;
    opacity: var(--shown);
    transform: scale(calc(.5 + .5 * var(--shown)));
  }
  .fab-item:active > svg { scale: .86; }

  .fab-label {
    position: absolute;
    right: 100%;
    top: 50%;
    padding: 12px 16px 12px 12px;
    color: #1b2b25;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.25;
    white-space: nowrap;
    opacity: var(--shown);
    transform: translate(calc((1 - var(--shown)) * 14px), -50%);
  }
  .fab-item:hover .fab-label { color: #a82713; }

  .status {
    position: fixed;
    right: calc(112px + env(safe-area-inset-right, 0px));
    bottom: calc(32px + env(safe-area-inset-bottom, 0px));
    height: 64px;
    margin: 0;
    display: flex;
    align-items: center;
    font-size: 16px;
    font-weight: 600;
    pointer-events: none;
  }
  .status span { animation: status-in .3s .25s both ease-out; }
  @keyframes status-in { from { opacity: 0; transform: translateX(10px); } }

  @media (prefers-reduced-motion: reduce) {
    .fab-main > svg { transition: none; }
    .status span { animation: none; }
  }
`;(0,q.createRoot)(document.getElementById("root")).render(S.default.createElement(E));
