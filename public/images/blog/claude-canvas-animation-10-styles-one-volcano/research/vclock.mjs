// 虛擬時鐘：把 rAF、performance.now、Date 換成每步 1/60 秒的手動時鐘
export const init=()=>{let now=0,q=[],id=0;performance.now=()=>now;const D=Date;const base=D.UTC(2026,0,1);
 window.Date=class extends D{constructor(...a){a.length?super(...a):super(base+now)}static now(){return base+now}};
 window.requestAnimationFrame=f=>{q.push([++id,f]);return id};window.cancelAnimationFrame=i=>{q=q.filter(x=>x[0]!==i)};
 window.__step=(n=1)=>{for(let i=0;i<n;i++){now+=1000/60;const r=q;q=[];for(const[,f]of r)f(now)}};
 window.__snap=()=>[...document.querySelectorAll('canvas')].map(c=>{const v=document.createElement('canvas');v.width=270;v.height=480;const x=v.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0,270,480);return x.getImageData(0,0,270,480).data});
 window.__diff=(a,b)=>a.map((p,i)=>{let n=0,s=0;const r=b[i];for(let k=0;k<p.length;k+=4){const d=Math.max(Math.abs(p[k]-r[k]),Math.abs(p[k+1]-r[k+1]),Math.abs(p[k+2]-r[k+2]));if(d)n++;s+=d}return{px:+(n/1296).toFixed(3),mean:+(s/129600).toFixed(4)}});};
