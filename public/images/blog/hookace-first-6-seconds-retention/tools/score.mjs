// 讀 stdin 的 [{id,text6,rate}]，輸出 Hook6 分數（實測語速與固定 4.5 字/秒）
import {analyze} from './hook6-engine.mjs';
let buf='';process.stdin.on('data',d=>buf+=d).on('end',()=>{
  const out=JSON.parse(buf).map(c=>({id:c.id,score_fixed:analyze(c.text6,4.5).score,score_rate:analyze(c.text6,Math.max(c.rate,1)).score}));
  process.stdout.write(JSON.stringify(out));
});
