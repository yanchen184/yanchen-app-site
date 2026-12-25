import{b as D}from"./c-57MNAJFG.js";import{a as q,b as z}from"./c-K5K75P3W.js";import{b as m}from"./c-427Z5ASM.js";var B=m(q(),1),H=m(D(),1);var p=m(q(),1),t=m(z(),1),G=["\u5C08\u6848\u6578\u91CF\u7121\u4E0A\u9650","100 GB \u96F2\u7AEF\u7A7A\u9593","\u5BA2\u670D\u512A\u5148\u56DE\u8986"],I=`
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,V=`
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uHover;

float metal(float phase, float edge) {
  float band = 0.5 + 0.5 * sin(phase);
  // \u4E2D\u592E\u7DAD\u6301\u660E\u4EAE\uFF0C\u78BA\u4FDD\u6587\u5B57\u6E05\u695A\uFF1B\u6DF1\u8272\u53CD\u5C04\u96C6\u4E2D\u5728\u908A\u7DE3
  float face = mix(0.64, 0.92, smoothstep(0.12, 0.88, band));
  float rim = mix(0.16, 1.0, smoothstep(0.3, 0.7, band));
  float v = mix(face, rim, edge);
  return v + pow(band, 12.0) * (0.12 + 0.12 * uHover);
}

void main() {
  vec2 p = gl_FragCoord.xy - uRes * 0.5;
  float R = min(uRes.x, uRes.y) * 0.5;
  vec2 b = abs(p) - (uRes * 0.5 - R);
  float sd = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0) - R;
  float depth = clamp(-sd / R, 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.0, 0.34, depth);

  vec2 uv = p / uRes.y;
  vec2 q = uv * vec2(0.9, 1.25);
  for (int i = 1; i <= 4; i++) {
    float f = float(i);
    q.x += 0.38 / f * sin(f * 1.7 * q.y + uTime * 0.42 + f * 1.3);
    q.y += 0.30 / f * cos(f * 1.5 * q.x - uTime * 0.31 + f * 0.7);
  }

  float phase = q.x * 2.8 + q.y * 3.4 + edge * edge * 3.2 - uTime * 0.38;
  float split = 0.05 + edge * 0.12;
  vec3 col = vec3(
    metal(phase - split, edge),
    metal(phase, edge),
    metal(phase + split, edge)
  );

  col += uv.y * 0.1;
  col *= vec3(0.975, 0.99, 1.0);
  col = mix(col, vec3(1.0), uHover * 0.24);
  col += uHover * 0.03;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;function W(a){let i=a.createProgram();for(let[f,u]of[[a.VERTEX_SHADER,I],[a.FRAGMENT_SHADER,V]]){let o=a.createShader(f);a.shaderSource(o,u),a.compileShader(o),a.attachShader(i,o),a.deleteShader(o)}return a.linkProgram(i),a.getProgramParameter(i,a.LINK_STATUS)?i:null}function O({children:a,...i}){let f=(0,p.useRef)(null),u=(0,p.useRef)(null);return(0,p.useEffect)(()=>{let o=f.current,n=u.current,e=n.getContext("webgl",{alpha:!1,antialias:!1}),r=e&&W(e);if(!r)return;let y=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,y),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.useProgram(r);let R=e.getAttribLocation(r,"a");e.enableVertexAttribArray(R),e.vertexAttribPointer(R,2,e.FLOAT,!1,0,0);let _=e.getUniformLocation(r,"uRes"),C=e.getUniformLocation(r,"uTime"),U=e.getUniformLocation(r,"uHover"),h=window.matchMedia("(prefers-reduced-motion: reduce)"),d=0,g=0,E=4,c=0,v=!1,x=!1,A=l=>{let S=g?Math.min((l-g)/1e3,.05):0;g=l,h.matches||(E+=S);let b=v||x?1:0;c+=(b-c)*(1-Math.exp(-S*7)),Math.abs(b-c)<.002&&(c=b),e.viewport(0,0,n.width,n.height),e.uniform2f(_,n.width,n.height),e.uniform1f(C,E),e.uniform1f(U,c),e.drawArrays(e.TRIANGLES,0,3),!h.matches||c!==b?d=requestAnimationFrame(A):(d=0,g=0)},s=()=>{d||(d=requestAnimationFrame(A))},L=()=>{let l=Math.min(window.devicePixelRatio||1,2);n.width=Math.max(1,Math.round(n.clientWidth*l)),n.height=Math.max(1,Math.round(n.clientHeight*l)),s()},T=new ResizeObserver(L);T.observe(n);let k=l=>{l.pointerType!=="touch"&&(v=!0,s())},F=()=>{v=!1,s()},N=()=>{x=o.matches(":focus-visible"),s()},M=()=>{x=!1,s()},P=()=>{n.style.opacity="0"};return o.addEventListener("pointerenter",k),o.addEventListener("pointerleave",F),o.addEventListener("focus",N),o.addEventListener("blur",M),n.addEventListener("webglcontextlost",P),h.addEventListener("change",s),L(),n.style.opacity="1",()=>{cancelAnimationFrame(d),T.disconnect(),o.removeEventListener("pointerenter",k),o.removeEventListener("pointerleave",F),o.removeEventListener("focus",N),o.removeEventListener("blur",M),n.removeEventListener("webglcontextlost",P),h.removeEventListener("change",s),e.deleteBuffer(y),e.deleteProgram(r)}},[]),(0,t.jsxs)("button",{ref:f,type:"button",className:"metal",...i,children:[(0,t.jsx)("canvas",{ref:u,className:"metal-canvas","aria-hidden":"true"}),(0,t.jsx)("span",{className:"metal-label",children:a})]})}var Y=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #d5dad9;
  color: #eef1f0;
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.card {
  width: 100%;
  max-width: 368px;
  padding: 32px;
  border-radius: 28px;
  background: #171c1d;
  box-shadow: 0 28px 56px -24px rgba(18, 28, 30, 0.55);
}

.plan {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
}

.price {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0 10px;
  margin: 20px 0 0;
}
.amount {
  font-size: 52px;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}
.period { font-size: 16px; color: #a5b0af; }

.features {
  list-style: none;
  margin: 28px 0 32px;
  padding: 0;
  display: grid;
  gap: 14px;
}
.features li {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  line-height: 1.5;
  color: #dce2e1;
}
.features svg { flex: none; color: #a5b0af; }

.metal {
  position: relative;
  isolation: isolate;
  display: grid;
  place-items: center;
  width: 100%;
  height: 60px;
  padding: 0 24px;
  border: 0;
  border-radius: 999px;
  overflow: hidden;
  cursor: pointer;
  color: #101415;
  font: inherit;
  font-size: 18px;
  font-weight: 600;
  background: linear-gradient(105deg, #b4babb, #f3f5f5 24%, #aeb5b6 46%, #e9ecec 68%, #b4babb);
  background-size: 200% 100%;
  box-shadow: 0 10px 22px -8px rgba(0, 0, 0, 0.7);
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  transition: transform 180ms ease-out, box-shadow 300ms ease-out, filter 300ms ease-out;
  animation: metal-flow 9s ease-in-out infinite alternate;
}
.metal-canvas {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  opacity: 0;
  pointer-events: none;
}
.metal-label { text-shadow: 0 1px 0 rgba(255, 255, 255, 0.5); }

@media (hover: hover) {
  .metal:hover {
    filter: brightness(1.04);
    box-shadow: 0 10px 26px -8px rgba(0, 0, 0, 0.7), 0 0 26px -4px rgba(226, 236, 238, 0.34);
  }
}
.metal:active { transform: scale(0.98); }
.metal:focus-visible { outline: 2px solid #eef1f0; outline-offset: 4px; }

@keyframes metal-flow {
  from { background-position: 0% 0; }
  to { background-position: 100% 0; }
}

@media (max-width: 359px) {
  .page { padding: 16px; }
  .card { padding: 24px; }
  .amount { font-size: 44px; }
}
@media (prefers-reduced-motion: reduce) {
  .metal { animation: none; transition: none; }
}
`;function w({onUpgrade:a}){return(0,t.jsxs)("main",{className:"page",children:[(0,t.jsx)("style",{children:Y}),(0,t.jsxs)("section",{className:"card","aria-labelledby":"plan-name",children:[(0,t.jsx)("h1",{id:"plan-name",className:"plan",children:"Pro \u65B9\u6848"}),(0,t.jsxs)("p",{className:"price",children:[(0,t.jsx)("span",{className:"amount",children:"NT$300"}),(0,t.jsx)("span",{className:"period",children:"\uFF0F\u6BCF\u6708"})]}),(0,t.jsx)("ul",{className:"features",children:G.map(i=>(0,t.jsxs)("li",{children:[(0,t.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 18 18",fill:"none","aria-hidden":"true",children:(0,t.jsx)("path",{d:"M3.5 9.5l3.6 3.6 7.4-8",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round"})}),i]},i))}),(0,t.jsx)(O,{"data-testid":"go",onClick:()=>a?.(),children:"\u5347\u7D1A Pro"})]})]})}(0,H.createRoot)(document.getElementById("root")).render(B.default.createElement(w));
