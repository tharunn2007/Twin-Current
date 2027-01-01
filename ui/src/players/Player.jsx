import { INITIAL_ENERGY, MAX_TETHER, SWAP_COST } from '../game/level.js'
import { distance } from '../game/match.js'
import './player.css'

function Robot({ positive }) {
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"
      stroke="currentColor" strokeWidth="2.5" fill="var(--paper)">
      <path d="M26 16V6" />
      <circle cx="26" cy="6" r="4" />
      <rect x="2" y="24" width="48" height="12" rx="4" />
      <rect x="6" y="13" width="40" height="34" rx="10" />
      <rect x="11" y="20" width="30" height="15" rx="7" fill="currentColor" />
      <path d="M19 25v5m14-5v5" stroke="var(--team)" strokeLinecap="round" />
      <path d={positive ? 'M22 40h8m-4-4v8' : 'M22 40h8'} />
    </svg>
  )
}

export default function Player({ player, index, active, dispatch }) {
  const { polarity, energy, tokens } = player
  const net = energy - INITIAL_ENERGY
  return (
    <section className="player" data-team={index} aria-label={'Player ' + (index + 1)}>
      <div className="identity">
        <Robot positive={polarity > 0} />
        <h2>Player {index + 1}</h2>
      </div>
      <div className="stats">
        <div className="energy"><span>Energy</span><strong>{energy}</strong></div>
        <div className="meter"><div style={{ width: Math.min(100, energy / INITIAL_ENERGY * 100) + '%' }} /></div>
        <div>Net change <b>{net > 0 ? '+' : ''}{net}</b></div>
        <div>Tether <b>{distance(...tokens)} / {MAX_TETHER}</b></div>
        <div>Polarity <b>{polarity > 0 ? '+ Positive' : '− Negative'}</b></div>
        <button disabled={!active || energy < SWAP_COST} onClick={() => dispatch('swap')}>
          Swap polarity (−{SWAP_COST})
        </button>
        <button disabled={!active} onClick={() => dispatch('pass')}>Pass turn →</button>
      </div>
    </section>
  )
}
