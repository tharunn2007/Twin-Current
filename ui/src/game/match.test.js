import { expect, test } from 'bun:test'
import { ARENAS } from './level.js'
import {
  getAvailableMoves,
  getBestAIMove,
  hasAnyLegalMove,
  newMatch,
  previewMove,
  reduceMatch,
} from './match.js'

test('a move scores both tiles, changes turns and leaves the previous match intact', () => {
  const start = newMatch()
  const next = reduceMatch(start, 'down')
  expect(next.players[0].energy).toBe(26)
  expect(next.active).toBe(1)
  expect(start).toEqual(newMatch())
  expect(reduceMatch(next, 'pass').active).toBe(0)
})

test('only a moving token scores, and two tokens cannot merge', () => {
  const next = reduceMatch(newMatch(), 'right')
  expect(next.players[0].energy).toBe(24)
  const blocked = reduceMatch(reduceMatch(next, 'pass'), 'right')
  expect(blocked.players).toEqual(next.players)
  expect(blocked.active).toBe(0)
})

test('a swap costs three and a wrong gate stops one token', () => {
  const start = reduceMatch(reduceMatch(newMatch(), 'down'), 'pass')
  const swapped = reduceMatch(start, 'swap')
  expect(swapped.players[0].energy).toBe(23)
  expect(swapped.active).toBe(0)
  expect(reduceMatch(swapped, 'down').players[0].tokens[1].y).toBe(1)
  expect(reduceMatch(start, 'down').players[0].tokens[1].y).toBe(2)
})

test('an opponent, overstretched tether or insufficient energy prevents a move', () => {
  const start = newMatch()
  start.players[1].tokens[0] = { x: 0, y: 1 }
  expect(reduceMatch(start, 'down').message).toContain('opponent')
  const wide = newMatch()
  wide.players[0].tokens = [{ x: 0, y: 2 }, { x: 3, y: 2 }]
  expect(reduceMatch(wide, 'down').message).toContain('Tether')
  const empty = newMatch()
  empty.players[0].energy = 0
  expect(reduceMatch(empty, 'right').active).toBe(0)
  expect(reduceMatch(empty, 'swap').players).toEqual(empty.players)
  empty.players[1].energy = 0
  expect(reduceMatch(empty, 'pass').over).toBe(true)
})

test('both exits in reverse order win, freezing play until reset', () => {
  const start = newMatch()
  start.players[0].tokens = [{ x: 9, y: 8 }, { x: 7, y: 8 }]
  const result = reduceMatch(start, 'down')
  expect(result.over).toBe(true)
  expect(result.message).toContain('Player 1 wins')
  expect(reduceMatch(result, 'pass')).toBe(result)
  expect(reduceMatch(result, 'reset')).toEqual(newMatch())
})

test('previewMove matches reduceMatch without mutating state', () => {
  const start = newMatch()
  const down = previewMove(start, 'down')
  expect(down.valid).toBe(true)
  expect(down.delta).toBe(1)
  expect(down.energy).toBe(26)
  expect(previewMove(start, 'up').valid).toBe(false)
  const moves = getAvailableMoves(start)
  expect(moves.up.valid).toBe(false)
  expect(moves.left.valid).toBe(true)
  expect(moves.left.delta).toBe(-1)
  expect(moves.right.valid).toBe(true)
  expect(hasAnyLegalMove(start)).toBe(true)
  expect(start).toEqual(newMatch())
})

test('undo restores prior state and stats track gameplay accurately', () => {
  const start = newMatch()
  const afterMove = reduceMatch(start, 'down')
  expect(afterMove.stats[0].moves).toBe(1)
  expect(afterMove.stats[0].energyGained).toBe(1)
  expect(afterMove.history).toHaveLength(1)

  const undone = reduceMatch(afterMove, { type: 'undo' })
  expect(undone.players).toEqual(start.players)
  expect(undone.active).toBe(0)
  expect(undone.turn).toBe(1)
  expect(undone.history).toHaveLength(0)

  const afterSwap = reduceMatch(start, 'swap')
  expect(afterSwap.stats[0].swaps).toBe(1)
  expect(afterSwap.stats[0].energySpent).toBe(3)
  expect(reduceMatch(afterSwap, { type: 'undo' }).players[0].polarity).toBe(1)
})

test('level switching creates clean arena state and reset keeps selected arena', () => {
  const bridge = reduceMatch(newMatch(), { type: 'level', levelId: 'bridge' })
  expect(bridge.levelId).toBe('bridge')
  expect(bridge.turn).toBe(1)
  const moved = reduceMatch(bridge, 'down')
  const reset = reduceMatch(moved, 'reset')
  expect(reset.levelId).toBe('bridge')
  expect(reset.turn).toBe(1)
  expect(ARENAS.length).toBeGreaterThanOrEqual(3)
})

test('winner field is set for wins and draws', () => {
  const winState = newMatch()
  winState.players[0].tokens = [{ x: 9, y: 8 }, { x: 7, y: 8 }]
  expect(reduceMatch(winState, 'down').winner).toBe(0)

  const drawState = newMatch()
  drawState.players[0].energy = 0
  drawState.players[1].energy = 0
  const drawResult = reduceMatch(drawState, 'pass')
  expect(drawResult.over).toBe(true)
  expect(drawResult.winner).toBe('draw')
})

test('AI chooses a legal winning or progressing action', () => {
  const winSetup = newMatch()
  winSetup.players[0].tokens = [{ x: 9, y: 8 }, { x: 7, y: 8 }]
  expect(getBestAIMove(winSetup)).toBe('down')

  const start = newMatch()
  const move = getBestAIMove(start)
  expect(['up', 'down', 'left', 'right', 'swap', 'pass']).toContain(move)
  expect(reduceMatch(start, move).players[0]).toBeDefined()
})
