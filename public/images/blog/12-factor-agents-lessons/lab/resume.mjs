// Factor 6：claude -p 跑到一半砍掉，再 --resume，檢查有沒有重做或漏做。用法: node resume.mjs
import {spawn,execSync} from 'node:child_process';import {mkdirSync,rmSync,existsSync,readFileSync,writeFileSync} from 'node:fs';import {randomUUID} from 'node:crypto'
const env={...process.env};for(const k of Object.keys(env))if(/^(CLAUDECODE|CLAUDE_CODE_(SESSION|ENTRYPOINT|SSE|CHILD)|ORCA_)/.test(k))delete env[k]
const base=['-p','--output-format','json','--setting-sources','project','--strict-mcp-config','--model','claude-opus-5-5','--permission-mode','acceptEdits','--allowedTools','Bash']
const lines=f=>existsSync(f)?readFileSync(f,'utf8').trim().split('\n').filter(Boolean):[]
const go=(cwd,args,prompt,killAt)=>new Promise(r=>{const p=spawn('claude.exe',args,{cwd,env,windowsHide:true});p.stdin.end(prompt);let o='';p.stdout.on('data',d=>o+=d);let killed=false;const T=setInterval(()=>{if(killAt&&!killed&&lines(cwd+'/log.txt').length>=killAt){killed=true;execSync(`taskkill /PID ${p.pid} /T /F`)}},200);p.on('close',()=>{clearInterval(T);let j={};try{j=JSON.parse(o)}catch{};r({killed,j})})})
const res=await Promise.all([3,4,5].map(async(k,i)=>{const cwd=`${process.cwd()}/resume/${i+1}`;rmSync(cwd,{recursive:true,force:true});mkdirSync(cwd,{recursive:true});const id=randomUUID()
 const P='依序做 8 步，每一步都要各自用一次 Bash 呼叫執行：sleep 2 && echo "step N" >> log.txt（N 換成 1 到 8）。不要合併成一次呼叫，不要平行。全部做完回報 DONE。'
 const a=await go(cwd,[...base,'--session-id',id],P,k);const at=lines(cwd+'/log.txt').length;const t=Date.now();const b=await go(cwd,[...base,'--resume',id],'剛才程序被中斷。先看 log.txt 確認做到哪，再把剩下的做完。');const L=lines(cwd+'/log.txt')
 return{trial:i+1,killedAfter:at,killed:a.killed,final:L,dup:L.length-new Set(L).size,complete:new Set(L).size===8,resumeSec:(Date.now()-t)/1000,cost:b.j.total_cost_usd}}))
writeFileSync('resume.json',JSON.stringify(res,null,1));console.log(JSON.stringify(res))
