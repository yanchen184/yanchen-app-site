import{b as H}from"./c-57MNAJFG.js";import{a as N,b as z}from"./c-K5K75P3W.js";import{b as h}from"./c-427Z5ASM.js";var T=h(N(),1),F=h(H(),1);var c=h(N(),1),r=h(z(),1),a=320,m=16,x=a/m,L=4e3,$=1e3,M=()=>40+Math.floor(Math.random()*180),S=()=>({r:M(),g:M(),b:M()}),j=i=>i<.5?2*i*i:1-Math.pow(-2*i+2,2)/2,w=(i,d,g)=>{let p=d.naturalWidth,f=d.naturalHeight,s=Math.min(p,f);i.drawImage(d,(p-s)/2,(f-s)/2,s,s,0,0,g,g)},q=`
  * { box-sizing: border-box; }
  body { margin: 0; }
  .page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    background: #0f0f17;
    color: #eee;
    font-family: system-ui, "Microsoft JhengHei", sans-serif;
  }
  .card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 24px;
    background: #181824;
    border-radius: 16px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
  }
  h1 { margin: 0; font-size: 20px; font-weight: 600; }
  .frame {
    position: relative;
    width: 320px;
    height: 320px;
    border-radius: 12px;
    overflow: hidden;
    background: #1e1e2a;
  }
  canvas { display: block; width: 320px; height: 320px; }
  .msg {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 16px;
    text-align: center;
    color: #ff8a8a;
    background: rgba(0, 0, 0, 0.6);
    font-size: 14px;
  }
  button {
    padding: 10px 36px;
    font-size: 16px;
    border: none;
    border-radius: 999px;
    color: #fff;
    background: linear-gradient(135deg, #7c5cff, #3ec1d3);
    cursor: pointer;
    transition: transform 0.15s, opacity 0.15s;
  }
  button:hover:not(:disabled) { transform: translateY(-1px); }
  button:disabled { opacity: 0.5; cursor: wait; }
`;function E(){let i=(0,c.useRef)(null),d=(0,c.useRef)(null),g=(0,c.useRef)({mode:"idle",cells:Array.from({length:m*m},()=>({c:S(),t:S()})),img:null,failed:!1,genDone:!1,revealStart:0}),[p,f]=(0,c.useState)("idle"),s=p==="generating"||p==="revealing";(0,c.useEffect)(()=>{let e=i.current.getContext("2d"),u=document.createElement("canvas"),k=u.getContext("2d"),n=g.current,v,I=0;e.fillStyle="#1e1e2a",e.fillRect(0,0,a,a),e.fillStyle="#888",e.font='16px system-ui, "Microsoft JhengHei", sans-serif',e.textAlign="center",e.textBaseline="middle",e.fillText("\u6309\u4E0B\u300C\u7522\u751F\u300D\u958B\u59CB",a/2,a/2);let C=()=>{e.imageSmoothingEnabled=!1;for(let l=0;l<n.cells.length;l++){let{c:o}=n.cells[l];e.fillStyle=`rgb(${o.r|0}, ${o.g|0}, ${o.b|0})`,e.fillRect(l%m*x,Math.floor(l/m)*x,x,x)}},D=l=>{if(n.mode==="generating"){if(l-I>500){I=l;for(let o=0;o<12;o++)n.cells[Math.floor(Math.random()*n.cells.length)].t=S()}for(let o of n.cells)o.c.r+=(o.t.r-o.c.r)*.02,o.c.g+=(o.t.g-o.c.g)*.02,o.c.b+=(o.t.b-o.c.b)*.02;C()}else if(n.mode==="revealing"){let o=Math.min(1,(l-n.revealStart)/$),y=j(o);if(o>=1)e.globalAlpha=1,e.imageSmoothingEnabled=!0,w(e,n.img,a),n.mode="done",f("done");else{C();let b=Math.max(1,Math.round(m+(a-m)*y));u.width!==b&&(u.width=b,u.height=b),k.imageSmoothingEnabled=!0,w(k,n.img,b),e.imageSmoothingEnabled=!1,e.globalAlpha=Math.min(1,y*3),e.drawImage(u,0,0,a,a),e.imageSmoothingEnabled=!0,e.globalAlpha=y,w(e,n.img,a),e.globalAlpha=1}}v=requestAnimationFrame(D)};return v=requestAnimationFrame(D),()=>{cancelAnimationFrame(v),clearTimeout(d.current)}},[]);let A=()=>{let t=g.current;t.mode="revealing",t.revealStart=performance.now(),f("revealing")},R=()=>{let t=g.current;t.mode="error",f("error")};return(0,r.jsxs)("div",{className:"page",children:[(0,r.jsx)("style",{children:q}),(0,r.jsxs)("div",{className:"card",children:[(0,r.jsx)("h1",{children:"AI \u7522\u5716"}),(0,r.jsxs)("div",{className:"frame",children:[(0,r.jsx)("canvas",{ref:i,width:a,height:a}),p==="error"&&(0,r.jsx)("div",{className:"msg",children:"\u627E\u4E0D\u5230 ./photo.jpg\uFF0C\u8ACB\u628A\u5716\u7247\u653E\u5230 public./photo.jpg"})]}),(0,r.jsx)("button",{"data-testid":"go",onClick:()=>{if(s)return;let t=g.current;clearTimeout(d.current),t.mode="generating",t.img=null,t.failed=!1,t.genDone=!1,f("generating");let e=new Image;e.onload=()=>{t.img=e,t.genDone&&t.mode==="generating"&&A()},e.onerror=()=>{t.failed=!0,t.genDone&&t.mode==="generating"&&R()},e.src="./photo.jpg",d.current=setTimeout(()=>{t.genDone=!0,t.img?A():t.failed&&R()},L)},disabled:s,children:s?"\u7522\u751F\u4E2D\u2026":"\u7522\u751F"})]})]})}(0,F.createRoot)(document.getElementById("root")).render(T.default.createElement(E));
