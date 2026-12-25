import{b as x}from"./c-57MNAJFG.js";import{a as g,b as h}from"./c-K5K75P3W.js";import{b as d}from"./c-427Z5ASM.js";var b=d(g(),1),u=d(x(),1);var i=d(g(),1),t=d(h(),1),y=4e3,p=20,l=16,f=["#7c3aed","#db2777","#f59e0b","#10b981","#3b82f6","#f472b6","#22d3ee"];function v(e,n){e.globalAlpha=1,e.fillStyle="#0b0b14",e.fillRect(0,0,p*l,p*l);for(let o=0;o<p;o++)for(let a=0;a<p;a++){let s=Math.sin(a*.45+n*1.7)+Math.cos(o*.38-n*1.3)+Math.sin((a+o)*.25+n*.9),r=Math.min(f.length-1,Math.max(0,Math.floor((s+3)/6*f.length))),c=Math.abs(Math.sin(a*127.1+o*311.7+Math.floor(n*8)*74.7)*43758.5453)%1;e.globalAlpha=.35+c*.65,e.fillStyle=f[r],e.fillRect(a*l+1,o*l+1,l-2,l-2)}e.globalAlpha=1}function M({active:e}){let n=(0,i.useRef)(null);return(0,i.useEffect)(()=>{if(!e)return;let o=n.current.getContext("2d"),a=performance.now(),s,r=c=>{v(o,(c-a)/1e3),s=requestAnimationFrame(r)};return s=requestAnimationFrame(r),()=>cancelAnimationFrame(s)},[e]),(0,t.jsx)("canvas",{ref:n,width:320,height:320,className:`fx ${e?"fx-on":""}`})}var w=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    background: #14141f;
    font-family: system-ui, "Microsoft JhengHei", sans-serif;
    color: #e5e7eb;
  }
  .card {
    width: 320px;
    padding: 20px;
    border-radius: 20px;
    background: #1c1c2b;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .frame {
    position: relative;
    width: 320px;
    height: 320px;
    border-radius: 14px;
    overflow: hidden;
    background: #0b0b14;
  }
  .fx {
    position: absolute;
    inset: 0;
    width: 320px;
    height: 320px;
    opacity: 0;
    transition: opacity 0.6s ease;
  }
  .fx-on { opacity: 1; }
  .photo {
    position: absolute;
    inset: 0;
    width: 320px;
    height: 320px;
    object-fit: cover;
    animation: fadeIn 0.6s ease both;
  }
  @keyframes fadeIn {
    from { opacity: 0; transform: scale(1.03); }
    to { opacity: 1; transform: scale(1); }
  }
  .placeholder,
  .msg {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    color: #9ca3af;
    font-size: 15px;
    text-align: center;
    padding: 16px;
  }
  .msg { color: #fca5a5; }
  .btn {
    height: 44px;
    border: none;
    border-radius: 12px;
    background: linear-gradient(135deg, #7c3aed, #db2777);
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.15s ease, opacity 0.2s ease;
  }
  .btn:hover:not(:disabled) { transform: translateY(-1px); }
  .btn:disabled { opacity: 0.6; cursor: not-allowed; }
`;function m(){let[e,n]=(0,i.useState)("idle"),[o,a]=(0,i.useState)(!1);(0,i.useEffect)(()=>{if(e!=="generating")return;let c=setTimeout(()=>n("done"),y);return()=>clearTimeout(c)},[e]);let s=()=>{a(!1),n("generating")},r=e==="generating";return(0,t.jsxs)("div",{className:"page",children:[(0,t.jsx)("style",{children:w}),(0,t.jsxs)("div",{className:"card",children:[(0,t.jsxs)("div",{className:"frame",children:[(0,t.jsx)(M,{active:r}),e==="idle"&&(0,t.jsx)("div",{className:"placeholder",children:"\u6309\u4E0B\u300C\u7522\u751F\u300D\u958B\u59CB\u751F\u6210\u5716\u7247"}),e==="done"&&!o&&(0,t.jsx)("img",{className:"photo",src:"./photo.jpg",alt:"AI \u751F\u6210\u5716\u7247",onError:()=>a(!0)}),e==="done"&&o&&(0,t.jsx)("div",{className:"msg",children:"\u627E\u4E0D\u5230 ./photo.jpg"})]}),(0,t.jsx)("button",{type:"button","data-testid":"go",className:"btn",onClick:s,disabled:r,children:r?"\u7522\u751F\u4E2D\u2026":e==="done"?"\u91CD\u65B0\u7522\u751F":"\u7522\u751F"})]})]})}(0,u.createRoot)(document.getElementById("root")).render(b.default.createElement(m));
