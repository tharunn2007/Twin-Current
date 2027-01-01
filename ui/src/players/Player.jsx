import { INITIAL_ENERGY, MAX_TETHER, SWAP_COST } from '../game/level.js'
import { distance } from '../game/match.js'
import './player.css'

function Robot({ positive, active, isWinner }) {
  return (
    <svg
      className="robot-icon"
      data-active={active ? 'true' : undefined}
      data-winner={isWinner ? 'true' : undefined}
      width="48"
      height="48"
      viewBox="0 0 52 52"
      aria-hidden="true"
      stroke="var(--ink-fixed)"
      strokeWidth="2.5"
      fill="var(--paper)"
    >
      {isWinner && (
        <path
          d="M17 12l3-7 6 4 6-4 3 7z"
          fill="#fbbf24"
          stroke="var(--ink-fixed)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {!isWinner && (
        <>
          <path d="M26 16V7" />
          <circle cx="26" cy="6" r="3.6" fill={active ? 'var(--paper)' : 'var(--ink-fixed)'} />
        </>
      )}
      <rect x="2" y="24" width="48" height="12" rx="4" />
      <rect x="6" y="13" width="40" height="34" rx="10" />
      <rect x="11" y="20" width="30" height="15" rx="7" fill="var(--ink-fixed)" />
      <path d="M19 25v5m14-5v5" stroke="var(--team)" strokeWidth="3.2" strokeLinecap="round" />
      <path
        d={positive ? 'M22 40h8m-4-4v8' : 'M22 40h8'}
        stroke={positive ? 'var(--gate-pos)' : 'var(--gate-neg)'}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function Player({
  player,
  index,
  active,
  dispatch,
  winner = null,
  over = false,
  isAI = false,
  onToggleAI = null,
}) {
  const { polarity, energy, tokens, exits } = player
  const net = energy - INITIAL_ENERGY
  const span = distance(...tokens)
  const exitsReached = tokens.filter(t => exits.some(e => !distance(t, e))).length
  const isWinner = winner === index
  const lowEnergy = energy <= 6
  const basePct = Math.min(100, (energy / INITIAL_ENERGY) * 100)
  const hasSurplus = energy > INITIAL_ENERGY

  return (
    <section
      className="player"
      data-team={index}
      data-active={active ? 'true' : undefined}
      data-winner={isWinner ? 'true' : undefined}
      aria-label={'Player ' + (index + 1)}
    >
      <div className="identity">
        <Robot positive={polarity > 0} active={active} isWinner={isWinner} />
        <div className="identity-text">
          <h2>Player {index + 1}</h2>
          <span className="turn-chip" data-state={isWinner ? 'win' : active ? 'on' : 'wait'}>
            {isWinner ? 'WINNER' : active ? (isAI ? 'BOT TURN' : 'YOUR TURN') : over ? 'FINISHED' : 'WAITING'}
          </span>
        </div>
        {onToggleAI && (
          <button
            type="button"
            className="ai-toggle"
            aria-pressed={isAI}
            onClick={onToggleAI}
            title={isAI ? 'Switch Player 2 to Human' : 'Switch Player 2 to Bot AI'}
          >
            {isAI ? 'BOT' : '2P'}
          </button>
        )}
      </div>

      <div className="stats">
        <div className="energy-row" data-low={lowEnergy ? 'true' : undefined}>
          <span>Energy</span>
          <strong className="energy-value">
            {energy}
            {hasSurplus && <small className="surplus">+{energy - INITIAL_ENERGY}</small>}
          </strong>
        </div>

        <div className="meter" data-low={lowEnergy ? 'true' : undefined} data-surplus={hasSurplus ? 'true' : undefined}>
          <div style={{ width: basePct + '%' }} />
        </div>

        <div className="stat-line">
          <span>Net change</span>
          <b className="net-val" data-sign={net > 0 ? 'pos' : net < 0 ? 'neg' : 'zero'}>
            {net > 0 ? '+' : ''}{net}
          </b>
        </div>

        <div className="stat-line">
          <span>Exits reached</span>
          <div className="exit-pips" aria-label={`${exitsReached} of 2 exits reached`}>
            {[0, 1].map(slot => (
              <span key={slot} className="pip" data-filled={slot < exitsReached ? 'true' : undefined} />
            ))}
            <b>{exitsReached}/2</b>
          </div>
        </div>

        <div className="stat-line">
          <span>Tether</span>
          <div className="tether-gauge" data-tension={span >= MAX_TETHER ? 'max' : undefined}>
            {[1, 2, 3].map(step => (
              <span key={step} className="tether-seg" data-filled={step <= span ? 'true' : undefined} />
            ))}
            <b>{span}/{MAX_TETHER}</b>
          </div>
        </div>

        <div className="stat-line">
          <span>Polarity</span>
          <span className="pol-pill" data-polarity={polarity > 0 ? 'pos' : 'neg'}>
            {polarity > 0 ? '+ Positive' : '− Negative'}
          </span>
        </div>

        <div className="player-actions">
          <button
            disabled={!active || energy < SWAP_COST}
            className="btn-swap"
            onClick={() => dispatch('swap')}
          >
            <span>Swap polarity (−{SWAP_COST})</span>
            <kbd>E</kbd>
          </button>
          <button
            disabled={!active}
            className="btn-pass"
            onClick={() => dispatch('pass')}
          >
            <span>Pass turn →</span>
            <kbd>P</kbd>
          </button>
        </div>
      </div>
    </section>
  )
}
