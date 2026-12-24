// 加強版不變量：每走一步都用「另外寫的計分器」與規則條件核對，不呼叫引擎的 cardPoints。
import { expect, it } from 'vitest'
import { applyAction, createGame, getLegalActions } from './game'
import { randomLegalAction, SEATS } from './test-helpers'
import type { Card, GameState } from './types'

const TARGET: Record<number, number> = { 2: 40, 3: 35, 4: 30 }
const cnt = (cs: Card[], k: string) => cs.filter((c) => c.kind === k).length
const colors = (cs: Card[]) => Object.values(Object.groupBy(cs, (c) => c.color)).map((v) => v!.length).sort((a, b) => b - a)
function points(cs: Card[]): number {
  let p = 0
  for (const k of ['crab', 'boat', 'fish']) p += (cnt(cs, k) - (cnt(cs, k) % 2)) / 2
  p += cnt(cs, 'shark') < cnt(cs, 'swimmer') ? cnt(cs, 'shark') : cnt(cs, 'swimmer')
  const shell = cnt(cs, 'shell'), oct = cnt(cs, 'octopus'), pen = cnt(cs, 'penguin'), sail = cnt(cs, 'sailor')
  if (shell) p += (shell - 1) * 2
  if (oct) p += (oct - 1) * 3
  if (pen) p += pen * 2 - 1
  if (sail === 2) p += 5
  p += cnt(cs, 'lighthouse') * cnt(cs, 'boat') + cnt(cs, 'shoal') * cnt(cs, 'fish') + cnt(cs, 'penguinColony') * pen * 2 + cnt(cs, 'captain') * sail * 3
  return p + colors(cs.filter((c) => c.kind !== 'mermaid')).slice(0, cnt(cs, 'mermaid')).reduce((a, b) => a + b, 0)
}
const own = (p: GameState['players'][number]) => [...p.hand, ...p.field]
const bonus = (cs: Card[]) => colors(cs)[0] ?? 0

function check(b: GameState, a: GameState, act: any, who: string, turns: { n: number }) {
  const ids = [...a.deck, ...a.pendingDraw, ...a.discards.flatMap((d) => d.cards), ...a.players.flatMap(own)].map((c) => c.id)
  expect(new Set(ids).size, '牌數守恆').toBe(58); expect(ids.length, '牌數守恆').toBe(58)
  const n = b.players.length, seat = b.players.findIndex((p) => p.id === who)
  if (act.type === 'NEXT_ROUND') {
    const r = b.roundResult!
    const base = r.reason === 'void' ? b.roundStarter : b.players.findIndex((p) => p.id === r.declarerId)
    expect(a.current, '下一局先手').toBe((base + 1) % n); return
  }
  const me0 = b.players[seat]!, me = a.players[seat]!
  const gain = me.hand.length - me0.hand.length
  if (act.type === 'TAKE_DISCARD') expect(me.hand.at(-1)?.id, '拿棄牌堆頂').toBe(b.discards[act.pile as 0 | 1].cards.at(-1)?.id)
  if (act.type === 'KEEP_DRAWN') {
    const other = b.pendingDraw.find((c) => c.id !== act.keepCardId)!
    expect(a.discards[act.discardPile as 0 | 1].cards.at(-1)?.id, '棄牌放堆頂').toBe(other.id)
  }
  if (act.type === 'PICK_CRAB') expect(me.hand.some((c) => c.id === act.cardId), '螃蟹拿到指定牌').toBe(true)
  if (act.type === 'PLAY_DUO') {
    const k = me0.hand.find((c) => c.id === act.cardIds[0])!.kind
    if (k === 'fish') expect(gain, '魚對抽 1').toBe(b.deck.length ? -1 : -2)
    if (k === 'boat') expect(a.extraTurn, '帆船給額外回合').toBe(true)
    if (act.steal) {
      expect(act.steal.targetId, '不能偷自己').not.toBe(who)
      expect(gain, '偷牌 +1').toBe(-1)
      if (b.declaration) expect(act.steal.targetId, '宣告者受保護').not.toBe(b.declaration.playerId)
    }
  }
  if (act.type === 'DECLARE') { expect(points(own(me0)), '宣告門檻').toBeGreaterThanOrEqual(7); expect(b.declaration, '只能宣告一次').toBeNull() }
  if (act.type === 'END_TURN' && a.status === 'playing') {
    expect(a.current, '回合順序').toBe(b.extraTurn ? seat : (seat + 1) % n)
    if (b.extraTurn) expect(a.extraTurn, '額外回合用掉').toBe(false)
  }
  if (a.roundResult && !b.roundResult) {
    const r = a.roundResult
    if (r.reason === 'void') expect(b.deck.length, '流局時牌庫須為空').toBe(0)
    else {
      const pts = a.players.map((p) => points(own(p))), d = a.players.findIndex((p) => p.id === r.declarerId)
      const won = pts.every((x) => pts[d]! >= x)
      a.players.forEach((p, i) => {
        const c = bonus(own(p)), exp = r.reason === 'stop' ? pts[i]! : won ? (i === d ? pts[i]! + c : c) : i === d ? c : pts[i]!
        expect(p.score - b.players[i]!.score, '計分').toBe(exp)
      })
      const top = Math.max(...a.players.map((p) => p.score))
      expect(a.status === 'gameOver', '達標即結束').toBe(top >= TARGET[n]!)
      if (a.status === 'gameOver') {
        const w = a.players.filter((p) => p.score === top).map((p) => a.players.indexOf(p)).sort((x, y) => ((y - a.roundStarter + n) % n) - ((x - a.roundStarter + n) % n))[0]!
        expect(a.winnerId, '同分判定').toBe(a.players[w]!.id)
      }
    }
  }
  if (a.winReason === 'mermaids') expect(cnt(own(a.players.find((p) => p.id === a.winnerId)!), 'mermaid'), '4 張美人魚').toBe(4)
  if (a.status === 'playing' && a.phase === 'chooseDrawn') {
    const empt = [0, 1].filter((i) => a.discards[i as 0 | 1].cards.length === 0)
    if (empt.length === 1) {
      const bad = applyAction(a, a.players[a.current]!.id, { type: 'KEEP_DRAWN', keepCardId: a.pendingDraw[0]!.id, discardPile: (1 - empt[0]!) as 0 | 1 })
      expect(bad.ok, '必須先放空堆').toBe(false)
    }
  }
  if (a.status === 'playing' && a.phase === 'actions') {
    const p = a.players[a.current]!, can = applyAction(a, p.id, { type: 'DECLARE', kind: 'stop' }).ok
    expect(can, '能否宣告').toBe(!a.declaration && points(own(p)) >= 7)
    expect(getLegalActions(a, p.id).declare, '合法動作清單一致').toBe(can)
  }
  void turns
}

const GAMES = 25
it.each([2, 3, 4])('加強不變量 %i 人', (count) => {
  for (let seed = 1; seed <= GAMES; seed++) {
    let s = createGame(SEATS.slice(0, count), seed), rng = seed * 7919, step = 0
    while (s.status !== 'gameOver') {
      const [action, actor, next] = randomLegalAction(s, rng); rng = next
      const r = applyAction(s, actor, action)
      if (!r.ok) throw new Error(`seed ${seed} step ${step} ${r.error.code}`)
      try { check(s, r.state, action, actor, { n: 0 }) } catch (e: any) { throw new Error(`seed=${seed} step=${step} ${action.type}: ${String(e.message).split('\n')[0]}`) }
      s = r.state
      if (++step > 20000) throw new Error(`seed ${seed} 沒有結束`)
    }
  }
}, 120_000)
