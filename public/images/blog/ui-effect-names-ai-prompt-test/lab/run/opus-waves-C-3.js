import{a as X,b as G}from"./c-57MNAJFG.js";import{a as D,b as F}from"./c-K5K75P3W.js";import{b as w}from"./c-427Z5ASM.js";var U=w(D(),1),M=w(G(),1);var n=w(D(),1),k=w(X(),1),t=w(F(),1),q=1e3,h=48,$=210,C=`
body { margin: 0; }
.pay, .pay-snap {
  --ink: #14241d;
  --muted: #55685f;
  --line: #d5dfd9;
  --paper: #fcfdfc;
  --green: #0f4d39;
  --green-deep: #0b3e2e;
  --mint: #b9e3cd;
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  font-size: 16px;
  line-height: 24px;
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
}
.pay *, .pay-snap, .pay-snap * { box-sizing: border-box; }
.pay {
  box-sizing: border-box;
  min-height: 100vh;
  min-height: 100dvh;
  padding: 32px 20px;
  display: grid;
  grid-template-columns: minmax(0, 380px);
  place-content: center;
  overflow: hidden;
  background: #c8d8cf;
}
.pay-stage { position: relative; }
.pay-canvas {
  position: absolute;
  left: -${h}px;
  top: -${h}px;
  visibility: hidden;
  pointer-events: none;
}
.pay-card {
  display: grid;
  border-radius: 20px;
  background: var(--paper);
  box-shadow: 0 10px 28px rgba(15, 61, 45, 0.18);
}
.pay-card[data-view="receipt"] { background: var(--green); color: #fff; }
.pay-face {
  grid-area: 1 / 1;
  min-width: 0;
  min-height: 440px;
  padding: 28px;
  display: flex;
  flex-direction: column;
}
.pay-card[data-view="order"] .pay-receipt,
.pay-card[data-view="receipt"] .pay-order { visibility: hidden; }

.pay h1, .pay h2, .pay-snap h1, .pay-snap h2,
.pay dl, .pay dd, .pay-snap dl, .pay-snap dd { margin: 0; }
.pay-face h1 { font-size: 22px; line-height: 32px; font-weight: 600; }
.pay-rows { padding-top: 24px; }
.pay-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 0;
  border-top: 1px solid var(--line);
}
.pay-row dd, .pay-total dd, .pay-meta dd { font-variant-numeric: tabular-nums; }
.pay-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  padding-top: 20px;
  border-top: 2px solid var(--ink);
}
.pay-total dt { font-weight: 600; }
.pay-total dd {
  font-size: 40px;
  line-height: 48px;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.pay-go {
  margin-top: auto;
  width: 100%;
  height: 56px;
  border: 0;
  border-radius: 12px;
  background: var(--green);
  color: #fff;
  font: inherit;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
}
.pay-go:hover, .pay-go.is-hover { background: var(--green-deep); }
.pay-go:focus-visible { outline: 3px solid #3f9a78; outline-offset: 3px; }

.pay-check { display: block; width: 56px; height: 56px; color: var(--mint); }
.pay-face h2 {
  padding-top: 24px;
  font-size: 40px;
  line-height: 52px;
  font-weight: 600;
  outline: none;
}
.pay-snap .pay-meta, .pay .pay-meta { margin-top: auto; }
.pay-meta div { padding: 16px 0; border-top: 1px solid rgba(185, 227, 205, 0.3); }
.pay-meta div:last-child { padding-bottom: 0; }
.pay-meta dt { font-size: 14px; line-height: 20px; color: var(--mint); }
.pay-meta dd { font-size: 20px; line-height: 28px; font-weight: 600; overflow-wrap: anywhere; }
`,O=`
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,H=`
precision highp float;
uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform vec2 uSize;     // CSS px
uniform float uDpr;
uniform vec2 uOrigin;   // \u6309\u9215\u4E2D\u5FC3
uniform float uHalf;    // \u6CE2\u6E90\u534A\u5BEC
uniform float uFront;   // \u6CE2\u524D\u8D70\u4E86\u591A\u9060
const float TRAIL = ${$.toFixed(1)};
const float PI = 3.14159265;

vec4 pick(vec2 p, float m) {
  vec2 uv = p / uSize;
  return mix(texture2D(uFrom, uv), texture2D(uTo, uv), m);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x / uDpr, uSize.y - gl_FragCoord.y / uDpr);
  vec2 q = p - uOrigin;
  q.x = sign(q.x) * max(abs(q.x) - uHalf, 0.0);
  float d = length(q);
  vec2 dir = q / max(d, 0.001);

  // s\uFF1A\u9019\u500B\u50CF\u7D20\u843D\u5F8C\u6CE2\u524D\u591A\u5C11\uFF1B\u6CE2\u7FA4\u53EA\u5B58\u5728\u65BC 0..TRAIL
  float s = uFront - d;
  float t = clamp(s / TRAIL, 0.0, 1.0);
  float env = sin(PI * t);
  env *= env;
  float phase = t * PI * 6.0;
  float wave = sin(phase) * env;
  float slope = cos(phase) * env;

  // \u63DB\u9801\u85CF\u5728\u6CE2\u7FA4\u6700\u5F37\u7684\u5730\u65B9
  float m = smoothstep(-14.0, 14.0, s - TRAIL * 0.5);
  vec2 off = dir * wave * 12.0;

  vec4 r = pick(p + off * 0.86, m);
  vec4 g = pick(p + off, m);
  vec4 b = pick(p + off * 1.14, m);
  float alpha = max(g.a, max(r.a, b.a));
  vec3 col = vec3(r.r, g.g, b.b);
  col += slope * 0.09 * g.a;
  gl_FragColor = vec4(clamp(col, 0.0, alpha), alpha);
}
`;function W(r){let e=r.getContext("webgl",{alpha:!0,antialias:!1});if(!e)return null;let i=e.createProgram();for(let[a,c]of[[e.VERTEX_SHADER,O],[e.FRAGMENT_SHADER,H]]){let o=e.createShader(a);e.shaderSource(o,c),e.compileShader(o),e.attachShader(i,o)}if(e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))return null;e.useProgram(i),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let s=e.getAttribLocation(i,"a");e.enableVertexAttribArray(s),e.vertexAttribPointer(s,2,e.FLOAT,!1,0,0);let d=a=>e.getUniformLocation(i,a);return{prepare({from:a,to:c,width:o,height:l,dpr:u,origin:f,half:y}){if(e.isContextLost())throw new Error("WebGL context lost");r.width=a.width,r.height=a.height,r.style.width=`${o}px`,r.style.height=`${l}px`,e.viewport(0,0,r.width,r.height),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),[a,c].forEach((b,p)=>{e.activeTexture(e.TEXTURE0+p),e.bindTexture(e.TEXTURE_2D,e.createTexture()),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,b)}),e.uniform1i(d("uFrom"),0),e.uniform1i(d("uTo"),1),e.uniform2f(d("uSize"),o,l),e.uniform1f(d("uDpr"),u),e.uniform2f(d("uOrigin"),f.x,f.y),e.uniform1f(d("uHalf"),y)},draw(a){e.uniform1f(d("uFront"),a),e.drawArrays(e.TRIANGLES,0,3)}}}function I(r,e,i,s,d){let a=document.createElement("div");a.className="pay-snap",a.lang="zh-Hant",a.style.cssText=`width:${i}px;height:${s}px;padding:${h}px;`;let c=document.createElement("style");c.textContent=C;let o=r.cloneNode(!0);o.dataset.view=e,o.style.opacity="1",o.style.height=`${s-h*2}px`,r.querySelector(".pay-go").matches(":hover")&&o.querySelector(".pay-go").classList.add("is-hover"),a.append(c,o);let l=Math.round(i*d),u=Math.round(s*d),f=`<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${u}" viewBox="0 0 ${i} ${s}"><foreignObject width="${i}" height="${s}">`+new XMLSerializer().serializeToString(a)+"</foreignObject></svg>";return new Promise((y,b)=>{let p=setTimeout(()=>b(new Error("snapshot timeout")),500),x=new Image;x.onerror=()=>{clearTimeout(p),b(new Error("snapshot failed"))},x.onload=()=>{clearTimeout(p);let m=document.createElement("canvas");m.width=l,m.height=u,m.getContext("2d").drawImage(x,0,0,l,u),y(m)},x.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(f)}`})}function Y(){let r=new Date;return`${[r.getFullYear(),String(r.getMonth()+1).padStart(2,"0"),String(r.getDate()).padStart(2,"0")].join("")}-${Math.floor(1e3+Math.random()*9e3)}`}function S(){let[r,e]=(0,n.useState)(!1),[i]=(0,n.useState)(Y),s=(0,n.useRef)(null),d=(0,n.useRef)(null),a=(0,n.useRef)(null),c=(0,n.useRef)(null),o=(0,n.useRef)(null),l=(0,n.useRef)(!1),u=(0,n.useRef)(0),f=(0,n.useRef)(!1);(0,n.useEffect)(()=>(f.current=!0,o.current=W(c.current),()=>{f.current=!1,cancelAnimationFrame(u.current)}),[]);let y=()=>{(0,k.flushSync)(()=>e(!0)),a.current?.focus({preventScroll:!0})};return(0,t.jsxs)("main",{className:"pay",lang:"zh-Hant",children:[(0,t.jsx)("style",{children:C}),(0,t.jsxs)("div",{className:"pay-stage",children:[(0,t.jsxs)("div",{ref:s,className:"pay-card","data-view":r?"receipt":"order",children:[(0,t.jsxs)("section",{className:"pay-face pay-order",children:[(0,t.jsx)("h1",{children:"\u8A02\u55AE\u6458\u8981"}),(0,t.jsxs)("dl",{className:"pay-rows",children:[(0,t.jsxs)("div",{className:"pay-row",children:[(0,t.jsx)("dt",{children:"\u5496\u5561\u8C46"}),(0,t.jsx)("dd",{children:"NT$420"})]}),(0,t.jsxs)("div",{className:"pay-row",children:[(0,t.jsx)("dt",{children:"\u904B\u8CBB"}),(0,t.jsx)("dd",{children:"NT$60"})]}),(0,t.jsxs)("div",{className:"pay-total",children:[(0,t.jsx)("dt",{children:"\u5408\u8A08"}),(0,t.jsx)("dd",{children:"NT$480"})]})]}),(0,t.jsx)("button",{ref:d,type:"button",className:"pay-go","data-testid":"go",onClick:async()=>{if(l.current)return;l.current=!0;let p=s.current,x=c.current,m=o.current;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||!m){y();return}let N;try{let v=p.getBoundingClientRect(),g=d.current.getBoundingClientRect(),T=v.width+h*2,E=v.height+h*2,A=Math.min(window.devicePixelRatio||1,2),L={x:g.left-v.left+g.width/2+h,y:g.top-v.top+g.height/2+h},P=g.width*.2,[z,B]=await Promise.all([I(p,"order",T,E,A),I(p,"receipt",T,E,A)]);if(!f.current)return;m.prepare({from:z,to:B,width:T,height:E,dpr:A,origin:L,half:P}),N=Math.hypot(T/2-P,L.y)+$}catch{f.current&&y();return}let R=null,_=v=>{R===null&&(R=v,m.draw(0),x.style.visibility="visible",p.style.opacity="0",y());let g=Math.min((v-R)/q,1);g<1?(m.draw(N*g*(1.25-.25*g)),u.current=requestAnimationFrame(_)):(p.style.opacity="",x.style.visibility="hidden")};u.current=requestAnimationFrame(_)},children:"\u78BA\u8A8D\u4ED8\u6B3E"})]}),(0,t.jsxs)("section",{className:"pay-face pay-receipt",children:[(0,t.jsxs)("svg",{className:"pay-check",viewBox:"0 0 56 56",fill:"none",stroke:"currentColor",strokeWidth:"3",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,t.jsx)("circle",{cx:"28",cy:"28",r:"26"}),(0,t.jsx)("path",{d:"M17 29l8 8 15-17"})]}),(0,t.jsx)("h2",{ref:a,tabIndex:-1,children:"\u4ED8\u6B3E\u5B8C\u6210"}),(0,t.jsxs)("dl",{className:"pay-meta",children:[(0,t.jsxs)("div",{children:[(0,t.jsx)("dt",{children:"\u4ED8\u6B3E\u91D1\u984D"}),(0,t.jsx)("dd",{children:"NT$480"})]}),(0,t.jsxs)("div",{children:[(0,t.jsx)("dt",{children:"\u8A02\u55AE\u7DE8\u865F"}),(0,t.jsx)("dd",{children:i})]})]})]})]}),(0,t.jsx)("canvas",{ref:c,className:"pay-canvas","aria-hidden":"true"})]})]})}(0,M.createRoot)(document.getElementById("root")).render(U.default.createElement(S));
