import { expect, it } from 'vitest'
import { applyAction, getLegalActions, removePlayer } from './game'
import { setup, act } from './test-helpers'
it('牌庫已空、輪到的人被踢，回合結束應該流局', () => {
  const r = removePlayer(setup({ players: 3, deck: [], current: 0 }), 'a')
  if (!r.ok) throw new Error('x')
  expect(r.state.roundResult?.reason).toBe('void')
})
it('牌庫已空、輪到的人自己結束回合會流局（對照）', () => {
  expect(act(setup({ players: 3, deck: [], current: 0 }), 'a', { type: 'END_TURN' } as any).roundResult?.reason).toBe('void')
})
