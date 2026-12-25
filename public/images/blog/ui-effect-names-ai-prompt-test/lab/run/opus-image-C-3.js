import{b as G}from"./c-57MNAJFG.js";import{a as F,b as H}from"./c-K5K75P3W.js";import{b as w}from"./c-427Z5ASM.js";var q=w(F(),1),D=w(G(),1);var x=w(F(),1),c=w(H(),1),L="./photo.jpg",O=4e3,W=1e3,j=400,u=16,d=40,h=u*d,A=[[233,237,232],[200,214,208],[143,172,166],[78,112,114],[222,178,138]],E=e=>Math.min(1,Math.max(0,e)),z=e=>e*e*(3-2*e);function R(e,a){let r=Math.sin(e*127.1+a*311.7)*43758.5453;return r-Math.floor(r)}function $(e,a,r){let o=a*u+e,t=r/1.8+R(o,7)*10,n=Math.floor(t),i=R(o,n),l=i+(R(o,n+1)-i)*z(t-n),m=.5+.25*Math.sin(e*.38+r*.55)+.25*Math.cos(a*.32-r*.42+e*.12),s=E(l*.5+m*.5)*(A.length-1),f=Math.min(A.length-2,Math.floor(s)),[y,p,v]=A[f].map((b,g)=>Math.round(b+(A[f+1][g]-b)*(s-f)));return`rgb(${y},${p},${v})`}function B(e){let a=Math.min(e.naturalWidth,e.naturalHeight),r=e,o=[(e.naturalWidth-a)/2,(e.naturalHeight-a)/2,a,a],t={};for(let n=512;n>=u;n/=2){let i=document.createElement("canvas");i.width=i.height=n;let l=i.getContext("2d");l.imageSmoothingQuality="high",l.drawImage(r,...o,0,0,n,n),t[n]=i,r=i,o=[0,0,n,n]}return[t[16],t[32],t[64]]}function _(e,a,r){e.clearRect(0,0,h,h),e.globalAlpha=r;for(let o=0;o<u;o++)for(let t=0;t<u;t++)e.fillStyle=$(t,o,a),e.fillRect(t*d,o*d,d,d);e.globalAlpha=1}function J(e,a,r,o){e.clearRect(0,0,h,h),e.imageSmoothingEnabled=!1;for(let t=0;t<u;t++)for(let n=0;n<u;n++){let i=R(t*u+n,99)*.35,l=E((r-i)/.65)*4;if(l>=4)continue;let m=Math.floor(l),s=z(l-m),f=n*d,y=t*d,p=(v,b)=>{let g=v.width/u;e.globalAlpha=b,e.drawImage(v,n*g,t*g,g,g,f,y,d,d)};m===0?(e.globalAlpha=1,e.fillStyle=$(n,t,a),e.fillRect(f,y,d,d),p(o[0],s)):m<3?(p(o[m-1],1),p(o[m],s)):p(o[2],1-s)}e.globalAlpha=1}var Q={idle:"",generating:"\u6B63\u5728\u7522\u751F\u5716\u7247",revealing:"\u6B63\u5728\u7522\u751F\u5716\u7247",done:"\u5716\u7247\u5DF2\u5B8C\u6210",error:""};function C(){let e=(0,x.useRef)(null),[a,r]=(0,x.useState)(0),[o,t]=(0,x.useState)("idle"),[n,i]=(0,x.useState)(!1),l=o==="generating"||o==="revealing";return(0,x.useEffect)(()=>{if(a===0)return;let s=e.current.getContext("2d"),f=window.matchMedia("(prefers-reduced-motion: reduce)").matches,y=performance.now(),p=0,v=!1,b=null,g=!1,M=null,S=new Image;S.src=L,S.decode().then(()=>{v||(b=B(S))}).catch(()=>{g=!0});let T=N=>{let k=Math.max(0,N-y),P=f?0:k/1e3;if(M===null&&k>=O){if(g){s.clearRect(0,0,h,h),i(!1),t("error");return}b&&(M=N,i(!0),t("revealing"))}if(M===null)_(s,P,E(k/j));else{let I=E((N-M)/W);if(I>=1){s.clearRect(0,0,h,h),t("done");return}f?_(s,0,1-I):J(s,P,I,b)}p=requestAnimationFrame(T)};return p=requestAnimationFrame(T),()=>{v=!0,cancelAnimationFrame(p)}},[a]),(0,c.jsxs)("main",{className:"page",children:[(0,c.jsx)("style",{children:U}),(0,c.jsxs)("section",{className:"card","aria-label":"AI \u7522\u5716",children:[(0,c.jsxs)("div",{className:"frame","aria-busy":l,children:[o==="idle"&&(0,c.jsx)("p",{className:"hint",children:"\u5716\u7247\u6703\u986F\u793A\u5728\u9019\u88E1"}),o==="error"&&(0,c.jsx)("p",{className:"hint",role:"alert",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u518D\u6309\u4E00\u6B21\u300C\u7522\u751F\u300D"}),n&&(0,c.jsx)("img",{className:"photo",src:L,alt:"AI \u7522\u751F\u7684\u5716\u7247",width:"320",height:"320"}),(0,c.jsx)("canvas",{ref:e,className:"pixels",width:h,height:h,"aria-hidden":"true"})]}),(0,c.jsx)("button",{type:"button",className:"go","data-testid":"go","aria-disabled":l,onClick:()=>{l||(t("generating"),r(s=>s+1))},children:l?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"}),(0,c.jsx)("span",{className:"sr-only",role:"status",children:Q[o]})]})]})}var U=`
body { margin: 0; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  box-sizing: border-box;
  display: grid;
  place-items: center;
  padding: 16px;
  background: #dfe5e1;
  color: #1d3032;
  font-family: system-ui, -apple-system, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif;
}

.card {
  position: relative;
  display: grid;
  gap: 12px;
  padding: 12px;
  border-radius: 20px;
  background: #fbfcfa;
  box-shadow: 0 1px 2px rgb(29 48 50 / 0.08), 0 16px 40px -16px rgb(29 48 50 / 0.25);
}

.frame {
  position: relative;
  width: min(320px, calc(100vw - 56px));
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 10px;
  background: #e9ede8;
}

.hint {
  margin: 0;
  padding: 0 24px;
  text-align: center;
  font-size: 14px;
  line-height: 1.6;
  color: #526769;
}

.photo,
.pixels {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}

.photo { object-fit: cover; }
.pixels { pointer-events: none; }

.go {
  height: 46px;
  border: 0;
  border-radius: 10px;
  background: #1f4649;
  color: #fff;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease, transform 120ms ease;
}

.go:active { transform: scale(0.985); }

.go:focus-visible {
  outline: 2px solid #1f4649;
  outline-offset: 3px;
}

.go[aria-disabled="true"] {
  background: #e3e9e5;
  color: #4b6163;
  cursor: default;
  transform: none;
}

@media (hover: hover) {
  .go:not([aria-disabled="true"]):hover { background: #2b5b5e; }
}

@media (prefers-reduced-motion: reduce) {
  .go { transition: none; }
  .go:active { transform: none; }
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
`;(0,D.createRoot)(document.getElementById("root")).render(q.default.createElement(C));
