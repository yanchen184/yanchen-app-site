import{b as G}from"./c-57MNAJFG.js";import{a as z,b as P}from"./c-K5K75P3W.js";import{b as c}from"./c-427Z5ASM.js";var C=c(z(),1),O=c(G(),1);var n=c(z(),1),e=c(P(),1),f=420,m=60,$=f+m,L=1e3,s=t=>`NT$${t.toLocaleString("zh-TW")}`;function W(){let t=Date.now().toString(36).toUpperCase().slice(-6),o=Math.floor(Math.random()*900+100);return`ORD-${t}${o}`}var q=t=>1-Math.pow(1-t,3);function h(){let[t,o]=(0,n.useState)("idle"),[S,T]=(0,n.useState)(""),u=(0,n.useRef)(null),g=(0,n.useRef)(null),x=(0,n.useRef)(null),b=(0,n.useRef)(null);(0,n.useLayoutEffect)(()=>{if(t!=="animating")return;let a=u.current,v=g.current,i=x.current,w=b.current;if(!a||!v||!i||!w){o("done");return}let p=a.clientWidth,y=a.clientHeight,F=a.getBoundingClientRect().top,N=v.getBoundingClientRect().top-F,I=-40,k=performance.now(),M=0,R=E=>{let r=Math.min(1,(E-k)/L),D=N+(I-N)*q(r),H=16*(1-r*.6),l=[];for(let d=0;d<=p;d+=6){let B=D+H*Math.sin(d/p*Math.PI*4+r*Math.PI*6);l.push(`${d}px ${B.toFixed(1)}px`)}l.push(`${p}px ${y}px`,`0px ${y}px`),i.style.clipPath=`polygon(${l.join(",")})`,w.setAttribute("scale",String(48*Math.sin(Math.PI*r))),r<1?M=requestAnimationFrame(R):(i.style.clipPath="none",i.style.filter="none",o("done"))};return i.style.filter="url(#warp)",R(k),()=>cancelAnimationFrame(M)},[t]);let A=()=>{if(t!=="idle")return;T(W());let a=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;o(a?"done":"animating")};return(0,e.jsxs)("main",{className:"page",children:[(0,e.jsx)("svg",{className:"defs","aria-hidden":"true",children:(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"warp",x:"-5%",y:"-5%",width:"110%",height:"110%",children:[(0,e.jsx)("feTurbulence",{type:"fractalNoise",baseFrequency:"0.012 0.05",numOctaves:"2",seed:"7",result:"noise"}),(0,e.jsx)("feDisplacementMap",{ref:b,in:"SourceGraphic",in2:"noise",scale:"0",xChannelSelector:"R",yChannelSelector:"G"})]})})}),(0,e.jsxs)("section",{className:"card",ref:u,children:[t!=="done"&&(0,e.jsxs)("div",{className:"summary",children:[(0,e.jsx)("h1",{className:"title",children:"\u4ED8\u6B3E\u78BA\u8A8D"}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u5496\u5561\u8C46"}),(0,e.jsx)("span",{children:s(f)})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u904B\u8CBB"}),(0,e.jsx)("span",{children:s(m)})]}),(0,e.jsx)("div",{className:"divider"}),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5408\u8A08"}),(0,e.jsx)("span",{children:s($)})]}),(0,e.jsx)("button",{ref:g,"data-testid":"go",className:"pay",onClick:A,disabled:t!=="idle",children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}),t!=="idle"&&(0,e.jsxs)("div",{className:"receipt",ref:x,children:[(0,e.jsx)("div",{className:"check",children:"\u2713"}),(0,e.jsx)("h2",{className:"done-title",children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,e.jsxs)("p",{className:"order",children:["\u8A02\u55AE\u7DE8\u865F ",(0,e.jsx)("strong",{children:S})]}),(0,e.jsx)("div",{className:"divider"}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u5496\u5561\u8C46"}),(0,e.jsx)("span",{children:s(f)})]}),(0,e.jsxs)("div",{className:"row",children:[(0,e.jsx)("span",{children:"\u904B\u8CBB"}),(0,e.jsx)("span",{children:s(m)})]}),(0,e.jsxs)("div",{className:"row total",children:[(0,e.jsx)("span",{children:"\u5DF2\u4ED8\u91D1\u984D"}),(0,e.jsx)("span",{children:s($)})]}),(0,e.jsx)("p",{className:"thanks",children:"\u611F\u8B1D\u60A8\u7684\u8CFC\u8CB7"})]})]}),(0,e.jsx)("style",{children:`
        * { box-sizing: border-box; }
        .page {
          width: 100%;
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 24px;
          margin: 0;
          background: #f4efe9;
          color: #3b2a20;
          font-family: system-ui, "Microsoft JhengHei", "PingFang TC", sans-serif;
        }
        .defs { position: absolute; width: 0; height: 0; overflow: hidden; }
        .card {
          position: relative;
          width: 100%;
          max-width: 380px;
          min-height: 440px;
          background: #fff;
          border-radius: 20px;
          box-shadow: 0 12px 32px rgba(59, 42, 32, 0.12);
          overflow: hidden;
        }
        .summary {
          padding: 32px 28px;
        }
        .title {
          margin: 0 0 20px;
          font-size: 22px;
        }
        .row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          font-size: 16px;
        }
        .row.total {
          font-size: 18px;
          font-weight: 700;
        }
        .divider {
          height: 1px;
          background: #e6ddd3;
          margin: 12px 0;
        }
        .pay {
          width: 100%;
          margin-top: 24px;
          padding: 14px;
          border: none;
          border-radius: 12px;
          background: #6f4e37;
          color: #fff;
          font-size: 17px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s, transform 0.1s;
        }
        .pay:hover:not(:disabled) { background: #5a3e2b; }
        .pay:active:not(:disabled) { transform: scale(0.98); }
        .pay:disabled { opacity: 0.6; cursor: default; }
        .receipt {
          position: absolute;
          inset: 0;
          background: #fff;
          padding: 32px 28px;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          text-align: center;
          will-change: clip-path;
        }
        .check {
          width: 64px;
          height: 64px;
          margin: 8px auto 16px;
          border-radius: 50%;
          background: #2e7d4f;
          color: #fff;
          font-size: 34px;
          line-height: 64px;
        }
        .done-title {
          margin: 0 0 8px;
          font-size: 24px;
        }
        .order {
          margin: 0;
          font-size: 14px;
          color: #7a675a;
        }
        .order strong {
          color: #3b2a20;
          letter-spacing: 0.5px;
        }
        .receipt .row { text-align: left; }
        .thanks {
          margin: auto 0 0;
          font-size: 14px;
          color: #7a675a;
        }
      `})]})}(0,O.createRoot)(document.getElementById("root")).render(C.default.createElement(h));
