import{b as F}from"./c-57MNAJFG.js";import{a as S,b as k}from"./c-K5K75P3W.js";import{b as p}from"./c-427Z5ASM.js";var N=p(S(),1),R=p(F(),1);var a=p(S(),1),o=p(k(),1),t=320,L=4e3,q=2600,z=40,b=16,x=t/b,T=`
  * { box-sizing: border-box; }
  body {
    margin: 0;
    min-height: 100vh;
    background: #0f172a;
    font-family: system-ui, -apple-system, "Microsoft JhengHei", sans-serif;
  }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
  }
  .card {
    background: #1e293b;
    border-radius: 20px;
    padding: 20px;
    width: ${t+40}px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
    color: #e2e8f0;
  }
  .title {
    margin: 0 0 14px;
    font-size: 18px;
    font-weight: 600;
  }
  .frame {
    width: ${t}px;
    height: ${t}px;
    border-radius: 14px;
    overflow: hidden;
    background: #0b1120;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #64748b;
    font-size: 14px;
  }
  .pic {
    display: block;
    width: ${t}px;
    height: ${t}px;
  }
  .error {
    color: #f87171;
    text-align: center;
    padding: 16px;
  }
  .btn {
    margin-top: 16px;
    width: 100%;
    height: 46px;
    border: none;
    border-radius: 12px;
    background: linear-gradient(135deg, #8b5cf6, #ec4899);
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.15s, opacity 0.2s;
  }
  .btn:hover:not(:disabled) { transform: translateY(-1px); }
  .btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;function j(){let e=(0,a.useRef)(null);return(0,a.useEffect)(()=>{let c=e.current.getContext("2d"),u=Array.from({length:x*x},()=>Math.random()*360),h=performance.now(),s,n=g=>{let f=(g-h)/1e3;for(let r=0;r<x;r++)for(let i=0;i<x;i++){let d=r*x+i,w=Math.sin(f*3+i*.5+r*.35),v=(u[d]+f*25+w*20)%360,y=45+20*Math.sin(f*4+d*.7);c.fillStyle=`hsl(${v} 70% ${y}%)`,c.fillRect(i*b,r*b,b,b)}s=requestAnimationFrame(n)};return s=requestAnimationFrame(n),()=>cancelAnimationFrame(s)},[]),(0,o.jsx)("canvas",{ref:e,width:t,height:t,className:"pic"})}function G({src:e}){let m=(0,a.useRef)(null),[c,u]=(0,a.useState)(!1);return(0,a.useEffect)(()=>{let h=m.current;if(!h)return;let s=h.getContext("2d"),n=new Image,g=document.createElement("canvas"),f=g.getContext("2d"),r,i=!1;return n.onload=()=>{let d=Math.min(n.naturalWidth,n.naturalHeight),w=(n.naturalWidth-d)/2,v=(n.naturalHeight-d)/2,y=performance.now(),A=I=>{if(i)return;let E=Math.min((I-y)/q,1),C=1-Math.pow(1-E,3),$=Math.max(1,z*(1-C)),l=Math.max(1,Math.round(t/$));g.width=l,g.height=l,f.imageSmoothingEnabled=!0,f.drawImage(n,w,v,d,d,0,0,l,l),s.imageSmoothingEnabled=l<t,s.clearRect(0,0,t,t),s.drawImage(g,0,0,l,l,0,0,t,t),E<1&&(r=requestAnimationFrame(A))};r=requestAnimationFrame(A)},n.onerror=()=>{i||u(!0)},n.src=e,()=>{i=!0,cancelAnimationFrame(r)}},[e]),c?(0,o.jsx)("div",{className:"error",children:"\u5716\u7247\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u78BA\u8A8D public./photo.jpg \u5B58\u5728"}):(0,o.jsx)("canvas",{ref:m,width:t,height:t,className:"pic"})}function M(){let[e,m]=(0,a.useState)("idle"),[c,u]=(0,a.useState)(0);return(0,a.useEffect)(()=>{if(e!=="generating")return;let n=setTimeout(()=>m("done"),L);return()=>clearTimeout(n)},[e,c]),(0,o.jsxs)("div",{className:"page",children:[(0,o.jsx)("style",{children:T}),(0,o.jsxs)("div",{className:"card",children:[(0,o.jsx)("h2",{className:"title",children:"AI \u7522\u5716"}),(0,o.jsxs)("div",{className:"frame",children:[e==="idle"&&(0,o.jsx)("span",{children:"\u5C1A\u672A\u7522\u751F\u5716\u7247"}),e==="generating"&&(0,o.jsx)(j,{}),e==="done"&&(0,o.jsx)(G,{src:"./photo.jpg"},c)]}),(0,o.jsx)("button",{"data-testid":"go",className:"btn",onClick:()=>{e!=="generating"&&(u(n=>n+1),m("generating"))},disabled:e==="generating",children:e==="generating"?"\u7522\u751F\u4E2D\u2026":e==="done"?"\u518D\u7522\u751F\u4E00\u6B21":"\u7522\u751F"})]})]})}(0,R.createRoot)(document.getElementById("root")).render(N.default.createElement(M));
