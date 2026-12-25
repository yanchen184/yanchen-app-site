import{b as v}from"./c-57MNAJFG.js";import{a as c,b as f}from"./c-K5K75P3W.js";import{b as n}from"./c-427Z5ASM.js";var m=n(c(),1),h=n(v(),1);var o=n(c(),1),e=n(f(),1),k=[{key:"file",label:"\u65B0\u589E\u6A94\u6848",x:0,y:-104},{key:"image",label:"\u52A0\u5165\u5716\u7247",x:-74,y:-74},{key:"folder",label:"\u65B0\u589E\u8CC7\u6599\u593E",x:-104,y:0}],w={plus:(0,e.jsx)("path",{d:"M12 5v14M5 12h14"}),file:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("path",{d:"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"}),(0,e.jsx)("path",{d:"M14 3v5h5"})]}),image:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("rect",{x:"3",y:"4",width:"18",height:"16",rx:"2"}),(0,e.jsx)("circle",{cx:"9",cy:"10",r:"2"}),(0,e.jsx)("path",{d:"m21 16-5-5-8 8"})]}),folder:(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}),(0,e.jsx)("path",{d:"M12 11v5M9.5 13.5h5"})]})};function u({name:a}){return(0,e.jsx)("svg",{viewBox:"0 0 24 24",width:"24",height:"24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:w[a]})}function l(){let[a,r]=(0,o.useState)(!1),[g,p]=(0,o.useState)(""),d=(0,o.useRef)(null);(0,o.useEffect)(()=>{let t=i=>{i.key==="Escape"&&r(!1)};return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)},[]);let b=t=>{if(r(!1),t==="image"){d.current?.click();return}p(t==="file"?"\u5DF2\u9078\u64C7\uFF1A\u65B0\u589E\u6A94\u6848":"\u5DF2\u9078\u64C7\uFF1A\u65B0\u589E\u8CC7\u6599\u593E")},y=t=>{let i=t.target.files?.[0];i&&p(`\u5DF2\u52A0\u5165\u5716\u7247\uFF1A${i.name}`),t.target.value=""};return(0,e.jsxs)("div",{className:"page",children:[(0,e.jsx)("style",{children:`
        .page {
          min-height: 100vh;
          margin: 0;
          background: #f4f4f7;
          font-family: system-ui, -apple-system, "Segoe UI", "Microsoft JhengHei", sans-serif;
        }
        .status {
          padding: 32px;
          color: #333;
          font-size: 16px;
        }
        /* \u6574\u7D44\u6309\u9215\u5171\u7528\u7684 goo \u5C64\uFF1A\u53EA\u6709\u9019\u5C64\u5957 filter\uFF0C\u6309\u9215\u4E4B\u9593\u9760\u8FD1\u6642\u6703\u878D\u5408 */
        .goo-layer {
          position: fixed;
          right: 0;
          bottom: 0;
          width: 200px;
          height: 200px;
          pointer-events: none;
          filter: url(#goo);
        }
        .fab-btn {
          position: absolute;
          border: 0;
          padding: 0;
          border-radius: 50%;
          background: #6d5efc;
          color: #fff;
          display: grid;
          place-items: center;
          cursor: pointer;
          pointer-events: auto;
          -webkit-tap-highlight-color: transparent;
          outline: none;
        }
        .fab-btn:focus-visible {
          box-shadow: 0 0 0 3px rgba(109, 94, 252, 0.4);
        }
        .main {
          left: 120px;
          top: 120px;
          width: 56px;
          height: 56px;
          transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.2s;
        }
        .main.open {
          transform: rotate(135deg);
        }
        .main:hover {
          background: #5a4be6;
        }
        .mini {
          left: 124px;
          top: 124px;
          width: 48px;
          height: 48px;
          transition:
            transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1),
            opacity 0.25s ease,
            background 0.2s;
        }
        .mini:hover {
          background: #5a4be6;
        }
        .mini.closed {
          opacity: 0;
          transform: translate(0, 0) scale(0.5);
        }
        .mini.open {
          opacity: 1;
        }
        .hidden-input {
          display: none;
        }
      `}),(0,e.jsx)("svg",{width:"0",height:"0",style:{position:"absolute"},"aria-hidden":"true",children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"goo",colorInterpolationFilters:"sRGB",children:[(0,e.jsx)("feGaussianBlur",{in:"SourceGraphic",stdDeviation:"8",result:"blur"}),(0,e.jsx)("feColorMatrix",{in:"blur",mode:"matrix",values:`1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 18 -7`,result:"goo"}),(0,e.jsx)("feComposite",{in:"SourceGraphic",in2:"goo",operator:"atop"})]})})}),(0,e.jsxs)("div",{className:"goo-layer",children:[k.map((t,i)=>{let s=a,x=s?{transform:`translate(${t.x}px, ${t.y}px) scale(1)`,transitionDelay:`${i*40}ms`}:{transitionDelay:"0ms"};return(0,e.jsx)("button",{type:"button",className:`fab-btn mini ${s?"open":"closed"}`,style:x,"aria-label":t.label,title:t.label,tabIndex:s?0:-1,onClick:()=>b(t.key),children:(0,e.jsx)(u,{name:t.key})},t.key)}),(0,e.jsx)("button",{type:"button","data-testid":"go",className:`fab-btn main ${a?"open":""}`,"aria-label":a?"\u6536\u5408\u9078\u55AE":"\u5C55\u958B\u9078\u55AE","aria-expanded":a,onClick:()=>r(t=>!t),children:(0,e.jsx)(u,{name:"plus"})})]}),(0,e.jsx)("input",{ref:d,type:"file",accept:"image/*",className:"hidden-input",onChange:y}),(0,e.jsx)("p",{className:"status",children:g})]})}(0,h.createRoot)(document.getElementById("root")).render(m.default.createElement(l));
