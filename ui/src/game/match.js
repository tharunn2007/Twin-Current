import {
  boardLayout,
  energyGrid,
  getArena,
  INITIAL_ENERGY,
  MAX_TETHER,
  SIZE,
  SWAP_COST,
} from './level.js'

function pair(x, y) {
  return [{ x, y }, { x: x + 2, y }]
}

function emptyStats() {
  return {
    moves: 0,
    swaps: 0,
    passes: 0,
    energyGained: 0,
    energySpent: 0,
    maxEnergy: INITIAL_ENERGY,
    blockedAttempts: 0,
  }
}

export function newMatch(levelId = 'classic') {
  const arena = getArena(levelId)
  return {
    players: [
      { tokens: pair(0, 0), exits: pair(7, 9), polarity: 1, energy: INITIAL_ENERGY },
      { tokens: pair(7, 0), exits: pair(0, 9), polarity: -1, energy: INITIAL_ENERGY },
    ],
    active: 0,
    turn: 1,
    over: false,
    winner: null,
    levelId: arena.id,
    message: 'Guide both tokens to your matching exits.',
    stats: [emptyStats(), emptyStats()],
    history: [],
    lastEvent: null,
  }
}

export function distance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
}

const directions = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }
export const DIRECTIONS = ['up', 'down', 'left', 'right']

function getLevelData(state) {
  if (state.levelId && state.levelId !== 'classic') {
    const arena = getArena(state.levelId)
    return { board: arena.boardLayout, grid: arena.energyGrid }
  }
  return { board: boardLayout, grid: energyGrid }
}

function cloneSnapshot(state) {
  return {
    players: state.players.map(p => ({
      ...p,
      tokens: p.tokens.map(t => ({ ...t })),
      exits: p.exits.map(e => ({ ...e })),
    })),
    active: state.active,
    turn: state.turn,
    over: state.over,
    winner: state.winner ?? null,
    levelId: state.levelId ?? 'classic',
    message: state.message,
    stats: (state.stats || [emptyStats(), emptyStats()]).map(s => ({ ...s })),
    lastEvent: state.lastEvent ?? null,
  }
}

function bumpStat(stats, index, patch) {
  const base = stats || [emptyStats(), emptyStats()]
  const next = base.map((s, i) => (i === index ? { ...s, ...patch(s) } : s))
  return next
}

function nextEventId(state) {
  return ((state.lastEvent && state.lastEvent.id) || 0) + 1
}

function finishTurn(state, message, extraEvent = null) {
  if (state.players.every(player => player.energy === 0)) {
    return {
      ...state,
      over: true,
      winner: 'draw',
      message: 'Draw! Both players are out of energy.',
      lastEvent: extraEvent ? { ...extraEvent, outcome: 'draw' } : state.lastEvent,
    }
  }
  return {
    ...state,
    active: 1 - state.active,
    turn: state.turn + 1,
    message,
    lastEvent: extraEvent ?? state.lastEvent,
  }
}

export function previewMove(state, dir) {
  if (!Object.hasOwn(directions, dir)) {
    return { valid: false, reason: 'Invalid direction.' }
  }
  if (state.over) {
    return { valid: false, reason: 'Match is over.' }
  }

  const { active, players } = state
  const player = players[active]
  const opponent = players[1 - active]
  const { board, grid } = getLevelData(state)
  const [dx, dy] = directions[dir]
  const requiredGate = player.polarity === 1 ? 2 : 3
  const blockedGate = player.polarity === 1 ? 3 : 2

  const blockedReasons = []
  let hitsGate = false
  let hitsWall = false

  // Keep the original object for a blocked token so only entered tiles score.
  const tokens = player.tokens.map((token, idx) => {
    const x = token.x + dx
    const y = token.y + dy
    const tile = board[y]?.[x]
    if (tile === 0 || tile === requiredGate) return { x, y }
    if (tile === blockedGate) {
      hitsGate = true
      blockedReasons[idx] = 'gate'
    } else {
      hitsWall = true
      blockedReasons[idx] = tile === 1 ? 'wall' : 'edge'
    }
    return token
  })

  const moved = tokens.map((t, i) => t !== player.tokens[i])
  const span = distance(...tokens)

  if (!span || tokens.every((token, i) => token === player.tokens[i])) {
    return {
      valid: false,
      dir,
      reason: 'Path blocked. Try another direction or check your polarity.',
      blockedKind: !span ? 'overlap' : hitsGate ? 'gate' : hitsWall ? 'wall' : 'blocked',
      hitsGate,
      hitsWall,
      tokens,
      moved,
      delta: 0,
      energy: player.energy,
      span,
      blockedReasons,
    }
  }

  if (tokens.some(t => opponent.tokens.some(other => !distance(t, other)))) {
    return {
      valid: false,
      dir,
      reason: 'An opponent is blocking your path.',
      blockedKind: 'opponent',
      hitsGate,
      hitsWall,
      tokens,
      moved,
      delta: 0,
      energy: player.energy,
      span,
      blockedReasons,
    }
  }

  if (span > MAX_TETHER) {
    return {
      valid: false,
      dir,
      reason: 'Tether limit reached. Try another direction.',
      blockedKind: 'tether',
      hitsGate,
      hitsWall,
      tokens,
      moved,
      delta: 0,
      energy: player.energy,
      span,
      blockedReasons,
    }
  }

  const tileDeltas = tokens.map((t, i) => (t === player.tokens[i] ? 0 : grid[t.y][t.x]))
  const delta = tileDeltas[0] + tileDeltas[1]
  const energy = player.energy + delta

  if (energy < 0) {
    return {
      valid: false,
      dir,
      reason: 'Too little energy for that move.',
      blockedKind: 'energy',
      hitsGate,
      hitsWall,
      tokens,
      moved,
      delta,
      tileDeltas,
      energy,
      span,
      blockedReasons,
    }
  }

  const wins = tokens.every(t => player.exits.some(exit => !distance(t, exit)))
  return {
    valid: true,
    dir,
    tokens,
    moved,
    delta,
    tileDeltas,
    energy,
    span,
    wins,
    hitsGate,
    hitsWall,
    blockedReasons,
    reason: null,
  }
}

export function getAvailableMoves(state) {
  const map = {}
  for (const dir of DIRECTIONS) {
    map[dir] = previewMove(state, dir)
  }
  return map
}

export function hasAnyLegalMove(state) {
  return DIRECTIONS.some(dir => previewMove(state, dir).valid)
}

export function reduceMatch(state, action) {
  if (action === 'reset') return newMatch(state?.levelId || 'classic')

  const type = typeof action === 'string' ? action : action?.type
  if (!type) return state

  if (type === 'level') {
    return newMatch(action.levelId || 'classic')
  }

  if (type === 'undo') {
    const history = state.history || []
    if (history.length === 0) return state
    const previous = history[history.length - 1]
    const remaining = history.slice(0, -1)
    return {
      ...cloneSnapshot(previous.snapshot),
      history: remaining,
      message: 'Undid last action.',
      lastEvent: {
        id: nextEventId(state),
        type: 'undo',
        player: previous.active,
        dir: null,
        delta: 0,
      },
    }
  }

  if (type === 'reset') return newMatch(state?.levelId || 'classic')
  if (state.over) return state

  const { active, players } = state
  const player = players[active]
  const name = 'Player ' + (active + 1)
  const warn = (message, kind = 'blocked') => ({
    ...state,
    stats: bumpStat(state.stats, active, s => ({ blockedAttempts: s.blockedAttempts + 1 })),
    message,
    lastEvent: {
      id: nextEventId(state),
      type: 'warn',
      kind,
      player: active,
      dir: Object.hasOwn(directions, type) ? type : action?.dir || null,
      delta: 0,
    },
  })

  function update(changes) {
    const next = [...players]
    next[active] = { ...player, ...changes }
    return { ...state, players: next }
  }

  function pushHistory(entry) {
    const prev = state.history || []
    return [...prev, { ...entry, snapshot: cloneSnapshot(state) }]
  }

  if (type === 'pass') {
    const history = pushHistory({
      turn: state.turn,
      active,
      type: 'pass',
      dir: null,
      delta: 0,
      energy: player.energy,
      polarity: player.polarity,
    })
    const stats = bumpStat(state.stats, active, s => ({ passes: s.passes + 1 }))
    return finishTurn(
      { ...state, history, stats },
      name + ' passed.',
      {
        id: nextEventId(state),
        type: 'pass',
        player: active,
        dir: null,
        delta: 0,
      }
    )
  }

  if (type === 'swap') {
    if (player.energy < SWAP_COST) {
      return warn('Too little energy to swap polarity.', 'energy')
    }
    const nextEnergy = player.energy - SWAP_COST
    const nextPolarity = -player.polarity
    const history = pushHistory({
      turn: state.turn,
      active,
      type: 'swap',
      dir: null,
      delta: -SWAP_COST,
      energy: nextEnergy,
      polarity: nextPolarity,
    })
    const stats = bumpStat(state.stats, active, s => ({
      swaps: s.swaps + 1,
      energySpent: s.energySpent + SWAP_COST,
    }))
    return {
      ...update({ energy: nextEnergy, polarity: nextPolarity }),
      history,
      stats,
      message: name + ' switched polarity. Move or pass.',
      lastEvent: {
        id: nextEventId(state),
        type: 'swap',
        player: active,
        dir: null,
        delta: -SWAP_COST,
        polarity: nextPolarity,
        tokensTo: player.tokens.map(t => ({ ...t })),
      },
    }
  }

  const moveDir = type === 'move' ? action.dir : type
  if (!Object.hasOwn(directions, moveDir)) return state

  const check = previewMove(state, moveDir)
  if (!check.valid) return warn(check.reason, check.blockedKind)

  const { tokens, delta, energy, wins, moved, tileDeltas } = check
  const history = pushHistory({
    turn: state.turn,
    active,
    type: 'move',
    dir: moveDir,
    delta,
    energy,
    polarity: player.polarity,
  })
  const stats = bumpStat(state.stats, active, s => ({
    moves: s.moves + 1,
    energyGained: s.energyGained + (delta > 0 ? delta : 0),
    energySpent: s.energySpent + (delta < 0 ? -delta : 0),
    maxEnergy: Math.max(s.maxEnergy, energy),
  }))
  const event = {
    id: nextEventId(state),
    type: wins ? 'win' : 'move',
    player: active,
    dir: moveDir,
    delta,
    tileDeltas,
    moved,
    tokensFrom: player.tokens.map(t => ({ ...t })),
    tokensTo: tokens.map(t => ({ ...t })),
  }

  const next = { ...update({ tokens, energy }), history, stats }
  if (wins) {
    return {
      ...next,
      over: true,
      winner: active,
      message: name + ' wins with ' + energy + ' energy!',
      lastEvent: event,
    }
  }
  return finishTurn(
    next,
    name + ' moved (' + (delta > 0 ? '+' : '') + delta + ' energy).',
    event
  )
}

// --- Smart tactical bot helper for optional PvE play ---

function bfsDistances(board, goalX, goalY, polarity) {
  const dist = Array.from({ length: SIZE }, () => Array(SIZE).fill(999))
  const queue = [{ x: goalX, y: goalY, d: 0 }]
  dist[goalY][goalX] = 0
  let head = 0
  const allowedGate = polarity === 1 ? 2 : 3
  while (head < queue.length) {
    const cur = queue[head++]
    for (const dir of DIRECTIONS) {
      const [dx, dy] = directions[dir]
      const nx = cur.x + dx
      const ny = cur.y + dy
      const tile = board[ny]?.[nx]
      if (tile === undefined || tile === 1) continue
      if (tile >= 2 && tile !== allowedGate) continue
      if (cur.d + 1 < dist[ny][nx]) {
        dist[ny][nx] = cur.d + 1
        queue.push({ x: nx, y: ny, d: cur.d + 1 })
      }
    }
  }
  return dist
}

function scoreTokensToExits(board, tokens, exits, polarity) {
  const anyBoard = bfsDistances(board, exits[0].x, exits[0].y, polarity)
  const anyBoard2 = bfsDistances(board, exits[1].x, exits[1].y, polarity)
  const openDist = (x, y, ex, ey) => {
    const d0 = bfsDistances(board, ex, ey, polarity)[y][x]
    return d0 < 999 ? d0 : Math.abs(x - ex) + Math.abs(y - ey) + 8
  }
  const direct =
    (anyBoard[tokens[0].y][tokens[0].x] < 999 ? anyBoard[tokens[0].y][tokens[0].x] : openDist(tokens[0].x, tokens[0].y, exits[0].x, exits[0].y)) +
    (anyBoard2[tokens[1].y][tokens[1].x] < 999 ? anyBoard2[tokens[1].y][tokens[1].x] : openDist(tokens[1].x, tokens[1].y, exits[1].x, exits[1].y))
  const swapped =
    (anyBoard2[tokens[0].y][tokens[0].x] < 999 ? anyBoard2[tokens[0].y][tokens[0].x] : openDist(tokens[0].x, tokens[0].y, exits[1].x, exits[1].y)) +
    (anyBoard[tokens[1].y][tokens[1].x] < 999 ? anyBoard[tokens[1].y][tokens[1].x] : openDist(tokens[1].x, tokens[1].y, exits[0].x, exits[0].y))
  return Math.min(direct, swapped)
}

function evaluateCandidate(state, moveCheck, swappedFirst = false) {
  const player = state.players[state.active]
  const { board } = getLevelData(state)
  if (moveCheck.wins) return 100000 - (swappedFirst ? SWAP_COST : 0)

  const polarityAfter = swappedFirst ? -player.polarity : player.polarity
  const beforeDist = scoreTokensToExits(board, player.tokens, player.exits, player.polarity)
  const afterDist = scoreTokensToExits(board, moveCheck.tokens, player.exits, polarityAfter)
  const progress = beforeDist - afterDist
  const energyBonus = moveCheck.delta * 0.45 + (moveCheck.energy >= 6 ? 1.5 : moveCheck.energy * 0.25)
  const tetherPenalty = moveCheck.span === MAX_TETHER ? -0.4 : 0
  const lowEnergyPenalty = moveCheck.energy === 0 ? -12 : moveCheck.energy <= 3 ? -3 : 0
  const swapPenalty = swappedFirst ? 2.4 : 0
  const exitLockBonus = moveCheck.tokens.filter(t => player.exits.some(e => !distance(t, e))).length * 3.5

  return progress * 4.2 + energyBonus + tetherPenalty + lowEnergyPenalty + exitLockBonus - swapPenalty
}

export function getBestAIMove(state) {
  if (state.over) return null
  const player = state.players[state.active]

  let bestAction = 'pass'
  let bestScore = -Infinity

  // Evaluate direct moves first
  for (const dir of DIRECTIONS) {
    const check = previewMove(state, dir)
    if (!check.valid) continue
    const score = evaluateCandidate(state, check, false)
    if (score > bestScore) {
      bestScore = score
      bestAction = dir
    }
  }

  // Evaluate swapping polarity if it unlocks a meaningfully better move
  if (player.energy >= SWAP_COST) {
    const swappedState = reduceMatch(state, 'swap')
    if (swappedState.players[state.active].polarity !== player.polarity) {
      let bestAfterSwap = -Infinity
      for (const dir of DIRECTIONS) {
        const check = previewMove(swappedState, dir)
        if (!check.valid) continue
        const score = evaluateCandidate(state, check, true)
        if (score > bestAfterSwap) bestAfterSwap = score
      }
      if (bestAfterSwap > bestScore + 1.8) {
        bestAction = 'swap'
      }
    }
  }

  return bestAction
}
