import{b as q}from"./c-57MNAJFG.js";import{a as D,b as H}from"./c-K5K75P3W.js";import{b as h}from"./c-427Z5ASM.js";var _=h(D(),1),I=h(q(),1);var m=h(D(),1),a=h(H(),1),U=["\u5C08\u6848\u6578\u91CF\u7121\u4E0A\u9650","\u7248\u672C\u7D00\u9304\u4FDD\u7559 90 \u5929","\u5BA2\u670D\u512A\u5148\u56DE\u8986"],O=`
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`,G=`
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform vec2 uPointer;
uniform float uHover;
uniform vec2 uTap;
uniform float uTapAge;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

// \u927B\u91D1\u5C6C\u7684\u53CD\u5C04\u66F2\u7DDA\uFF1A\u4EAE\u9762\u3001\u92B3\u5229\u6697\u5E36\u3001\u7B2C\u4E8C\u9053\u9AD8\u5149
float chrome(float x) {
  x = fract(x);
  float v = mix(0.60, 1.0, smoothstep(0.0, 0.34, x));
  v = mix(v, 0.08, smoothstep(0.41, 0.50, x));
  v = mix(v, 0.46, smoothstep(0.52, 0.71, x));
  v = mix(v, 0.97, smoothstep(0.71, 0.78, x));
  v = mix(v, 0.60, smoothstep(0.84, 1.0, x));
  return v;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uDpr;
  vec2 b = 0.5 * uRes / uDpr;
  float r = b.y;

  // \u81A0\u56CA\u5F62\u72C0\u7684\u8DDD\u96E2\u5834\uFF0C\u7528\u4F86\u63A8\u7B97\u908A\u7DE3\u7684\u5F27\u9762
  vec2 axis = vec2(clamp(p.x, -(b.x - r), b.x - r), 0.0);
  vec2 toEdge = p - axis;
  float inside = r - length(toEdge);
  vec2 n = toEdge / max(length(toEdge), 0.001);
  float e = clamp(inside / r, 0.0, 1.0);
  float bulge = 1.0 - sqrt(max(0.0, 1.0 - (1.0 - e) * (1.0 - e)));

  vec2 uv = p / r;
  float t = uTime;
  vec2 q = vec2(
    noise(uv * 0.75 + vec2(t * 0.22, -t * 0.13)),
    noise(uv * 0.75 + vec2(7.3 - t * 0.16, 2.8 + t * 0.19))
  );
  float w = noise(uv * 0.65 + q * 1.9 + vec2(-t * 0.1, 4.0));

  float phase = uv.x * 0.17 + uv.y * 0.24 + w * 1.25 - t * 0.11;
  phase += bulge * dot(n, vec2(0.35, 0.9)) * 0.95;

  vec2 dp = (p - uPointer) / r;
  phase += exp(-dot(dp, dp) * 0.7) * 0.5 * uHover;

  float td = length(p - uTap) / r;
  float front = td - uTapAge * 6.0;
  phase += exp(-front * front * 1.4) * exp(-uTapAge * 2.2) * 0.55;

  float ca = 0.010 + 0.045 * bulge;
  vec3 c = vec3(chrome(phase + ca), chrome(phase), chrome(phase - ca));

  // \u6587\u5B57\u5F8C\u65B9\u63D0\u9AD8\u6697\u90E8\uFF0C\u78BA\u4FDD\u4EFB\u4F55\u6642\u523B\u90FD\u770B\u5F97\u6E05\u695A
  float label = (1.0 - smoothstep(46.0, 104.0, abs(p.x)))
              * (1.0 - smoothstep(0.42, 0.92, abs(uv.y)));
  c = mix(c, 0.64 + 0.36 * c, label);

  // \u6697\u90E8\u5E36\u4E00\u9EDE\u5361\u7247\u7684\u7DA0\u8272\u74B0\u5883\u5149
  float lum = dot(c, vec3(0.3, 0.6, 0.1));
  c += vec3(-0.015, 0.045, 0.03) * (1.0 - lum);

  // \u4E0A\u7DE3\u9AD8\u5149\u3001\u4E0B\u7DE3\u9670\u5F71
  float rim = 1.0 - smoothstep(0.0, 2.6, inside);
  c += rim * max(n.y, 0.0) * 0.45;
  c *= 1.0 - rim * max(-n.y, 0.0) * 0.5;

  float a = smoothstep(0.0, 1.0, inside);
  gl_FragColor = vec4(clamp(c, 0.0, 1.0) * a, a);
}
`;function V(r){let c=r.createProgram();for(let[A,u]of[[r.VERTEX_SHADER,O],[r.FRAGMENT_SHADER,G]]){let l=r.createShader(A);r.shaderSource(l,u),r.compileShader(l),r.attachShader(c,l),r.deleteShader(l)}return r.linkProgram(c),r.getProgramParameter(c,r.LINK_STATUS)?c:null}function W({children:r,onClick:c,...A}){let u=(0,m.useRef)(null),l=(0,m.useRef)(null),T=(0,m.useRef)({x:0,y:0,at:-1/0}),P=n=>{let o=u.current.getBoundingClientRect();return{x:n.clientX-o.left-o.width/2,y:o.height/2-(n.clientY-o.top)}};return(0,m.useEffect)(()=>{let n=u.current,o=l.current,e=o.getContext("webgl",{alpha:!0,antialias:!1});if(!e)return;let d=V(e);if(!d)return;let L=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,L),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.useProgram(d);let k=e.getAttribLocation(d,"aPos");e.enableVertexAttribArray(k),e.vertexAttribPointer(k,2,e.FLOAT,!1,0,0);let p={};for(let i of["uRes","uDpr","uTime","uPointer","uHover","uTap","uTapAge"])p[i]=e.getUniformLocation(d,i);let x=window.matchMedia("(prefers-reduced-motion: reduce)"),t={x:0,y:0,tx:0,ty:0,hover:0,target:0},v=1,F=4,g=0,b=0,M=!0,R=i=>{let s=x.matches,f=T.current;e.uniform2f(p.uRes,o.width,o.height),e.uniform1f(p.uDpr,v),e.uniform1f(p.uTime,F),e.uniform2f(p.uPointer,t.x,t.y),e.uniform1f(p.uHover,s?0:t.hover),e.uniform2f(p.uTap,f.x,f.y),e.uniform1f(p.uTapAge,s?10:Math.min(10,Math.max(0,(i-f.at)/1e3))),e.drawArrays(e.TRIANGLES,0,3)},S=i=>{let s=g?Math.min((i-g)/1e3,.05):0;g=i;let f=1-Math.exp(-s*9);t.x+=(t.tx-t.x)*f,t.y+=(t.ty-t.y)*f,t.hover+=(t.target-t.hover)*f,F+=s*(1+t.hover*.7),R(i),b=requestAnimationFrame(S)},y=()=>{cancelAnimationFrame(b),g=0,x.matches?R(performance.now()):M&&(b=requestAnimationFrame(S))},C=()=>{v=Math.min(window.devicePixelRatio||1,2),o.width=Math.max(1,Math.round(o.clientWidth*v)),o.height=Math.max(1,Math.round(o.clientHeight*v)),e.viewport(0,0,o.width,o.height),R(performance.now())},N=i=>{let s=P(i);t.tx=s.x,t.ty=s.y,t.target===0&&t.hover<.05&&(t.x=s.x,t.y=s.y),t.target=1},w=()=>{t.target=0},z=new ResizeObserver(C);z.observe(o);let B=new IntersectionObserver(([i])=>{M=i.isIntersecting,y()});return B.observe(n),n.addEventListener("pointermove",N),n.addEventListener("pointerleave",w),n.addEventListener("pointercancel",w),x.addEventListener("change",y),C(),y(),()=>{cancelAnimationFrame(b),z.disconnect(),B.disconnect(),n.removeEventListener("pointermove",N),n.removeEventListener("pointerleave",w),n.removeEventListener("pointercancel",w),x.removeEventListener("change",y),e.deleteBuffer(L),e.deleteProgram(d)}},[]),(0,a.jsxs)("button",{ref:u,type:"button",className:"metal",onClick:n=>{let o=n.detail===0?{x:0,y:0}:P(n);T.current={...o,at:performance.now()},c?.(n)},...A,children:[(0,a.jsx)("canvas",{ref:l,"aria-hidden":"true"}),(0,a.jsx)("span",{children:r})]})}var Y=`
html, body { margin: 0; }

.page {
  box-sizing: border-box;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
  background: #dfe5e0;
  color: #eef4ef;
  font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.plan {
  box-sizing: border-box;
  width: 100%;
  max-width: 376px;
  padding: 32px 28px 28px;
  border-radius: 28px;
  background: #12382f;
  box-shadow: 0 28px 56px -28px rgba(10, 40, 32, 0.6);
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
  gap: 0 10px;
  margin: 20px 0 28px;
  font-size: 16px;
  color: #b3cbc0;
}

.price strong {
  font-family: "Helvetica Neue", "Segoe UI", system-ui, sans-serif;
  font-size: 56px;
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.035em;
  color: #f4f8f5;
}

.features {
  list-style: none;
  margin: 0 0 32px;
  padding: 0;
}

.features li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 0;
  border-top: 1px solid rgba(214, 236, 225, 0.16);
  font-size: 16px;
  line-height: 1.5;
}

.features svg {
  flex: none;
  color: #a9cdbd;
}

.metal {
  position: relative;
  display: block;
  width: 100%;
  height: 64px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(165deg, #f7faf8 0%, #bcc7c2 34%, #f3f6f4 52%, #a5b2ac 76%, #e3e9e6 100%);
  box-shadow: 0 14px 24px -10px rgba(0, 0, 0, 0.6), 0 2px 5px rgba(0, 0, 0, 0.3);
  color: #0a1f19;
  font: inherit;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform 180ms ease-out, box-shadow 180ms ease-out;
}

.metal canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  pointer-events: none;
}

.metal span {
  position: relative;
  white-space: nowrap;
}

.metal:active {
  transform: scale(0.98);
  box-shadow: 0 6px 12px -6px rgba(0, 0, 0, 0.6), 0 1px 3px rgba(0, 0, 0, 0.3);
}

.metal:focus-visible {
  outline: 2px solid #f4f8f5;
  outline-offset: 4px;
}

@media (prefers-reduced-motion: reduce) {
  .metal { transition: none; }
  .metal:active { transform: none; }
}
`;function E({onUpgrade:r}){return(0,a.jsxs)("main",{className:"page",children:[(0,a.jsx)("style",{children:Y}),(0,a.jsxs)("section",{className:"plan","aria-labelledby":"plan-name",children:[(0,a.jsx)("h1",{id:"plan-name",children:"Pro \u65B9\u6848"}),(0,a.jsxs)("p",{className:"price",children:[(0,a.jsx)("strong",{children:"NT$300"}),(0,a.jsx)("span",{children:"\u6BCF\u6708"})]}),(0,a.jsx)("ul",{className:"features",children:U.map(c=>(0,a.jsxs)("li",{children:[(0,a.jsx)("svg",{width:"18",height:"18",viewBox:"0 0 18 18",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:(0,a.jsx)("path",{d:"M3.5 9.5 7.2 13 14.5 5"})}),c]},c))}),(0,a.jsx)(W,{"data-testid":"go",onClick:r,children:"\u5347\u7D1A Pro"})]})]})}(0,I.createRoot)(document.getElementById("root")).render(_.default.createElement(E));
