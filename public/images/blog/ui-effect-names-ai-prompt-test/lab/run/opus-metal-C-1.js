import{b as z}from"./c-57MNAJFG.js";import{a as L,b as S}from"./c-K5K75P3W.js";import{b as d}from"./c-427Z5ASM.js";var k=d(L(),1),q=d(z(),1);var m=d(L(),1),t=d(S(),1),B=["\u4E0D\u9650\u6578\u91CF\u7684\u5C08\u6848","\u5B8C\u6574\u7248\u672C\u7D00\u9304\uFF0C\u96A8\u6642\u9084\u539F","\u5BA2\u670D\u512A\u5148\u56DE\u8986"],C=`
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,_=`
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uHover;

float pill(vec2 p, vec2 b) {
  vec2 q = abs(p) - b + 0.5;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.5;
}

// \u4E00\u9053\u5BEC\u4EAE\u9762\u3001\u4E00\u9053\u7A84\u53CD\u5149\uFF0C\u4E2D\u9593\u662F\u8F03\u6DF1\u7684\u9280\u7070
float metal(float s) {
  float a = 0.5 + 0.5 * sin(6.28318 * s);
  float b = 0.5 + 0.5 * sin(6.28318 * (s * 2.0 + 0.18));
  float broad = smoothstep(0.12, 0.88, a);
  float glint = smoothstep(0.72, 0.98, b);
  return 0.60 + 0.25 * broad + 0.12 * glint;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float inside = -pill(p, vec2(0.5 * uRes.x / uRes.y, 0.5));
  float edge = pow(1.0 - clamp(inside / 0.5, 0.0, 1.0), 2.5);

  // \u626D\u66F2\u5EA7\u6A19\uFF0C\u8B93\u53CD\u5149\u50CF\u6DB2\u9AD4\u4E00\u6A23\u5F4E\u66F2
  vec2 q = p;
  q.x += p.y * 0.6;
  q += 0.20 * sin(q.yx * vec2(3.4, 2.1) + vec2(uTime * 0.50, -uTime * 0.38));
  q += 0.09 * sin(q.yx * vec2(6.2, 4.3) + vec2(-uTime * 0.42, uTime * 0.56));

  // \u908A\u7DE3\u6298\u5C04\u8F03\u5F37\uFF0C\u505A\u51FA\u539A\u5EA6
  float s = q.x * 0.42 + edge * 0.55 * sign(p.y) * smoothstep(0.0, 0.2, abs(p.y));
  s -= uTime * 0.07;

  float split = 0.012 + 0.03 * edge;
  vec3 col = vec3(metal(s - split), metal(s), metal(s + split));
  col *= vec3(0.985, 0.995, 1.01);

  // \u4E0A\u7DE3\u53D7\u5149\u3001\u4E0B\u7DE3\u6536\u6697
  col += edge * p.y * 0.55;
  float rim = 1.0 - smoothstep(0.0, 0.055, inside);
  col += rim * (p.y > 0.0 ? 0.16 : -0.10);

  // hover\uFF1A\u6574\u9AD4\u63D0\u4EAE\uFF0C\u4EAE\u90E8\u591A\u4E00\u9EDE
  col += uHover * (0.055 + 0.09 * smoothstep(0.65, 0.95, col.g));

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;function H(a){let n=a.createProgram();for(let[f,u]of[[a.VERTEX_SHADER,C],[a.FRAGMENT_SHADER,_]]){let i=a.createShader(f);a.shaderSource(i,u),a.compileShader(i),a.attachShader(n,i),a.deleteShader(i)}return a.linkProgram(n),a.getProgramParameter(n,a.LINK_STATUS)?n:null}function U({children:a,...n}){let f=(0,m.useRef)(null),u=(0,m.useRef)(null);return(0,m.useEffect)(()=>{let i=f.current,o=u.current,e=o.getContext("webgl",{alpha:!1,antialias:!1}),r=e&&H(e);if(!r){o.style.display="none";return}let v=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,v),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.useProgram(r);let y=e.getAttribLocation(r,"a");e.enableVertexAttribArray(y),e.vertexAttribPointer(y,2,e.FLOAT,!1,0,0);let F=e.getUniformLocation(r,"uRes"),M=e.getUniformLocation(r,"uTime"),P=e.getUniformLocation(r,"uHover"),h=window.matchMedia("(prefers-reduced-motion: reduce)"),g=0,x=0,w=4,l=0,c=0,N=s=>{g=0;let E=x?Math.min((s-x)/1e3,.05):.016;x=s,h.matches||(w+=E),l+=(c-l)*(1-Math.exp(-E*7)),Math.abs(c-l)<.002&&(l=c),e.viewport(0,0,o.width,o.height),e.uniform2f(F,o.width,o.height),e.uniform1f(M,w),e.uniform1f(P,l),e.drawArrays(e.TRIANGLES,0,3),!h.matches||l!==c?p():x=0},p=()=>{g||(g=requestAnimationFrame(N))},R=new ResizeObserver(()=>{let s=Math.min(window.devicePixelRatio||1,2);o.width=Math.max(1,Math.round(o.clientWidth*s)),o.height=Math.max(1,Math.round(o.clientHeight*s)),p()});R.observe(o);let A=s=>{s.pointerType!=="touch"&&(c=1,p())},T=()=>{c=0,p()};return i.addEventListener("pointerenter",A),i.addEventListener("pointerleave",T),h.addEventListener("change",p),()=>{cancelAnimationFrame(g),R.disconnect(),i.removeEventListener("pointerenter",A),i.removeEventListener("pointerleave",T),h.removeEventListener("change",p),e.deleteBuffer(v),e.deleteProgram(r)}},[]),(0,t.jsxs)("button",{ref:f,type:"button",className:"metal",...n,children:[(0,t.jsx)("canvas",{ref:u,"aria-hidden":"true"}),(0,t.jsx)("span",{children:a})]})}function b({onUpgrade:a}){return(0,t.jsxs)("main",{className:"page",children:[(0,t.jsx)("style",{children:I}),(0,t.jsxs)("section",{className:"card","aria-labelledby":"plan-name",children:[(0,t.jsx)("h1",{id:"plan-name",children:"Pro \u65B9\u6848"}),(0,t.jsxs)("p",{className:"price",children:[(0,t.jsx)("span",{className:"currency",children:"NT$"}),(0,t.jsx)("span",{className:"amount",children:"300"}),(0,t.jsx)("span",{className:"period",children:"\uFF0F\u6BCF\u6708"})]}),(0,t.jsx)("ul",{children:B.map(n=>(0,t.jsxs)("li",{children:[(0,t.jsx)("svg",{viewBox:"0 0 16 16",width:"16",height:"16","aria-hidden":"true",children:(0,t.jsx)("path",{d:"M3 8.5l3.2 3.2L13 4.8",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round"})}),n]},n))}),(0,t.jsx)(U,{"data-testid":"go",onClick:()=>a?.(),children:"\u5347\u7D1A Pro"})]})]})}var I=`
body { margin: 0; }

.page, .page * { box-sizing: border-box; }

.page {
  min-height: 100vh;
  min-height: 100svh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #d5d9da;
  color: #eef1f2;
  font-family: system-ui, -apple-system, "Segoe UI", "PingFang TC",
    "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  -webkit-font-smoothing: antialiased;
}

.card {
  width: 100%;
  max-width: 368px;
  padding: 32px;
  border-radius: 28px;
  background: #171b1d;
  box-shadow: 0 1px 2px rgba(23, 27, 29, 0.3),
    0 28px 56px -20px rgba(23, 27, 29, 0.5);
}

.card h1 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
}

.price {
  display: flex;
  align-items: baseline;
  margin: 20px 0 0;
  white-space: nowrap;
}
.currency { margin-right: 6px; font-size: 20px; font-weight: 500; }
.amount {
  font-size: 68px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.04em;
  font-variant-numeric: lining-nums;
}
.period { margin-left: 6px; font-size: 15px; color: #a3adb1; }

.card ul {
  display: grid;
  gap: 14px;
  margin: 28px 0 32px;
  padding: 24px 0 0;
  border-top: 1px solid #2d3437;
  list-style: none;
}
.card li {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  font-size: 15px;
  line-height: 1.6;
  color: #d3d9db;
}
.card li svg { flex: none; margin-top: 4px; color: #a3adb1; }

.metal {
  position: relative;
  isolation: isolate;
  display: block;
  width: 100%;
  height: 58px;
  padding: 0 24px;
  overflow: hidden;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(105deg, #a4a9ac, #eceeef 28%, #b0b5b8 48%, #f3f4f5 70%, #a9aeb1);
  color: #121517;
  font: inherit;
  font-size: 17px;
  font-weight: 650;
  letter-spacing: 0.02em;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  box-shadow: 0 10px 22px -10px rgba(0, 0, 0, 0.8);
  transition: transform 180ms ease-out, box-shadow 350ms ease-out;
}
.metal canvas {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.metal span { text-shadow: 0 1px 0 rgba(255, 255, 255, 0.45); }

@media (hover: hover) {
  .metal:hover {
    box-shadow: 0 10px 22px -10px rgba(0, 0, 0, 0.8),
      0 0 26px -4px rgba(222, 232, 236, 0.32);
  }
}
.metal:active { transform: scale(0.98); }
.metal:focus-visible { outline: 2px solid #eef1f2; outline-offset: 4px; }

@media (prefers-reduced-motion: reduce) {
  .metal { transition: none; }
  .metal:active { transform: none; }
}
`;(0,q.createRoot)(document.getElementById("root")).render(k.default.createElement(b));
