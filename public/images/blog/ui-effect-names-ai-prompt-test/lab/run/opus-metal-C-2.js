import{b as D}from"./c-57MNAJFG.js";import{a as q,b as H}from"./c-K5K75P3W.js";import{b as m}from"./c-427Z5ASM.js";var z=m(q(),1),C=m(D(),1);var c=m(q(),1),t=m(H(),1),O=["\u5C08\u6848\u6578\u91CF\u7121\u4E0A\u9650","100 GB \u96F2\u7AEF\u5132\u5B58\u7A7A\u9593","\u5BA2\u670D\u512A\u5148\u56DE\u8986"],V=`
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`,Y=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;
uniform float uHover;

// \u55AE\u4E00\u8272\u7248\u7684\u91D1\u5C6C\u4EAE\u5EA6
float metal(float phase, float bevel, float light) {
  float s = 0.5 + 0.5 * sin(phase);
  float c = mix(0.60, 0.92, smoothstep(0.12, 0.78, s));
  c += 0.12 * pow(s, 10.0);
  c -= bevel * (1.0 - s) * 0.42;
  c += bevel * light * 0.26;
  return c;
}

void main() {
  // \u4EE5\u6309\u9215\u9AD8\u5EA6\u70BA\u55AE\u4F4D\u7684\u5EA7\u6A19
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float halfW = 0.5 * uRes.x / uRes.y;

  // \u81A0\u56CA\u5F62\u7684\u908A\u7DE3\u8DDD\u96E2\u8207\u6CD5\u7DDA
  vec2 e = vec2(sign(p.x) * max(abs(p.x) - (halfW - 0.5), 0.0), p.y);
  float len = length(e);
  vec2 n = e / max(len, 0.0001);
  float depth = 0.5 - len;
  float bevel = 1.0 - smoothstep(0.0, 0.2, depth);

  // \u53CD\u8986\u626D\u66F2\u5EA7\u6A19\uFF0C\u8B93\u53CD\u5149\u50CF\u6DB2\u9AD4\u4E00\u6A23\u6D41\u52D5
  float t = uTime * 0.38;
  vec2 q = p * vec2(0.6, 0.95);
  for (int i = 1; i <= 4; i++) {
    float k = float(i);
    q.x += 0.36 / k * sin(k * 1.7 * q.y + t + k * 1.3);
    q.y += 0.30 / k * cos(k * 1.5 * q.x - t * 0.8 + k);
  }

  // \u9760\u8FD1\u908A\u7DE3\u6642\u6298\u5C04\u52A0\u5F37
  float bend = bevel * bevel * 2.6 * dot(n, vec2(0.4, 1.0));
  float phase = q.x * 4.2 + q.y * 3.4 + bend;
  float light = dot(n, vec2(-0.3, 0.95));

  vec3 col = vec3(
    metal(phase - 0.09, bevel, light),
    metal(phase, bevel, light),
    metal(phase + 0.09, bevel, light)
  );
  col *= vec3(0.985, 0.995, 1.01);
  col = clamp(col, 0.0, 1.0);

  // \u6ED1\u5165\u6642\u63D0\u4EAE\uFF0C\u4FDD\u7559\u660E\u6697\u5C64\u6B21
  col = mix(col, 1.0 - (1.0 - col) * 0.58, uHover);

  gl_FragColor = vec4(col, 1.0);
}
`;function J(a){let n=a.createProgram();for(let[u,h]of[[a.VERTEX_SHADER,V],[a.FRAGMENT_SHADER,Y]]){let f=a.createShader(u);a.shaderSource(f,h),a.compileShader(f),a.attachShader(n,f),a.deleteShader(f)}return a.linkProgram(n),a.getProgramParameter(n,a.LINK_STATUS)?n:(a.deleteProgram(n),null)}function K({children:a,...n}){let u=(0,c.useRef)(null),h=(0,c.useRef)(null),[f,E]=(0,c.useState)(!1);return(0,c.useEffect)(()=>{let r=u.current,o=h.current,e=o.getContext("webgl",{alpha:!1,antialias:!1});if(!e)return;let s=J(e);if(!s)return;let L=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,L),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.useProgram(s);let A=e.getAttribLocation(s,"aPos");e.enableVertexAttribArray(A),e.vertexAttribPointer(A,2,e.FLOAT,!1,0,0);let G=e.getUniformLocation(s,"uRes"),I=e.getUniformLocation(s,"uTime"),U=e.getUniformLocation(s,"uHover"),g=window.matchMedia("(prefers-reduced-motion: reduce)"),p=0,b=0,k=6,d=0,w=!1,R=!1,v=!1,W=l=>{if(p=0,v)return;let B=b?Math.min((l-b)/1e3,.05):.016;b=l,g.matches||(k+=B);let x=w||R?1:0;d+=(x-d)*(1-Math.exp(-B*8)),Math.abs(x-d)<.003&&(d=x),e.viewport(0,0,o.width,o.height),e.uniform2f(G,o.width,o.height),e.uniform1f(I,k),e.uniform1f(U,d),e.drawArrays(e.TRIANGLES,0,3),!g.matches||d!==x?i():b=0};function i(){!p&&!v&&(p=requestAnimationFrame(W))}let P=()=>{let l=Math.min(window.devicePixelRatio||1,2);o.width=Math.max(1,Math.round(o.clientWidth*l)),o.height=Math.max(1,Math.round(o.clientHeight*l)),i()},T=l=>{l.pointerType!=="touch"&&(w=!0,i())},F=()=>{w=!1,i()},N=()=>{R=r.matches(":focus-visible"),i()},S=()=>{R=!1,i()},M=()=>{v=!0,cancelAnimationFrame(p),E(!1)},_=new ResizeObserver(P);return _.observe(o),r.addEventListener("pointerenter",T),r.addEventListener("pointerleave",F),r.addEventListener("focus",N),r.addEventListener("blur",S),o.addEventListener("webglcontextlost",M),g.addEventListener("change",i),P(),E(!0),()=>{v=!0,cancelAnimationFrame(p),_.disconnect(),r.removeEventListener("pointerenter",T),r.removeEventListener("pointerleave",F),r.removeEventListener("focus",N),r.removeEventListener("blur",S),o.removeEventListener("webglcontextlost",M),g.removeEventListener("change",i),e.deleteBuffer(L),e.deleteProgram(s)}},[]),(0,t.jsxs)("button",{ref:u,type:"button",className:"metal","data-gl":f?"on":"off",...n,children:[(0,t.jsx)("canvas",{ref:h,className:"metal-surface","aria-hidden":"true"}),(0,t.jsx)("span",{className:"metal-label",children:a})]})}function y({onUpgrade:a}){return(0,t.jsxs)("main",{className:"page",children:[(0,t.jsx)("style",{children:X}),(0,t.jsxs)("section",{className:"card","aria-labelledby":"plan-name",children:[(0,t.jsx)("h1",{id:"plan-name",className:"plan",children:"Pro \u65B9\u6848"}),(0,t.jsxs)("p",{className:"price",children:[(0,t.jsx)("span",{className:"amount",children:"NT$300"}),(0,t.jsx)("span",{className:"period",children:"/ \u6BCF\u6708"})]}),(0,t.jsx)("ul",{className:"features",children:O.map(n=>(0,t.jsxs)("li",{children:[(0,t.jsx)("svg",{viewBox:"0 0 16 16",width:"16",height:"16","aria-hidden":"true",children:(0,t.jsx)("path",{d:"M3 8.5 6.4 12 13 4.5",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round"})}),n]},n))}),(0,t.jsx)(K,{"data-testid":"go",onClick:()=>a?.(),children:"\u5347\u7D1A Pro"})]})]})}var X=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; background: #c5cec8; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #c5cec8;
  color: #edf2ee;
  font-family: system-ui, -apple-system, "Segoe UI", "PingFang TC",
    "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  -webkit-font-smoothing: antialiased;
}

.card {
  width: 100%;
  max-width: 372px;
  padding: 32px 28px 28px;
  border-radius: 28px;
  background: #10241d;
  box-shadow:
    0 2px 4px rgb(16 36 29 / 0.16),
    0 28px 56px -20px rgb(16 36 29 / 0.5);
}

.plan {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
}

.price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 10px;
  margin: 20px 0 0;
}
.amount {
  font-size: 56px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.035em;
  font-variant-numeric: lining-nums;
}
.period { font-size: 16px; color: #a9bdb2; }

.features {
  list-style: none;
  margin: 28px 0 32px;
  padding: 0;
}
.features li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 0;
  border-top: 1px solid rgb(237 242 238 / 0.12);
  font-size: 16px;
  line-height: 1.5;
}
.features svg { flex: none; color: #a9bdb2; }

.metal {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: block;
  width: 100%;
  height: 58px;
  padding: 0 24px;
  border: 0;
  border-radius: 999px;
  color: #11171a;
  font: inherit;
  font-size: 17px;
  font-weight: 650;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  background: linear-gradient(
    105deg, #b4babd, #f6f8f9 18%, #a9b0b4 34%, #e9edef 50%,
    #b4babd 66%, #fbfcfc 82%, #b4babd
  ) 0 0 / 220% 100%;
  box-shadow:
    0 1px 2px rgb(0 0 0 / 0.5),
    0 12px 24px -10px rgb(0 0 0 / 0.7);
  transition: transform 180ms ease-out, box-shadow 300ms ease-out;
}
.metal-surface {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  opacity: 0;
}
.metal[data-gl="on"] .metal-surface { opacity: 1; }
.metal-label { text-shadow: 0 1px 0 rgb(255 255 255 / 0.55); }

/* WebGL \u7121\u6CD5\u4F7F\u7528\u6642\u7684\u5099\u63F4 */
.metal[data-gl="off"] { animation: drift 12s ease-in-out infinite alternate; }
@keyframes drift { to { background-position: 100% 0; } }

@media (hover: hover) {
  .metal:hover {
    box-shadow:
      0 1px 2px rgb(0 0 0 / 0.5),
      0 12px 24px -10px rgb(0 0 0 / 0.7),
      0 0 26px -4px rgb(226 236 240 / 0.38);
  }
  .metal[data-gl="off"]:hover { filter: brightness(1.1); }
}
.metal:active { transform: scale(0.98); }
.metal:focus-visible { outline: 2px solid #edf2ee; outline-offset: 4px; }

@media (prefers-reduced-motion: reduce) {
  .metal { transition: none; }
  .metal[data-gl="off"] { animation: none; }
  .metal:active { transform: none; }
}
`;(0,C.createRoot)(document.getElementById("root")).render(z.default.createElement(y));
