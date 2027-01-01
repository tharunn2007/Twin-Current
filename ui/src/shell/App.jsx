import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import Board from '../board/Board.jsx'
import Player from '../players/Player.jsx'
import { ARENAS, getArena } from '../game/level.js'
import {
  getAvailableMoves,
  getBestAIMove,
  newMatch,
  reduceMatch,
} from '../game/match.js'
import { playSound, playUiSound } from './sound.js'
import './theme.css'

const keys = {
  arrowup: 'up',
  arrowdown: 'down',
  arrowleft: 'left',
  arrowright: 'right',
  w: 'up',
  a: 'left',
  s: 'down',
  d: 'right',
}

const dirArrows = { left: '←', up: '↑', down: '↓', right: '→' }

function loadPref(key, fallback) {
  try {
    if (typeof window === 'undefined') return fallback
    const val = window.localStorage.getItem(key)
    return val === null ? fallback : val
  } catch {
    return fallback
  }
}

function savePref(key, value) {
  try {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(key, value)
  } catch {
    // Ignore storage issues
  }
}

function formatHistoryItem(entry) {
  const actor = `P${entry.active + 1}`
  if (entry.type === 'swap') return `T${String(entry.turn).padStart(2, '0')} ${actor} ⇄ −3`
  if (entry.type === 'pass') return `T${String(entry.turn).padStart(2, '0')} ${actor} Pass`
  const deltaStr = entry.delta > 0 ? `+${entry.delta}` : `${entry.delta}`
  return `T${String(entry.turn).padStart(2, '0')} ${actor} ${dirArrows[entry.dir] || ''} ${deltaStr}`
}

export default function App() {
  const [match, dispatch] = useReducer(reduceMatch, null, newMatch)
  const [previewDir, setPreviewDir] = useState(null)
  const [theme, setTheme] = useState(() => loadPref('tc_theme', 'light'))
  const [soundOn, setSoundOn] = useState(() => loadPref('tc_sound', '1') === '1')
  const [botEnabled, setBotEnabled] = useState(false)
  const [resultDismissed, setResultDismissed] = useState(false)
  const rules = useRef(null)
  const pointerStart = useRef(null)

  const arena = useMemo(() => getArena(match.levelId), [match.levelId])
  const moves = useMemo(() => getAvailableMoves(match), [match])
  const activePreview = previewDir ? moves[previewDir] : null

  // Sync theme attribute to <html>
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme)
    }
    savePref('tc_theme', theme)
  }, [theme])

  useEffect(() => {
    savePref('tc_sound', soundOn ? '1' : '0')
  }, [soundOn])

  // Play sound & clear dismissed state on new events
  useEffect(() => {
    if (!match.over) setResultDismissed(false)
    if (!match.lastEvent) return
    let enteredExit = false
    if (match.lastEvent.type === 'move' && Array.isArray(match.lastEvent.tokensTo)) {
      const mover = match.players[match.lastEvent.player]
      enteredExit = match.lastEvent.tokensTo.some(
        (t, i) =>
          match.lastEvent.moved?.[i] &&
          mover?.exits?.some(e => e.x === t.x && e.y === t.y)
      )
    }
    playSound(match.lastEvent, soundOn, { enteredExit })
  }, [match.lastEvent?.id, match.over, soundOn])

  // Optional Player 2 Bot AI
  useEffect(() => {
    if (!botEnabled || match.over || match.active !== 1) return
    const timer = setTimeout(() => {
      const action = getBestAIMove(match)
      if (action) dispatch(action)
    }, 420)
    return () => clearTimeout(timer)
  }, [botEnabled, match])

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(event) {
      if (rules.current?.open) {
        if (event.key === 'Escape') rules.current.close()
        return
      }
      if (event.key === 'Escape' && match.over) {
        setResultDismissed(true)
        return
      }
      const key = event.key.toLowerCase()
      if ((event.ctrlKey || event.metaKey) && key === 'z') {
        event.preventDefault()
        if (!event.repeat) dispatch({ type: 'undo' })
        return
      }
      if (event.ctrlKey || event.altKey || event.metaKey) return

      if (key === '?') {
        event.preventDefault()
        rules.current?.showModal()
        return
      }
      if (key === 'r' && !event.repeat) {
        event.preventDefault()
        dispatch('reset')
        return
      }
      if (key === 'z' && !event.repeat) {
        event.preventDefault()
        dispatch({ type: 'undo' })
        return
      }
      if (botEnabled && match.active === 1 && !match.over) return
      if ((key === 'e' || key === 'q') && !event.repeat) {
        event.preventDefault()
        dispatch('swap')
        return
      }
      if (key === 'p' && !event.repeat) {
        event.preventDefault()
        dispatch('pass')
        return
      }
      if (Object.hasOwn(keys, key)) {
        event.preventDefault()
        if (!event.repeat) dispatch(keys[key])
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [botEnabled, match.active, match.over])

  // Touch / pointer swipe support on board
  function handlePointerDown(event) {
    if (match.over || (botEnabled && match.active === 1)) return
    pointerStart.current = { x: event.clientX, y: event.clientY }
  }
  function handlePointerUp(event) {
    if (!pointerStart.current) return
    const dx = event.clientX - pointerStart.current.x
    const dy = event.clientY - pointerStart.current.y
    pointerStart.current = null
    const threshold = 28
    if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) return
    if (Math.abs(dx) > Math.abs(dy)) dispatch(dx > 0 ? 'right' : 'left')
    else dispatch(dy > 0 ? 'down' : 'up')
  }

  function nextArena() {
    const idx = ARENAS.findIndex(a => a.id === arena.id)
    const target = ARENAS[(idx + 1) % ARENAS.length]
    dispatch({ type: 'level', levelId: target.id })
  }

  const statusKind = match.over
    ? match.winner === 'draw' ? 'warn' : 'win'
    : match.lastEvent?.type === 'warn'
      ? 'warn'
      : match.lastEvent?.type === 'move' && match.lastEvent.delta > 0
        ? 'gain'
        : 'normal'

  const recentHistory = (match.history || []).slice(-6).reverse()
  const stats = match.stats || [
    { moves: 0, swaps: 0, passes: 0, energyGained: 0, energySpent: 0, maxEnergy: 25 },
    { moves: 0, swaps: 0, passes: 0, energyGained: 0, energySpent: 0, maxEnergy: 25 },
  ]
  const isHumanTurn = !match.over && !(botEnabled && match.active === 1)

  return (
    <>
      <header className="app-header">
        <h1 className="brand">
          <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
            <path
              d="M18 3H39L27 19H42L12 45L19 27H5Z"
              stroke="var(--ink-fixed)"
              strokeWidth="3"
              strokeLinejoin="round"
              fill="var(--yellow)"
            />
          </svg>
          Twin Current
          <span className="brand-sub">{arena.difficulty}</span>
        </h1>

        <div className="header-controls">
          <select
            className="arena-select"
            aria-label="Select arena"
            value={arena.id}
            onChange={e => {
              playUiSound('click', soundOn)
              dispatch({ type: 'level', levelId: e.target.value })
            }}
          >
            {ARENAS.map(a => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="icon-btn"
            aria-pressed={botEnabled}
            onClick={() => setBotEnabled(b => !b)}
            title="Toggle Player 2 AI Bot"
          >
            {botEnabled ? '🤖 vs Bot' : '👥 2P'}
          </button>

          <button
            type="button"
            className="icon-btn"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
            title="Toggle theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          <button
            type="button"
            className="icon-btn"
            aria-pressed={soundOn}
            aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
            onClick={() => {
              const next = !soundOn
              setSoundOn(next)
              if (next) playUiSound('click', true)
            }}
            title="Toggle sound effects"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              {soundOn ? (
                <>
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </>
              ) : (
                <>
                  <line x1="22" y1="9" x2="16" y2="15" />
                  <line x1="16" y1="9" x2="22" y2="15" />
                </>
              )}
            </svg>
          </button>

          <button type="button" onClick={() => rules.current?.showModal()}>
            How to play
          </button>
          <button
            type="button"
            onClick={() => {
              playUiSound('reset', soundOn)
              dispatch('reset')
            }}
          >
            ↻ Reset
          </button>
        </div>
      </header>

      <main className="app-main">
        <div className="hud-top">
          <div className="turn" data-team={match.active} aria-live="polite">
            <b>TURN {String(match.turn).padStart(2, '0')}</b>
            <strong>
              {match.over
                ? 'Match over'
                : botEnabled && match.active === 1
                  ? 'Bot is thinking…'
                  : `Player ${match.active + 1}’s move`}
            </strong>
          </div>
          <p className="status-msg" role="status" data-kind={statusKind}>
            {match.message}
          </p>
        </div>

        <div className="arena">
          <div
            className="board-wrap"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
          >
            <Board
              players={match.players}
              active={match.active}
              preview={isHumanTurn ? activePreview : null}
              board={arena.boardLayout}
              grid={arena.energyGrid}
              lastEvent={match.lastEvent}
              over={match.over}
              winner={match.winner}
            />
          </div>

          {match.players.map((player, index) => (
            <Player
              key={index}
              player={player}
              index={index}
              active={!match.over && match.active === index && !(botEnabled && index === 1)}
              dispatch={dispatch}
              winner={match.winner}
              over={match.over}
              isAI={botEnabled && index === 1}
              onToggleAI={index === 1 ? () => setBotEnabled(b => !b) : null}
            />
          ))}
        </div>

        <div className="controls-bar">
          <div className="moves">
            <span className="hint-label">Move</span>
            {Object.entries(dirArrows).map(([dir, arrow]) => {
              const info = moves[dir]
              const blocked = !match.over && !info.valid
              const sign = blocked
                ? 'blocked'
                : info.delta > 0
                  ? 'pos'
                  : info.delta < 0
                    ? 'neg'
                    : 'zero'
              return (
                <button
                  key={dir}
                  type="button"
                  className="dir-btn"
                  aria-label={'Move ' + dir}
                  data-blocked={blocked ? 'true' : undefined}
                  data-wins={!match.over && info.valid && info.wins ? 'true' : undefined}
                  onMouseEnter={() => {
                    setPreviewDir(dir)
                    if (!blocked && !match.over) playUiSound('hover', soundOn)
                  }}
                  onMouseLeave={() => setPreviewDir(null)}
                  onFocus={() => setPreviewDir(dir)}
                  onBlur={() => setPreviewDir(null)}
                  onClick={() => dispatch(dir)}
                  disabled={match.over}
                >
                  <span>{arrow}</span>
                  <span className="dir-delta" data-sign={sign}>
                    {blocked ? '✕' : info.delta > 0 ? `+${info.delta}` : info.delta}
                  </span>
                </button>
              )
            })}
            <span className="hint-label">or <b>W A S D</b></span>
          </div>

          {(match.history?.length || 0) > 0 && (
            <div className="utility-strip">
              <button
                type="button"
                className="undo-btn"
                onClick={() => dispatch({ type: 'undo' })}
              >
                ↶ Undo <kbd>Z</kbd>
              </button>
            </div>
          )}
        </div>

        {recentHistory.length > 0 && (
          <div className="history-strip" aria-label="Recent moves">
            <span className="history-label">Log</span>
            {recentHistory.map((entry, idx) => (
              <span
                key={`${entry.turn}-${idx}`}
                className="history-pill"
                data-team={entry.active}
              >
                {formatHistoryItem(entry)}
              </span>
            ))}
          </div>
        )}
      </main>

      {match.over && !resultDismissed && (
        <div
          className="overlay-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="result-title"
        >
          <div
            className="result-card"
            data-team={typeof match.winner === 'number' ? match.winner : undefined}
          >
            <span className="result-badge">
              {match.winner === 'draw' ? 'Match Drawn' : `Player ${match.winner + 1} Victorious`}
            </span>
            <h2 id="result-title">
              {match.winner === 'draw' ? 'Out of Energy!' : `Player ${match.winner + 1} Wins!`}
            </h2>
            <p>{match.message} · {match.turn} turns on {arena.name}</p>

            <table className="result-stats">
              <thead>
                <tr>
                  <th />
                  <th>Player 1</th>
                  <th>Player 2</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>Final Energy</th>
                  <td>{match.players[0].energy}</td>
                  <td>{match.players[1].energy}</td>
                </tr>
                <tr>
                  <th>Moves</th>
                  <td>{stats[0].moves}</td>
                  <td>{stats[1].moves}</td>
                </tr>
                <tr>
                  <th>Swaps</th>
                  <td>{stats[0].swaps}</td>
                  <td>{stats[1].swaps}</td>
                </tr>
                <tr>
                  <th>Energy Gained</th>
                  <td>+{stats[0].energyGained}</td>
                  <td>+{stats[1].energyGained}</td>
                </tr>
                <tr>
                  <th>Peak Energy</th>
                  <td>{stats[0].maxEnergy}</td>
                  <td>{stats[1].maxEnergy}</td>
                </tr>
              </tbody>
            </table>

            <div className="result-actions">
              <button type="button" className="primary" onClick={() => dispatch('reset')}>
                ↻ Rematch
              </button>
              <button type="button" onClick={nextArena}>
                Next Arena →
              </button>
              <button type="button" onClick={() => setResultDismissed(true)}>
                Inspect Board
              </button>
            </div>
          </div>
        </div>
      )}

      <dialog ref={rules} aria-labelledby="rules">
        <h2 id="rules">How to play</h2>
        <p>Take turns on one device (or enable <b>vs Bot</b>). Guide tokens <b>A</b> and <b>B</b> onto your two numbered exits in either order to win.</p>
        <p>Moving shifts both tokens together. Walls, edges, or gates of the wrong polarity stop just that token. Tokens cannot overlap or stretch more than <b>3</b> horizontal + vertical steps apart.</p>
        <p>Green tiles add energy and pink tiles subtract it—only entered tiles count. Hover any arrow button to preview landing cells and energy change before committing!</p>
        <p><b>P+</b> (blue) and <b>P−</b> (coral) gates require matching polarity. Swap for 3 energy without ending your turn. Both players ending at 0 energy results in a draw.</p>

        <div className="shortcuts-grid">
          <div><kbd>WASD</kbd> / <kbd>↑↓←→</kbd> Move</div>
          <div><kbd>E</kbd> / <kbd>Q</kbd> Swap polarity</div>
          <div><kbd>P</kbd> Pass turn</div>
          <div><kbd>Z</kbd> Undo move</div>
          <div><kbd>R</kbd> Reset match</div>
          <div><kbd>?</kbd> Open rules</div>
        </div>

        <button type="button" onClick={() => rules.current?.close()}>
          Got it
        </button>
      </dialog>
    </>
  )
}
