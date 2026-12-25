import{b as H}from"./c-57MNAJFG.js";import{a as F,b as G}from"./c-K5K75P3W.js";import{b as k}from"./c-427Z5ASM.js";var z=k(F(),1),I=k(H(),1);var y=k(F(),1),e=k(G(),1),C=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",icon:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("path",{d:"M13.5 3.5H7A1.5 1.5 0 0 0 5.500 5v14A1.500 1.500 0 0 0 7 20.500h10a1.500 1.500 0 0 0 1.500-1.500V8.500z"}),(0,e.jsx)("path",{d:"M13.500 3.500v5h5M12 11.800v5.400M9.300 14.500h5.400"})]})},{id:"image",label:"\u52A0\u5165\u5716\u7247",icon:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("rect",{x:"3.500",y:"4.500",width:"17",height:"15",rx:"2"}),(0,e.jsx)("circle",{cx:"8.700",cy:"9.500",r:"1.500"}),(0,e.jsx)("path",{d:"m4 17.200 4.600-4.200 3.200 2.900 3.700-4 4.700 4.600"})]})},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",icon:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("path",{d:"M3.500 7A1.500 1.500 0 0 1 5 5.500h4.300l2.200 2.500H19a1.500 1.500 0 0 1 1.500 1.500V17a1.500 1.500 0 0 1-1.500 1.500H5A1.500 1.500 0 0 1 3.500 17z"}),(0,e.jsx)("path",{d:"M12 10.700v5M9.500 13.200h5"})]})}],A=[86,166,246],S=32,L=26,T=24,_=14,R=(h,s,u)=>Math.min(u,Math.max(s,h)),M=(h,s,u)=>h+(s-h)*u;function q(h,s,u,c,v){let d=u-h-s-c;if(d<-20||v.t<.02)return"";let f=h+s*.7,p=u-c*.7,g=s*.62,m=c*.62;if(v.attached){let N=R((d+20)/(T+20),0,1),x=M(Math.min(s,c)*.7,4,Math.pow(N,.8))*v.t,w=(f+p)/2,t=M(f,w,.6),r=M(p,w,.6);return`M${-g} ${-f}Q${-x} ${-t} ${-x} ${-w}Q${-x} ${-r} ${-m} ${-p}L${m} ${-p}Q${x} ${-r} ${x} ${-w}Q${x} ${-t} ${g} ${-f}Z`}let $=Math.max(0,d/2)*v.t,o=h+s+$,l=u-c-$,b=M(f,o,.5),P=M(p,l,.5);return`M${-g} ${-f}Q-3 ${-b} 0 ${-o}Q3 ${-b} ${g} ${-f}ZM${-m} ${-p}Q-3 ${-P} 0 ${-l}Q3 ${-P} ${m} ${-p}Z`}function D({main:h,drops:s,necks:u,items:c}){let v=window.matchMedia("(prefers-reduced-motion: reduce)"),d=A.map(()=>({y:0,v:0,target:0,next:0,at:0})),f=A.map(()=>({attached:!0,t:1})),p=[0,1,2,3].map(()=>({x:0,target:0})),g=!1,m=0,$=0,o=()=>{let t=d.map((n,i)=>n.y/A[i]),r=t.reduce((n,i)=>n+i,0)/t.length;return{progress:t,mainR:S+4*(1-r)+p[0].x,dropR:t.map((n,i)=>M(17,L,R(n*1.3,0,1))+p[i+1].x)}},l=(t,r)=>{let n=t?d[t-1].y:0,i=t?r.dropR[t-1]:r.mainR;return d[t].y-n-i-r.dropR[t]},b=()=>{let t=o();h.setAttribute("r",t.mainR),d.forEach((r,n)=>{let i=1+R(Math.abs(r.v)/5e3,0,.24);s[n].setAttribute("cy",-r.y),s[n].setAttribute("rx",t.dropR[n]/Math.sqrt(i)),s[n].setAttribute("ry",t.dropR[n]*i);let B=n?d[n-1].y:0,a=n?t.dropR[n-1]:t.mainR;u[n].setAttribute("d",q(B,a,r.y,t.dropR[n],f[n]));let E=R((t.progress[n]-.5)/.4,0,1);c[n].style.transform=`translate3d(0, ${-r.y}px, 0)`,c[n].style.opacity=E,c[n].style.setProperty("--icon-scale",M(.5,1,E))})},P=(t,r)=>{let n=g?130:150,i=g?14:19;d.forEach(a=>{r>=a.at&&(a.target=a.next),a.v+=((a.target-a.y)*n-a.v*i)*t,a.y+=a.v*t}),p.forEach(a=>{a.x+=(a.target-a.x)*(1-Math.exp(-18*t))});let B=o();f.forEach((a,E)=>{let Q=l(E,B);a.attached&&Q>T?a.attached=!1:!a.attached&&Q<_&&(a.attached=!0),a.t+=((a.attached?1:0)-a.t)*(1-Math.exp(-22*t))})},N=()=>d.every(t=>t.target===t.next&&Math.abs(t.v)<.1&&Math.abs(t.y-t.target)<.05)&&p.every(t=>Math.abs(t.x-t.target)<.01)&&f.every(t=>Math.abs(t.t-(t.attached?1:0))<.01),x=t=>{let r=R((t-$)/1e3,0,.034);$=t;let n=Math.max(1,Math.ceil(r*240));for(let i=0;i<n;i++)P(r/n,t);b(),m=N()?0:requestAnimationFrame(x)},w=()=>{m||($=performance.now(),m=requestAnimationFrame(x))};return b(),{setOpen(t){g=t;let r=performance.now();d.forEach((n,i)=>{n.next=t?A[i]:0,n.at=r+(A.length-1-i)*(t?55:45),v.matches&&(n.y=n.target=n.next,n.v=0,n.at=0,f[i].attached=!t,f[i].t=t?0:1)}),v.matches&&b(),w()},setPress(t,r){p[t].target=r,w()},destroy(){cancelAnimationFrame(m),m=0}}}var U=`
:root { color-scheme: dark; }
body { margin: 0; background: #1d2b2f; }

.fab {
  --honey: #ffb81c;
  --ink: #2a1c00;
  position: fixed;
  right: env(safe-area-inset-right, 0px);
  bottom: env(safe-area-inset-bottom, 0px);
  z-index: 10;
  width: 120px;
  height: 120px;
  font-family: "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", system-ui, sans-serif;
}
.fab-goo {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 120px;
  height: 380px;
  overflow: visible;
  pointer-events: none;
  fill: var(--honey);
  filter: drop-shadow(0 5px 9px rgb(5 14 17 / .42));
}
.fab button {
  position: absolute;
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  color: var(--ink);
  font: inherit;
  cursor: pointer;
  outline: none;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.fab svg.icon {
  display: block;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.fab .fab-item {
  right: 34px;
  bottom: 34px;
  height: 52px;
  display: flex;
  align-items: center;
  gap: 12px;
  white-space: nowrap;
  opacity: 0;
}
.fab-label {
  color: #edf3f2;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: .02em;
}
.fab-icon {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  border-radius: 50%;
}
.fab-icon svg { transform: scale(var(--icon-scale, 1)); }
.fab .fab-main {
  right: 24px;
  bottom: 24px;
  width: 72px;
  height: 72px;
  display: grid;
  place-items: center;
  border-radius: 50%;
}
.fab-main svg {
  transition: transform .5s cubic-bezier(.3, 1.5, .5, 1);
}
.fab-main[aria-expanded="true"] svg { transform: rotate(135deg); }
.fab-main:focus-visible,
.fab-item:focus-visible .fab-icon {
  outline: 2px solid #edf3f2;
  outline-offset: 4px;
}
@media (prefers-reduced-motion: reduce) {
  .fab-main svg { transition: none; }
}
`;function Z({onAction:h}){let[s,u]=(0,y.useState)(!1),c=(0,y.useRef)(null),v=(0,y.useRef)(null),d=(0,y.useRef)([]),f=(0,y.useRef)([]),p=(0,y.useRef)([]),g=(0,y.useRef)(null);(0,y.useEffect)(()=>{let o=D({main:v.current,drops:d.current,necks:f.current,items:p.current});return c.current=o,()=>o.destroy()},[]),(0,y.useEffect)(()=>{if(c.current.setOpen(s),!s)return;let o=l=>{l.key==="Escape"&&(g.current.focus(),u(!1))};return window.addEventListener("keydown",o),()=>window.removeEventListener("keydown",o)},[s]);let m=o=>({onPointerEnter:l=>l.pointerType==="mouse"&&c.current.setPress(o,2),onPointerDown:()=>c.current.setPress(o,-3),onPointerUp:l=>c.current.setPress(o,l.pointerType==="mouse"?2:0),onPointerLeave:()=>c.current.setPress(o,0),onPointerCancel:()=>c.current.setPress(o,0)}),$=o=>{c.current.setPress(o+1,0),g.current.focus({preventScroll:!0}),u(!1),h?.(C[o].id)};return(0,e.jsxs)("div",{className:"fab",children:[(0,e.jsxs)("svg",{className:"fab-goo",viewBox:"-60 -320 120 380","aria-hidden":"true",children:[(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"fab-goo-filter",filterUnits:"userSpaceOnUse",x:"-60",y:"-320",width:"120",height:"380",colorInterpolationFilters:"sRGB",children:[(0,e.jsx)("feGaussianBlur",{stdDeviation:"6"}),(0,e.jsx)("feColorMatrix",{values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"})]})}),(0,e.jsxs)("g",{filter:"url(#fab-goo-filter)",children:[(0,e.jsx)("circle",{ref:v,r:S+4}),C.map((o,l)=>(0,e.jsxs)("g",{children:[(0,e.jsx)("path",{ref:b=>{f.current[l]=b}}),(0,e.jsx)("ellipse",{ref:b=>{d.current[l]=b},rx:"17",ry:"17"})]},o.id))]})]}),(0,e.jsx)("button",{ref:g,type:"button",className:"fab-main","data-testid":"go","aria-label":s?"\u6536\u5408\u65B0\u589E\u9078\u55AE":"\u5C55\u958B\u65B0\u589E\u9078\u55AE","aria-expanded":s,"aria-controls":"fab-actions",onClick:()=>u(o=>!o),...m(0),children:(0,e.jsx)("svg",{className:"icon",viewBox:"0 0 24 24",width:"30",height:"30","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M12 4.500v15M4.500 12h15",strokeWidth:"2.200"})})}),(0,e.jsx)("div",{id:"fab-actions",role:"group","aria-label":"\u65B0\u589E",inert:!s,children:C.map((o,l)=>(0,e.jsxs)("button",{ref:b=>{p.current[l]=b},type:"button",className:"fab-item",onClick:()=>$(l),...m(l+1),children:[(0,e.jsx)("span",{className:"fab-label",children:o.label}),(0,e.jsx)("span",{className:"fab-icon",children:(0,e.jsx)("svg",{className:"icon",viewBox:"0 0 24 24",width:"24",height:"24","aria-hidden":"true",children:o.icon})})]},o.id))})]})}function O({onAction:h}){return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:U}),(0,e.jsx)(Z,{onAction:h})]})}(0,I.createRoot)(document.getElementById("root")).render(z.default.createElement(O));
