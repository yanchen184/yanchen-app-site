import{b as B}from"./c-57MNAJFG.js";import{a as E,b as R}from"./c-K5K75P3W.js";import{b as g}from"./c-427Z5ASM.js";var k=g(E(),1),A=g(B(),1);var c=g(E(),1),f=g(R(),1),t=320,h=16,L=4e3,T=2600,j=48,x=(e,r,s)=>{let a=Math.imul(e|0,374761393)^Math.imul(r|0,668265263)^Math.imul(s|0,1274126177);return a=Math.imul(a^a>>>13,1103515245),a^=a>>>16,(a>>>0)/4294967295},z=e=>e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2,F=e=>{let r=Math.min(e.naturalWidth,e.naturalHeight);return{sx:(e.naturalWidth-r)/2,sy:(e.naturalHeight-r)/2,s:r}},G=e=>{e.fillStyle="#e2e8f0",e.fillRect(0,0,t,t),e.fillStyle="#475569",e.font="16px system-ui, sans-serif",e.textAlign="center",e.textBaseline="middle",e.fillText("\u6309\u4E0B\u300C\u7522\u751F\u300D\u958B\u59CB",t/2,t/2)},H=(e,r,s)=>{let a=t/h;for(let i=0;i<a;i++)for(let o=0;o<a;o++){let n=Math.floor((r+x(i,o,7)*600)/160),l=x(i,o,n),d=40+x(n,i,o)*25;e.fillStyle=`hsl(${Math.floor(l*360)} 70% ${d}%)`,e.fillRect(i*h,o*h,h,h)}e.fillStyle="rgba(0, 0, 0, 0.35)",e.fillRect(0,0,t,t),e.fillStyle="#ffffff",e.font="600 18px system-ui, sans-serif",e.textAlign="center",e.textBaseline="middle",e.fillText(`\u7522\u751F\u4E2D\u2026 ${Math.round(s*100)}%`,t/2,t/2)},I=(e,r,s)=>{let{sx:a,sy:i,s:o}=F(r);if(s<=1){e.imageSmoothingEnabled=!0,e.drawImage(r,a,i,o,o,0,0,t,t);return}let n=Math.max(1,Math.round(t/s)),l=document.createElement("canvas");l.width=n,l.height=n;let d=l.getContext("2d");d.imageSmoothingEnabled=!0,d.drawImage(r,a,i,o,o,0,0,n,n),e.imageSmoothingEnabled=!1,e.drawImage(l,0,0,n,n,0,0,t,t)},_=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #eef2ff, #fdf2f8);
    font-family: system-ui, -apple-system, "Microsoft JhengHei", sans-serif;
  }
  .card {
    background: #fff;
    border-radius: 16px;
    padding: 20px;
    width: 360px;
    box-shadow: 0 10px 30px rgba(15, 23, 42, 0.12);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }
  .frame {
    width: ${t}px;
    height: ${t}px;
    border-radius: 12px;
    display: block;
    background: #e2e8f0;
  }
  .btn {
    width: 100%;
    padding: 12px 0;
    border: none;
    border-radius: 10px;
    font-size: 16px;
    font-weight: 600;
    color: #fff;
    background: #4f46e5;
    cursor: pointer;
    transition: background 0.2s, transform 0.1s;
  }
  .btn:hover:not(:disabled) { background: #4338ca; }
  .btn:active:not(:disabled) { transform: scale(0.98); }
  .btn:disabled { background: #a5b4fc; cursor: not-allowed; }
  .error { color: #b91c1c; font-size: 14px; margin: 0; }
`;function M(){let e=(0,c.useRef)(null),r=(0,c.useRef)(null),[s,a]=(0,c.useState)(!1),[i,o]=(0,c.useState)(!1),[n,l]=(0,c.useState)("idle");(0,c.useEffect)(()=>{let u=new Image;u.onload=()=>{r.current=u,a(!0)},u.onerror=()=>o(!0),u.src="./photo.jpg"},[]),(0,c.useEffect)(()=>{let u=e.current;if(!u)return;let p=u.getContext("2d");if(n==="idle"){G(p);return}let b=r.current;if(!s||!b)return;if(n==="done"){I(p,b,1);return}let y,C=performance.now(),w=S=>{let v=S-C;if(n==="generating"){let m=Math.min(v/L,1);if(H(p,S,m),m>=1){l("revealing");return}}else if(n==="revealing"){let m=Math.min(v/T,1),N=z(m),$=m>=1?1:Math.pow(2,Math.log2(j)*(1-N));if(I(p,b,$),m>=1){l("done");return}}y=requestAnimationFrame(w)};return y=requestAnimationFrame(w),()=>cancelAnimationFrame(y)},[n,s]);let d=n==="generating"||n==="revealing";return(0,f.jsxs)("div",{className:"page",children:[(0,f.jsx)("style",{children:_}),(0,f.jsxs)("div",{className:"card",children:[(0,f.jsx)("canvas",{ref:e,width:t,height:t,className:"frame"}),i&&(0,f.jsx)("p",{className:"error",children:"\u7121\u6CD5\u8F09\u5165 ./photo.jpg\uFF0C\u8ACB\u78BA\u8A8D\u6A94\u6848\u653E\u5728 public \u8CC7\u6599\u593E\u3002"}),(0,f.jsx)("button",{className:"btn","data-testid":"go",onClick:()=>{d||!s||l("generating")},disabled:d||!s,children:d?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"})]})]})}(0,A.createRoot)(document.getElementById("root")).render(k.default.createElement(M));
