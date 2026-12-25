import{b as N}from"./c-57MNAJFG.js";import{a as h,b as v}from"./c-K5K75P3W.js";import{b as i}from"./c-427Z5ASM.js";var w=i(h(),1),M=i(N(),1);var r=i(h(),1),e=i(v(),1),u=320,y=u/2,x=110,k=64,I=56,$="#6366f1",b={width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":!0},E=()=>(0,e.jsx)("svg",{...b,children:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"})}),C=()=>(0,e.jsxs)("svg",{...b,children:[(0,e.jsx)("path",{d:"M6 2h8l6 6v14H6z"}),(0,e.jsx)("path",{d:"M14 2v6h6"})]}),z=()=>(0,e.jsxs)("svg",{...b,children:[(0,e.jsx)("rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}),(0,e.jsx)("circle",{cx:"8.5",cy:"8.5",r:"1.5"}),(0,e.jsx)("path",{d:"M21 15l-5-5L5 21"})]}),A=()=>(0,e.jsx)("svg",{...b,children:(0,e.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"})}),p=[{id:"file",label:"\u65B0\u589E\u6A94\u6848",angle:0,Icon:C},{id:"image",label:"\u52A0\u5165\u5716\u7247",angle:45,Icon:z},{id:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",angle:90,Icon:A}],c=(n,o,a,l)=>({left:y-n/2,top:y-n/2,width:n,height:n,transform:`translate(${o}px, ${a}px) scale(${l})`});function F({onPick:n}){let[o,a]=(0,r.useState)(!1);(0,r.useEffect)(()=>{if(!o)return;let t=s=>{s.key==="Escape"&&a(!1)};return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)},[o]);let l=t=>o?t*70:(p.length-1-t)*45,m=t=>{if(!o)return{x:0,y:0};let s=t*Math.PI/180;return{x:-x*Math.cos(s),y:-x*Math.sin(s)}};return(0,e.jsxs)("div",{className:"fab-root",children:[(0,e.jsx)("svg",{width:"0",height:"0",style:{position:"absolute"},"aria-hidden":"true",children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"goo",x:"-50%",y:"-50%",width:"200%",height:"200%",colorInterpolationFilters:"sRGB",children:[(0,e.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"9",result:"blur"}),(0,e.jsx)("feColorMatrix",{in:"blur",mode:"matrix",values:"1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9",result:"goo"}),(0,e.jsx)("feComposite",{in:"SourceGraphic",in2:"goo",operator:"atop"})]})})}),(0,e.jsxs)("div",{className:"fab-blobs",children:[(0,e.jsx)("div",{className:"blob",style:c(k,0,0,1)}),p.map((t,s)=>{let{x:d,y:f}=m(t.angle);return(0,e.jsx)("div",{className:"blob",style:{...c(I,d,f,o?1:.35),transitionDelay:`${l(s)}ms`}},t.id)})]}),(0,e.jsxs)("div",{className:"fab-icons",children:[p.map((t,s)=>{let{x:d,y:f}=m(t.angle),{Icon:S}=t;return(0,e.jsx)("button",{type:"button",className:`fab-sub${o?" open":""}`,style:{...c(I,d,f,o?1:.35),transitionDelay:`${l(s)}ms`},title:t.label,"aria-label":t.label,tabIndex:o?0:-1,onClick:()=>{n(t.label),a(!1)},children:(0,e.jsx)(S,{})},t.id)}),(0,e.jsx)("button",{type:"button","data-testid":"go",className:"fab-main",style:c(k,0,0,1),"aria-expanded":o,"aria-label":o?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE",onClick:()=>a(t=>!t),children:(0,e.jsx)("span",{className:"fab-plus",style:{transform:o?"rotate(45deg)":"rotate(0deg)"},children:(0,e.jsx)(E,{})})})]})]})}function g(){let[n,o]=(0,r.useState)("\u9EDE\u53F3\u4E0B\u89D2\u7684\u300C\uFF0B\u300D\u5C55\u958B\u9078\u55AE");return(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("style",{children:`
        * { box-sizing: border-box; }
        body { margin: 0; }

        .page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          padding: 48px;
          background: #f4f4f8;
          font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
          color: #1f2937;
        }
        .page h1 { margin: 0 0 12px; font-size: 28px; }
        .page p { margin: 0; font-size: 16px; color: #4b5563; }

        .fab-root {
          position: fixed;
          right: 24px;
          bottom: 24px;
          width: ${u}px;
          height: ${u}px;
          pointer-events: none;
          z-index: 1000;
        }

        .fab-blobs {
          position: absolute;
          inset: 0;
          filter: url(#goo);
          pointer-events: none;
        }

        .blob {
          position: absolute;
          border-radius: 50%;
          background: ${$};
          transition: transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .fab-icons {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }

        .fab-sub,
        .fab-main {
          position: absolute;
          border: 0;
          padding: 0;
          border-radius: 50%;
          background: transparent;
          color: #fff;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          -webkit-tap-highlight-color: transparent;
        }

        .fab-sub {
          opacity: 0;
          pointer-events: none;
          transition:
            transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1),
            opacity 0.25s ease,
            background-color 0.2s ease;
        }
        .fab-sub.open {
          opacity: 1;
          pointer-events: auto;
        }
        .fab-sub.open:hover {
          background-color: rgba(255, 255, 255, 0.18);
        }

        .fab-main {
          pointer-events: auto;
          font-size: 0;
          transition: background-color 0.2s ease;
        }
        .fab-main:hover {
          background-color: rgba(255, 255, 255, 0.12);
        }

        .fab-plus {
          display: flex;
          transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .fab-sub:focus-visible,
        .fab-main:focus-visible {
          outline: 3px solid #fff;
          outline-offset: 2px;
        }
      `}),(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("h1",{children:"\u6D6E\u52D5\u9078\u55AE"}),(0,e.jsx)("p",{children:n})]}),(0,e.jsx)(F,{onPick:a=>o(`\u5DF2\u9078\u64C7\uFF1A${a}`)})]})}(0,M.createRoot)(document.getElementById("root")).render(w.default.createElement(g));
