import { useEffect, useReducer, useRef } from 'react'
import Board from '../board/Board.jsx'
import Player from '../players/Player.jsx'
import { newMatch, reduceMatch } from '../game/match.js'
import './theme.css'

const keys = {
  arrowup: 'up', arrowdown: 'down', arrowleft: 'left', arrowright: 'right',
  w: 'up', a: 'left', s: 'down', d: 'right',
}

export default function App() {
  const [match, dispatch] = useReducer(reduceMatch, null, newMatch)
  const rules = useRef(null)
  useEffect(() => {
    function handleKey(event) {
      const key = event.key.toLowerCase()
      if (rules.current.open || event.ctrlKey || event.altKey || event.metaKey ||
          !Object.hasOwn(keys, key)) return
      event.preventDefault()
      if (!event.repeat) dispatch(keys[key])
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  return (
    <>
      <header>
        <h1><svg viewBox="0 0 48 48" width="44" aria-hidden="true">
          <path d="M18 3H39L27 19H42L12 45L19 27H5Z" stroke="currentColor"
            strokeWidth="3" strokeLinejoin="round" fill="var(--yellow)" />
        </svg>Twin Current</h1>
        <button onClick={() => rules.current.showModal()}>How to play</button>
        <button onClick={() => dispatch('reset')}>↻ Reset match</button>
      </header>
      <main>
        <div className="turn" data-team={match.active} aria-live="polite">
          <b>TURN {String(match.turn).padStart(2, '0')}</b>
          <strong>{match.over ? 'Match over' : `Player ${match.active + 1}’s move`}</strong>
        </div>
        <p role="status">{match.message}</p>
        <div className="arena">
          <Board players={match.players} />
          {match.players.map((player, index) =>
            <Player key={index} {...{ player, index, dispatch }}
              active={!match.over && match.active === index} />
          )}
        </div>
        <div className="moves">
          <span>Move with</span>
          {Object.entries({ left: '←', up: '↑', down: '↓', right: '→' }).map(([dir, arrow]) =>
            <button key={dir} aria-label={'Move ' + dir} disabled={match.over}
              onClick={() => dispatch(dir)}>{arrow}</button>
          )}
          <span>or <b>W A S D</b></span>
        </div>
      </main>
      <dialog ref={rules} aria-labelledby="rules">
        <h2 id="rules">How to play</h2>
        <p>Take turns on one device. Get A and B onto your two numbered exits in either order to win.</p>
        <p>Use the arrows or WASD to move both tokens together. A wall, edge or wrong gate stops just that token. Tokens cannot overlap or stretch more than three horizontal and vertical steps apart in total.</p>
        <p>Green tiles add energy and pink tiles subtract it. Only entered tiles count. You cannot spend more than you have. If both players end a turn at zero, the match is a draw.</p>
        <p>P+ and P− gates require matching polarity. Swap for 3 energy without ending your turn. A successful move or pass hands control to the other player.</p>
        <button onClick={() => rules.current.close()}>Got it</button>
      </dialog>
    </>
  )
}
