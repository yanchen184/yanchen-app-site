import{b as q}from"./c-57MNAJFG.js";import{a as C,b as I}from"./c-K5K75P3W.js";import{b as x}from"./c-427Z5ASM.js";var F=x(C(),1),N=x(q(),1);var m=x(C(),1),d=x(I(),1),c=320,l=16,$=4e3,_=2600,z=40;function S(r,o,s,i){let e=Math.max(s/o.width,i/o.height),n=o.width*e,a=o.height*e;r.drawImage(o,(s-n)/2,(i-a)/2,n,a)}function B(r){let o=document.createElement("canvas");o.width=l,o.height=l;let s=o.getContext("2d",{willReadFrequently:!0});S(s,r,l,l);let i=s.getImageData(0,0,l,l).data,e=[];for(let n=0;n<l*l;n++)e.push([i[n*4],i[n*4+1],i[n*4+2]]);return e}function L(r,o,s,i){let e=c/l;r.imageSmoothingEnabled=!1;for(let n=0;n<l*l;n++){let[a,b,M]=o[s[n]],v=.8+.2*Math.sin(i/220+n*.7);r.fillStyle=`rgb(${Math.round(a*v)},${Math.round(b*v)},${Math.round(M*v)})`;let t=n%l*e,u=Math.floor(n/l)*e;r.fillRect(t,u,e+1,e+1)}}function T(r,o,s){let i=Math.max(1,Math.round(c/s)),e=document.createElement("canvas");e.width=i,e.height=i,S(e.getContext("2d"),o,i,i),r.imageSmoothingEnabled=!1,r.drawImage(e,0,0,c,c)}var j=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #0f172a;
    font-family: system-ui, "Microsoft JhengHei", sans-serif;
  }
  .card {
    background: #111827;
    padding: 24px;
    border-radius: 18px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
  }
  .frame {
    width: ${c}px;
    height: ${c}px;
    border-radius: 12px;
    overflow: hidden;
    background: #000;
  }
  .frame canvas { display: block; }
  .hint {
    color: #94a3b8;
    font-size: 14px;
    height: 20px;
    margin: 0;
  }
  .btn {
    padding: 10px 36px;
    border: 0;
    border-radius: 999px;
    background: linear-gradient(135deg, #6366f1, #ec4899);
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.15s, opacity 0.15s;
  }
  .btn:hover:not(:disabled) { transform: translateY(-1px); }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; }
`;function A(){let r=(0,m.useRef)(null),o=(0,m.useRef)(null),[s,i]=(0,m.useState)(null),[e,n]=(0,m.useState)(!1),[a,b]=(0,m.useState)("idle");(0,m.useEffect)(()=>{let t=new Image;t.onload=()=>{o.current=B(t),i(t)},t.onerror=()=>n(!0),t.src="./photo.jpg"},[]),(0,m.useEffect)(()=>{if(a!=="idle")return;let t=r.current.getContext("2d");t.fillStyle="#1e293b",t.fillRect(0,0,c,c),t.fillStyle="#94a3b8",t.font="16px system-ui, 'Microsoft JhengHei', sans-serif",t.textAlign="center",t.textBaseline="middle",t.fillText(e?"\u627E\u4E0D\u5230 ./photo.jpg":"\u6309\u4E0B\u300C\u7522\u751F\u300D\u958B\u59CB",c/2,c/2)},[a,e]),(0,m.useEffect)(()=>{if(a!=="generating")return;let t=r.current.getContext("2d"),u=o.current,f=u.map((p,w)=>w),h,y=0,g=p=>{if(p-y>200){y=p;for(let w=0;w<24;w++){let k=Math.floor(Math.random()*f.length),R=Math.floor(Math.random()*f.length);[f[k],f[R]]=[f[R],f[k]]}}L(t,u,f,p),h=requestAnimationFrame(g)};h=requestAnimationFrame(g);let E=setTimeout(()=>b("revealing"),$);return()=>{cancelAnimationFrame(h),clearTimeout(E)}},[a]),(0,m.useEffect)(()=>{if(a!=="revealing"||!s)return;let t=r.current.getContext("2d"),u,f=performance.now(),h=y=>{let g=Math.min(1,(y-f)/_),E=g<.5?4*g*g*g:1-Math.pow(-2*g+2,3)/2;if(g>=1){t.imageSmoothingEnabled=!0,S(t,s,c,c),b("done");return}let p=1+(z-1)*(1-E);T(t,s,p),u=requestAnimationFrame(h)};return u=requestAnimationFrame(h),()=>cancelAnimationFrame(u)},[a,s]);let M=a==="generating"||a==="revealing";return(0,d.jsxs)(d.Fragment,{children:[(0,d.jsx)("style",{children:j}),(0,d.jsx)("div",{className:"page",children:(0,d.jsxs)("div",{className:"card",children:[(0,d.jsx)("div",{className:"frame",children:(0,d.jsx)("canvas",{ref:r,width:c,height:c})}),(0,d.jsx)("p",{className:"hint",children:a==="generating"?"\u7522\u751F\u4E2D\u2026":a==="revealing"?"\u5373\u5C07\u5B8C\u6210\u2026":a==="done"?"\u5B8C\u6210":e?"\u5716\u7247\u8F09\u5165\u5931\u6557":""}),(0,d.jsx)("button",{"data-testid":"go",className:"btn",disabled:!s||M,onClick:()=>b("generating"),children:M?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"})]})})]})}(0,N.createRoot)(document.getElementById("root")).render(F.default.createElement(A));
