import { boardLayout, energyGrid, INITIAL_ENERGY, MAX_TETHER, SWAP_COST } from './level.js'

function pair(x, y) {
  return [{ x, y }, { x: x + 2, y }]
}

export function newMatch() {
  return {
    players: [
      { tokens: pair(0, 0), exits: pair(7, 9), polarity: 1, energy: INITIAL_ENERGY },
      { tokens: pair(7, 0), exits: pair(0, 9), polarity: -1, energy: INITIAL_ENERGY },
    ],
    active: 0,
    turn: 1,
    over: false,
    message: 'Guide both tokens to your matching exits.',
  }
}

export function distance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
}

const directions = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }

function finishTurn(state, message) {
  if (state.players.every(player => player.energy === 0)) {
    return { ...state, over: true, message: 'Draw! Both players are out of energy.' }
  }
  return { ...state, active: 1 - state.active, turn: state.turn + 1, message }
}

export function reduceMatch(state, action) {
  if (action === 'reset') return newMatch()
  if (state.over) return state

  const { active, players } = state
  const player = players[active]
  const name = 'Player ' + (active + 1)
  const warn = message => ({ ...state, message })
  function update(changes) {
    const next = [...players]
    next[active] = { ...player, ...changes }
    return { ...state, players: next }
  }

  if (action === 'pass') return finishTurn(state, name + ' passed.')
  if (action === 'swap') {
    if (player.energy < SWAP_COST) return warn('Too little energy to swap polarity.')
    return {
      ...update({ energy: player.energy - SWAP_COST, polarity: -player.polarity }),
      message: name + ' switched polarity. Move or pass.',
    }
  }
  if (!Object.hasOwn(directions, action)) return state

  const [dx, dy] = directions[action]
  // Keep the original object for a blocked token so only entered tiles score.
  const tokens = player.tokens.map(token => {
    const x = token.x + dx
    const y = token.y + dy
    const tile = boardLayout[y]?.[x]
    const gate = player.polarity === 1 ? 2 : 3
    return tile === 0 || tile === gate ? { x, y } : token
  })
  const span = distance(...tokens)
  if (!span || tokens.every((token, i) => token === player.tokens[i])) {
    return warn('Path blocked. Try another direction or check your polarity.')
  }
  if (tokens.some(t => players[1 - active].tokens.some(other => !distance(t, other)))) {
    return warn('An opponent is blocking your path.')
  }
  if (span > MAX_TETHER) return warn('Tether limit reached. Try another direction.')

  const delta = tokens.reduce((sum, t, i) =>
    sum + (t === player.tokens[i] ? 0 : energyGrid[t.y][t.x]), 0)
  const energy = player.energy + delta
  if (energy < 0) return warn('Too little energy for that move.')

  const next = update({ tokens, energy })
  if (tokens.every(t => player.exits.some(exit => !distance(t, exit)))) {
    return { ...next, over: true, message: name + ' wins with ' + energy + ' energy!' }
  }
  return finishTurn(next, name + ' moved (' + (delta > 0 ? '+' : '') + delta + ' energy).')
}
