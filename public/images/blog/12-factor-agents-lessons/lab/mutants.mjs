// 對 src/engine 注入 30 個規則 bug，每個一份副本。用法: node mutants.mjs
import {cpSync,readFileSync,writeFileSync,rmSync,mkdirSync} from 'node:fs'
const G='game.ts',S='scoring.ts'
export const M=[
[G,'DECLARE_MIN_POINTS = 7','DECLARE_MIN_POINTS = 6','宣告門檻 7 分變 6 分'],
[G,'2: 40, 3: 35','2: 40, 3: 40','3 人局目標分 35 變 40'],
[G,"&& p.id !== protectedId",'','LAST CHANCE 宣告者不再受保護，可被偷牌'],
[G,'i !== thiefIndex && p.hand.length > 0','p.hand.length > 0','可以偷自己的牌'],
[G,'order(i) > order(best)','order(i) < order(best)','同分判定相反'],
[G,'nextStarter: (declarerIndex + 1) %','nextStarter: declarerIndex %','下一局由宣告者先手'],
[G,'nextStarter: (s.roundStarter + 1) %','nextStarter: s.roundStarter %','流局後先手不輪替'],
[G,"filter((c) => c.kind === 'mermaid').length >= 4","filter((c) => c.kind === 'mermaid').length >= 3",'3 張美人魚就獲勝'],
[G,'s.players.some((p) => p.score >= s.targetScore)','s.players.some((p) => p.score > s.targetScore)','剛好達標不結束'],
[G,'const next = (s.current + 1) %','const next = (s.current + s.players.length - 1) %','回合順序反向'],
[G,"    s.extraTurn = false\n    addLog(s, `${currentPlayer(s).name} 進行",'    addLog(s, `${currentPlayer(s).name} 進行','帆船額外回合永不清除'],
[G,'s.pendingDraw = s.deck.splice(0, 2)','s.pendingDraw = s.deck.slice(0, 2)','抽 2 張但牌庫沒扣（複製牌）'],
[G,'s.discards[pile].cards.push(other)','s.discards[pile].cards.unshift(other)','棄牌放到堆底'],
[G,'const card = s.discards[pile].cards.pop()','const card = s.discards[pile].cards.shift()','從棄牌堆底拿牌'],
[G,"if (empties.length > 0 && !empties.includes(pile)) return fail('MUST_USE_EMPTY_PILE')",'','不強制先放空棄牌堆'],
[G,'player.hand.push(...s.deck.splice(0, 1))\n            fishDrew','X','魚'],
[G,'player.hand.push(...target.hand.splice(i, 1))','player.hand.push(...target.hand.slice(i, i + 1))','偷牌變複製牌'],
[G,'player.hand.push(...target.hand.splice(i, 1))','target.hand.splice(i, 1)','被偷的牌消失'],
[G,"player.hand.push(...pile.cards.splice(index, 1))",'player.hand.push(...pile.cards.splice(0, 1))','螃蟹挑牌永遠拿到堆底那張'],
[G,"if (s.declaration) return fail('ALREADY_DECLARED')",'','LAST CHANCE 期間可再宣告'],
[G,'if (s.deck.length === 0 && !s.declaration) voidRound(s)','if (s.deck.length <= 1 && !s.declaration) voidRound(s)','牌庫剩 1 張就流局'],
[G,"case 'boat':\n      s.extraTurn = true","case 'boat':\n      s.extraTurn = false",'帆船對沒有額外回合'],
[S,'penguin: [0, 1, 3, 5]','penguin: [0, 1, 3, 6]','3 隻企鵝 5 分變 6 分'],
[S,"['captain', 'sailor', 3]","['captain', 'sailor', 2]",'船長倍率 3 變 2'],
[S,"Math.min(n('shark'), n('swimmer'))","Math.max(n('shark'), n('swimmer'))",'鯊魚泳者不成對也算分'],
[S,"cards.filter((c) => c.kind !== 'mermaid')",'cards','美人魚自己也被算進顏色分'],
[S,'sort((a, b) => b - a)','sort((a, b) => a - b)','美人魚算最少的顏色'],
[S,'declarer.cardPoints >= s.cardPoints','declarer.cardPoints > s.cardPoints','LAST CHANCE 同分判宣告者輸'],
[S,'isDeclarer ? s.cardPoints + s.colorBonus : s.colorBonus','isDeclarer ? s.cardPoints : s.colorBonus','宣告成功沒加顏色分'],
[S,'octopus: [0, 0, 3, 6, 9, 12]','octopus: [0, 0, 3, 6, 9]','5 隻章魚只算 9 分'],
]
M[15]=[G,'player.hand.push(...s.deck.splice(0, 1))\n        fishDrew = true','player.hand.push(...s.deck.splice(0, 2))\n        fishDrew = true','魚對抽 2 張']
if(process.argv[1]?.endsWith('mutants.mjs')){
rmSync('mut',{recursive:true,force:true});mkdirSync('mut')
cpSync('src/engine','mut/M00',{recursive:true});cpSync('invariants.test.ts','mut/M00/invariants.test.ts')
M.forEach(([f,a,b,d],i)=>{const id='M'+String(i+1).padStart(2,'0');cpSync('mut/M00','mut/'+id,{recursive:true})
 const p=`mut/${id}/${f}`;const t=readFileSync(p,'utf8').replace(/\r\n/g,'\n');if(!t.includes(a))throw Error(id+' 找不到 '+a);writeFileSync(p,t.replace(a,()=>b))})
console.log(M.length,'mutants')}
