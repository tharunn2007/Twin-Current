import { boardLayout, energyGrid, MAX_TETHER, SIZE } from '../game/level.js'
import { distance } from '../game/match.js'
import './board.css'

const COL_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']

function Tile({ x, y, type, value, players, activePolarity, over }) {
  const coord = `${COL_LABELS[x]}${y + 1}`
  if (type === 1) {
    return (
      <div
        className="tile wall"
        role="gridcell"
        aria-label={`Wall at ${coord}`}
      />
    )
  }

  const here = p => p.x === x && p.y === y
  const exitOwner = players.findIndex(player => player.exits.some(here))
  const exitReached =
    exitOwner >= 0 && players[exitOwner].tokens.some(here)

  const gatePol = type === 2 ? 1 : type === 3 ? -1 : 0
  const gateState = gatePol
    ? over
      ? 'idle'
      : gatePol === activePolarity
        ? 'open'
        : 'locked'
    : null
  const level = Math.min(3, Math.max(1, Math.abs(value)))
  const valueText = (value > 0 ? '+' : '') + value
  const labelParts = [
    `${coord}`,
    `energy ${valueText}`,
    gatePol ? `P${gatePol > 0 ? '+' : '−'} gate (${gateState})` : null,
    exitOwner >= 0 ? `Player ${exitOwner + 1} exit${exitReached ? ' reached' : ''}` : null,
  ].filter(Boolean)

  return (
    <div
      className={'tile ' + (value > 0 ? 'gain' : 'loss')}
      data-level={level}
      data-gate={gatePol ? (gatePol > 0 ? 'pos' : 'neg') : undefined}
      data-gate-state={gateState || undefined}
      role="gridcell"
      aria-label={labelParts.join(', ')}
    >
      {exitOwner >= 0 && (
        <span
          className="exit"
          data-team={exitOwner}
          data-reached={exitReached ? 'true' : undefined}
        >
          EXIT {exitOwner + 1}
        </span>
      )}
      <span className="value">{valueText}</span>
      {gatePol !== 0 && (
        <span
          className="gate"
          data-gate={gatePol > 0 ? 'pos' : 'neg'}
          data-gate-state={gateState}
          title={`Requires P${gatePol > 0 ? '+' : '−'} polarity (${gateState})`}
        >
          P{gatePol > 0 ? '+' : '−'}
        </span>
      )}
    </div>
  )
}

export default function Board({
  players,
  active = 0,
  preview = null,
  board = boardLayout,
  grid = energyGrid,
  lastEvent = null,
  over = false,
  winner = null,
}) {
  const activePolarity = players[active]?.polarity ?? 1
  const showPreview = preview && !over && preview.tokens
  const showPopups =
    lastEvent &&
    (lastEvent.type === 'move' || lastEvent.type === 'win') &&
    Array.isArray(lastEvent.tokensTo) &&
    Array.isArray(lastEvent.tileDeltas)

  return (
    <section className="board" aria-label="Match board">
      <div className="board-coords-wrap">
        <div className="coord-row" aria-hidden="true">
          {COL_LABELS.slice(0, SIZE).map(c => (
            <span key={c}>{c}</span>
          ))}
        </div>
        <div className="coord-col" aria-hidden="true">
          {Array.from({ length: SIZE }, (_, r) => (
            <span key={r}>{r + 1}</span>
          ))}
        </div>
        <div className="tiles" role="grid" aria-label="10 by 10 magnetic grid">
          {board.map((row, y) =>
            row.map((type, x) => (
              <Tile
                key={y * SIZE + x}
                x={x}
                y={y}
                type={type}
                value={grid[y][x]}
                players={players}
                activePolarity={activePolarity}
                over={over}
              />
            ))
          )}

          <svg
            className="links"
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            aria-hidden="true"
          >
            {showPreview && preview.valid && (
              <path
                className="preview-tether"
                data-team={active}
                d={`M ${preview.tokens[0].x + 0.5} ${preview.tokens[0].y + 0.5} L ${preview.tokens[1].x + 0.5} ${preview.tokens[1].y + 0.5}`}
              />
            )}
            {players.map(({ tokens: [a, b] }, i) => {
              const span = distance(a, b)
              const isActive = !over && i === active
              return (
                <line
                  key={i}
                  data-team={i}
                  data-active={isActive ? 'true' : undefined}
                  data-tension={span >= MAX_TETHER ? 'max' : span === MAX_TETHER - 1 ? 'mid' : 'low'}
                  x1={a.x + 0.5}
                  y1={a.y + 0.5}
                  x2={b.x + 0.5}
                  y2={b.y + 0.5}
                />
              )
            })}
          </svg>

          {showPreview &&
            preview.tokens.map((tok, j) => {
              const didMove = preview.moved?.[j]
              const blockedReason = preview.blockedReasons?.[j]
              const tileDelta = preview.tileDeltas?.[j]
              return (
                <span
                  key={'ghost-' + j}
                  className="ghost-token"
                  data-team={active}
                  data-valid={preview.valid ? 'true' : 'false'}
                  data-moved={didMove ? 'true' : 'false'}
                  data-blocked={blockedReason || undefined}
                  aria-hidden="true"
                  style={{
                    left: ((tok.x + 0.5) * 100) / SIZE + '%',
                    top: ((tok.y + 0.5) * 100) / SIZE + '%',
                  }}
                >
                  {preview.valid && didMove && tileDelta !== undefined ? (
                    <span className="ghost-delta" data-sign={tileDelta > 0 ? 'pos' : tileDelta < 0 ? 'neg' : 'zero'}>
                      {tileDelta > 0 ? `+${tileDelta}` : tileDelta}
                    </span>
                  ) : null}
                </span>
              )
            })}

          {players.map(({ tokens, exits, polarity }, i) =>
            tokens.map(({ x, y }, j) => {
              const isActive = !over && i === active
              const onExit = exits.some(e => e.x === x && e.y === y)
              const isWinner = winner === i
              return (
                <span
                  className="token"
                  data-team={i}
                  data-active={isActive ? 'true' : undefined}
                  data-on-exit={onExit ? 'true' : undefined}
                  data-winner={isWinner ? 'true' : undefined}
                  data-polarity={polarity > 0 ? 'pos' : 'neg'}
                  key={i * 2 + j}
                  aria-label={`Player ${i + 1} token ${j ? 'B' : 'A'}, row ${y + 1}, column ${x + 1}${onExit ? ', on exit' : ''}`}
                  style={{
                    left: ((x + 0.5) * 100) / SIZE + '%',
                    top: ((y + 0.5) * 100) / SIZE + '%',
                  }}
                >
                  {j ? 'B' : 'A'}
                  <span className="token-pol" aria-hidden="true">
                    {polarity > 0 ? '+' : '−'}
                  </span>
                </span>
              )
            })
          )}

          {showPopups &&
            lastEvent.tokensTo.map((tok, j) => {
              if (!lastEvent.moved?.[j]) return null
              const val = lastEvent.tileDeltas[j]
              return (
                <span
                  key={`pop-${lastEvent.id}-${j}`}
                  className="delta-pop"
                  data-sign={val > 0 ? 'pos' : val < 0 ? 'neg' : 'zero'}
                  aria-hidden="true"
                  style={{
                    left: ((tok.x + 0.5) * 100) / SIZE + '%',
                    top: ((tok.y + 0.5) * 100) / SIZE + '%',
                  }}
                >
                  {val > 0 ? `+${val}` : val}
                </span>
              )
            })}
        </div>
      </div>

      <div className="board-legend" aria-label="Board legend">
        <span className="legend-chip"><i className="swatch gain" />+Energy</span>
        <span className="legend-chip"><i className="swatch loss" />−Energy</span>
        <span className="legend-chip"><i className="swatch gate-pos" />P+ Gate</span>
        <span className="legend-chip"><i className="swatch gate-neg" />P− Gate</span>
        <span className="legend-chip"><i className="swatch wall" />Wall</span>
        <span className="legend-chip"><i className="swatch open-ring" />Active: P{activePolarity > 0 ? '+' : '−'}</span>
      </div>
    </section>
  )
}
