import { expect, test } from 'bun:test'
import { newMatch, reduceMatch } from './match.js'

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
