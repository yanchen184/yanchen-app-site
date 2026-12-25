import{b as N}from"./c-57MNAJFG.js";import{a as q,b as B}from"./c-K5K75P3W.js";import{b as f}from"./c-427Z5ASM.js";var C=f(q(),1),H=f(N(),1);var m=f(q(),1),o=f(B(),1),D=["\u5C08\u6848\u6578\u91CF\u7121\u4E0A\u9650","\u9032\u968E\u6578\u64DA\u5206\u6790","\u512A\u5148\u5BA2\u670D\u652F\u63F4"],_=`
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`,U=`
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform vec2 uPtr;
uniform float uHover;
uniform vec3 uRip;

// \u9023\u7E8C\u626D\u66F2\u5EA7\u6A19\uFF0C\u505A\u51FA\u6DB2\u9AD4\u6D41\u52D5\u7684\u611F\u89BA
vec2 flow(vec2 q, float t) {
  for (int i = 1; i <= 3; i++) {
    float k = float(i);
    q += (0.55 / k) * sin(k * q.yx * 1.4 + t * vec2(0.7, 0.9) + k * 1.7);
  }
  return q;
}

// \u927B\u91D1\u5C6C\u53CD\u5C04\uFF1A\u4E00\u5074\u92B3\u5229\u3001\u4E00\u5074\u67D4\u548C
float band(float x) {
  x = fract(x);
  return smoothstep(0.0, 0.07, x) * (1.0 - smoothstep(0.42, 1.0, x));
}

void main() {
  vec2 p = gl_FragCoord.xy / uDpr;
  vec2 c = p - uRes * 0.5;
  float R = uRes.y * 0.5;

  // \u81A0\u56CA\u5F62\u72C0\uFF1Ar \u5728\u4E2D\u8EF8\u70BA 0\uFF0C\u5728\u908A\u7DE3\u70BA 1
  float ax = max(abs(c.x) - (uRes.x * 0.5 - R), 0.0) * sign(c.x);
  vec2 a = vec2(ax, c.y);
  float len = length(a);
  float r = len / R;
  vec2 n = a / max(len, 0.001);
  float rim = smoothstep(0.6, 0.95, r);

  vec2 q = c / R;

  // \u6E38\u6A19\u9644\u8FD1\u7684\u91D1\u5C6C\u9686\u8D77
  vec2 m = (p - uPtr) / R;
  q -= m * exp(-dot(m, m) * 1.1) * uHover * 0.55;

  // \u6309\u4E0B\u6642\u7684\u6CE2\u7D0B
  vec2 k = (p - uRip.xy) / R;
  float dist = length(k);
  float w = dist - uRip.z * 5.0;
  float wave = sin(w * 5.0) * exp(-w * w * 1.5) * exp(-uRip.z * 2.2);
  q += k / max(dist, 0.001) * wave * 0.35;

  vec2 f = flow(q * vec2(0.55, 0.9), uTime);
  float bend = r * r * r * (n.y * 0.9 + n.x * 0.45);
  float ph = f.x * 0.55 + f.y * 0.35 + bend + uTime * 0.06;

  // \u8F15\u5FAE\u8272\u6563\uFF0C\u8D8A\u9760\u8FD1\u908A\u7DE3\u8D8A\u660E\u986F
  float d = 0.012 + 0.035 * rim;
  vec3 v = vec3(band(ph + d), band(ph), band(ph - d));

  // \u4E2D\u592E\u7DAD\u6301\u660E\u4EAE\uFF0C\u78BA\u4FDD\u6587\u5B57\u6E05\u695A\uFF1B\u908A\u7DE3\u4FDD\u7559\u5B8C\u6574\u660E\u6697
  v = mix(0.58 + 0.42 * v, v, rim);
  vec3 col = mix(vec3(0.03, 0.09, 0.10), vec3(0.97, 0.99, 0.985), v);

  float lit = max(dot(n, vec2(-0.35, 0.937)), 0.0);
  float ridge = smoothstep(0.74, 0.86, r) * (1.0 - smoothstep(0.86, 0.96, r));
  col += lit * lit * lit * ridge * 0.55;
  col *= 1.0 - 0.45 * smoothstep(0.93, 1.0, r);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;function I(n){let a=n.createProgram();for(let[g,l]of[[n.VERTEX_SHADER,_],[n.FRAGMENT_SHADER,U]]){let r=n.createShader(g);n.shaderSource(r,l),n.compileShader(r),n.attachShader(a,r),n.deleteShader(r)}return n.linkProgram(a),n.getProgramParameter(a,n.LINK_STATUS)?a:(n.deleteProgram(a),null)}function W({children:n,onClick:a,...g}){let l=(0,m.useRef)(null),r=(0,m.useRef)({x:0,y:0,over:!1,rx:0,ry:0,age:10});(0,m.useEffect)(()=>{let t=l.current,e=t.getContext("webgl",{alpha:!1,antialias:!1});if(!e)return;let s=I(e);if(!s)return;let E=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,E),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let T=e.getAttribLocation(s,"aPos");e.enableVertexAttribArray(T),e.vertexAttribPointer(T,2,e.FLOAT,!1,0,0),e.useProgram(s);let c={};for(let i of["uRes","uDpr","uTime","uPtr","uHover","uRip"])c[i]=e.getUniformLocation(s,i);let v=window.matchMedia("(prefers-reduced-motion: reduce)"),p=0,u=0,F=4,d=0,b=1,h=1,w=()=>{let i=r.current;e.uniform2f(c.uRes,b,h),e.uniform1f(c.uDpr,t.height/h),e.uniform1f(c.uTime,F),e.uniform2f(c.uPtr,i.x,i.y),e.uniform1f(c.uHover,d),e.uniform3f(c.uRip,i.rx,i.ry,i.age),e.drawArrays(e.TRIANGLES,0,3),t.style.opacity="1"},L=i=>{let y=u?Math.min((i-u)/1e3,.05):0;u=i;let A=r.current;d+=((A.over?1:0)-d)*(1-Math.exp(-y*7)),F+=y*(.55+d*.6),A.age=Math.min(A.age+y,10),w(),p=requestAnimationFrame(L)},R=()=>{cancelAnimationFrame(p),u=0,v.matches?(d=0,r.current.age=10,w()):p=requestAnimationFrame(L)},M=()=>{let i=Math.min(window.devicePixelRatio||1,2);b=Math.max(t.clientWidth,1),h=Math.max(t.clientHeight,1),t.width=Math.round(b*i),t.height=Math.round(h*i),e.viewport(0,0,t.width,t.height),w()},S=()=>{cancelAnimationFrame(p),t.style.opacity="0"},z=new ResizeObserver(M);return z.observe(t),t.addEventListener("webglcontextlost",S),v.addEventListener("change",R),M(),R(),()=>{cancelAnimationFrame(p),z.disconnect(),t.removeEventListener("webglcontextlost",S),v.removeEventListener("change",R),e.deleteBuffer(E),e.deleteProgram(s)}},[]);let x=t=>{let e=l.current.getBoundingClientRect();r.current.x=t.clientX-e.left,r.current.y=e.bottom-t.clientY},k=(t,e)=>{Object.assign(r.current,{rx:t,ry:e,age:0})};return(0,o.jsxs)("button",{type:"button",className:"metal",onPointerEnter:t=>{x(t),r.current.over=!0},onPointerMove:x,onPointerLeave:()=>{r.current.over=!1},onPointerDown:t=>{x(t),k(r.current.x,r.current.y)},onClick:t=>{if(t.detail===0){let{clientWidth:e,clientHeight:s}=l.current;k(e/2,s/2)}a?.(t)},...g,children:[(0,o.jsx)("canvas",{ref:l,"aria-hidden":"true"}),(0,o.jsx)("span",{children:n})]})}var G=`
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }

.page {
  min-height: 100vh;
  min-height: 100svh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #c5d0cd;
  color: #e9f1ee;
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.plan {
  width: 100%;
  max-width: 376px;
  padding: 32px;
  border-radius: 28px;
  background: #0e2d2f;
  box-shadow: 0 1px 2px rgb(8 32 33 / .3), 0 28px 56px -20px rgb(8 32 33 / .55);
}

.plan h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
}

.price {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px 10px;
  margin: 20px 0 28px;
}
.price span { font-size: 16px; color: #a9c0bb; }
.price strong {
  font-family: "Helvetica Neue", "Segoe UI", system-ui, sans-serif;
  font-size: 60px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -.035em;
}

.plan ul { list-style: none; margin: 0 0 32px; padding: 0; }
.plan li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 0;
  border-top: 1px solid rgb(233 241 238 / .13);
  font-size: 16px;
  line-height: 1.5;
}
.plan li svg { flex: none; color: #a9c0bb; }

.metal {
  position: relative;
  isolation: isolate;
  display: block;
  width: 100%;
  height: 68px;
  padding: 0 24px;
  border: 0;
  border-radius: 999px;
  overflow: hidden;
  background: linear-gradient(170deg, #fff, #a9b6b4 38%, #eef4f2 56%, #96a5a3);
  color: #071819;
  font: inherit;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: .02em;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  box-shadow: 0 0 0 1px rgb(2 14 15 / .7), 0 14px 26px -10px rgb(0 0 0 / .65);
  transition: transform .25s cubic-bezier(.2, .8, .2, 1), box-shadow .25s;
}
.metal canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  pointer-events: none;
}
.metal span { position: relative; z-index: 1; }
.metal:active {
  transform: scale(.975);
  box-shadow: 0 0 0 1px rgb(2 14 15 / .7), 0 6px 14px -8px rgb(0 0 0 / .7);
}
.metal:focus-visible { outline: 3px solid #e9f1ee; outline-offset: 4px; }

@media (max-width: 360px) {
  .page { padding: 16px; }
  .plan { padding: 24px; }
  .price strong { font-size: 52px; }
}
@media (prefers-reduced-motion: reduce) {
  .metal { transition: none; }
  .metal:active { transform: none; }
}
`;function P({onUpgrade:n}){return(0,o.jsxs)("main",{className:"page",children:[(0,o.jsx)("style",{children:G}),(0,o.jsxs)("section",{className:"plan","aria-labelledby":"plan-name",children:[(0,o.jsx)("h1",{id:"plan-name",children:"Pro \u65B9\u6848"}),(0,o.jsxs)("p",{className:"price",children:[(0,o.jsx)("span",{children:"\u6BCF\u6708"}),(0,o.jsx)("strong",{children:"NT$300"})]}),(0,o.jsx)("ul",{children:D.map(a=>(0,o.jsxs)("li",{children:[(0,o.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 18 18",fill:"none","aria-hidden":"true",children:(0,o.jsx)("path",{d:"M3.5 9.5l3.6 3.6 7.4-8",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round"})}),a]},a))}),(0,o.jsx)(W,{"data-testid":"go",onClick:()=>n?.(),children:"\u5347\u7D1A Pro"})]})]})}(0,H.createRoot)(document.getElementById("root")).render(C.default.createElement(P));
