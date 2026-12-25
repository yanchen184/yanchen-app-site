import{b as D}from"./c-57MNAJFG.js";import{a as _,b as $}from"./c-K5K75P3W.js";import{b as g}from"./c-427Z5ASM.js";var P=g(_(),1),q=g(D(),1);var s=g(_(),1),i=g($(),1),c=320,f=16,O=4e3,U=1e3,V="./photo.jpg",B=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),Z=e=>e<.5?2*e*e:1-(-2*e+2)**2/2,J={idle:"\u7522\u751F",gen:"\u7522\u751F\u4E2D\u2026",reveal:"\u7522\u751F\u4E2D\u2026",done:"\u91CD\u65B0\u7522\u751F",error:"\u91CD\u8A66"};function K(e,t,n){let l=(200+(Math.sin(e*.55+n*1.1)+Math.cos(t*.45-n*.9)+Math.sin((e+t)*.3+n*.7))*35+n*8)%360,u=52+Math.sin(e*1.7-t*1.3+n*1.5)*12;return`hsl(${l}, 70%, ${u}%)`}function F(e,t){let n=c/f;for(let a=0;a<n;a++)for(let l=0;l<n;l++)e.fillStyle=K(l,a,t),e.fillRect(l*f,a*f,f,f)}function k(e,t,n){let a=Math.min(t.naturalWidth,t.naturalHeight),l=(t.naturalWidth-a)/2,u=(t.naturalHeight-a)/2;e.drawImage(t,l,u,a,a,0,0,n,n)}function G(e,t){e.fillStyle="#1e293b",e.fillRect(0,0,c,c),e.fillStyle="#94a3b8",e.font="16px system-ui, sans-serif",e.textAlign="center",e.textBaseline="middle",e.fillText(t,c/2,c/2)}function I(){let e=(0,s.useRef)(null),t=(0,s.useRef)(null),n=(0,s.useRef)(null),a=(0,s.useRef)("idle"),l=(0,s.useRef)("loading"),u=(0,s.useRef)(!1),v=(0,s.useRef)(0),C=(0,s.useRef)(0),x=(0,s.useRef)(0),[y,H]=(0,s.useState)("idle"),m=r=>{a.current=r,H(r)},R=()=>{if(!(a.current!=="gen"||!u.current)&&l.current!=="loading"){if(l.current==="error"){m("error");return}C.current=performance.now(),m("reveal")}};(0,s.useEffect)(()=>{let r=new Image;return r.onload=()=>{t.current=r,l.current="ready",R()},r.onerror=()=>{l.current="error",R()},r.src=V,()=>{r.onload=null,r.onerror=null}},[]),(0,s.useEffect)(()=>{let r=e.current,o=r.getContext("2d"),p=window.devicePixelRatio||1;r.width=c*p,r.height=c*p,n.current=document.createElement("canvas");let S=0,N=w=>{let h=a.current,d=t.current;if(o.setTransform(p,0,0,p,0,0),o.globalAlpha=1,o.imageSmoothingEnabled=!0,h==="gen")F(o,(w-v.current)/1e3);else if(h==="reveal"&&d){let A=B((w-C.current)/U),M=Z(A),z=Math.max(1,Math.round(f*Math.pow(1/f,M))),E=Math.ceil(c/z),b=n.current;b.width=E,b.height=E;let L=b.getContext("2d");L.imageSmoothingEnabled=!0,k(L,d,E),o.imageSmoothingEnabled=!1,o.drawImage(b,0,0,c,c),o.imageSmoothingEnabled=!0;let T=B(1-A/.35);T>0&&(o.globalAlpha=T,F(o,(w-v.current)/1e3),o.globalAlpha=1),M>0&&(o.globalAlpha=M,k(o,d,c),o.globalAlpha=1),A>=1&&m("done")}else h==="done"&&d?k(o,d,c):h==="error"?G(o,"\u5716\u7247\u8F09\u5165\u5931\u6557"):G(o,"\u5C1A\u672A\u7522\u751F");S=requestAnimationFrame(N)};return S=requestAnimationFrame(N),()=>{cancelAnimationFrame(S),clearTimeout(x.current)}},[]);let W=()=>{let r=a.current;r==="gen"||r==="reveal"||(clearTimeout(x.current),u.current=!1,v.current=performance.now(),m("gen"),x.current=setTimeout(()=>{u.current=!0,R()},O))},j=y==="gen"||y==="reveal";return(0,i.jsxs)("div",{className:"page",children:[(0,i.jsx)("style",{children:`
        body { margin: 0; }
        .page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f1f5f9;
          font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        }
        .card {
          background: #ffffff;
          padding: 24px;
          border-radius: 16px;
          box-shadow: 0 10px 30px rgba(15, 23, 42, 0.12);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 18px;
        }
        .title {
          margin: 0;
          font-size: 20px;
          color: #0f172a;
        }
        .canvas {
          width: ${c}px;
          height: ${c}px;
          border-radius: 12px;
          display: block;
          background: #1e293b;
        }
        .btn {
          background: #6366f1;
          color: #ffffff;
          border: none;
          padding: 12px 32px;
          border-radius: 10px;
          font-size: 16px;
          cursor: pointer;
          min-width: 140px;
          transition: background 0.2s;
        }
        .btn:hover:not(:disabled) {
          background: #4f46e5;
        }
        .btn:disabled {
          background: #a5b4fc;
          cursor: not-allowed;
        }
      `}),(0,i.jsxs)("div",{className:"card",children:[(0,i.jsx)("h1",{className:"title",children:"AI \u7522\u5716"}),(0,i.jsx)("canvas",{ref:e,className:"canvas"}),(0,i.jsx)("button",{"data-testid":"go",className:"btn",onClick:W,disabled:j,children:J[y]})]})]})}(0,q.createRoot)(document.getElementById("root")).render(P.default.createElement(I));
