import { boardLayout, energyGrid, SIZE } from '../game/level.js'
import './board.css'

function Tile({ x, y, type, players }) {
  if (type === 1) return <div className="tile wall" aria-label="Wall" />
  const value = energyGrid[y][x]
  const here = p => p.x === x && p.y === y
  const exit = players.findIndex(player => player.exits.some(here))
  return (
    <div className={'tile ' + (value > 0 ? 'gain' : 'loss')}>
      {exit >= 0 && <span className="exit" data-team={exit}>EXIT {exit + 1}</span>}
      <span className="value">{value > 0 ? '+' : ''}{value}</span>
      {type >= 2 && <span className="gate">P{type === 2 ? '+' : '−'}</span>}
    </div>
  )
}

export default function Board({ players }) {
  return (
    <section className="board" aria-label="Match board">
      <div className="tiles">
        {boardLayout.map((row, y) => row.map((type, x) =>
          <Tile key={y * SIZE + x} {...{ x, y, type, players }} />
        ))}
        <svg className="links" viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
          {players.map(({ tokens: [a, b] }, i) =>
            <line key={i} data-team={i} x1={a.x + .5} y1={a.y + .5}
              x2={b.x + .5} y2={b.y + .5} />
          )}
        </svg>
        {players.map(({ tokens }, i) => tokens.map(({ x, y }, j) =>
          <span className="token" data-team={i} key={i * 2 + j}
            aria-label={`Player ${i + 1} token ${j ? 'B' : 'A'}, row ${y + 1}, column ${x + 1}`}
            style={{ left: x * 100 / SIZE + '%', top: y * 100 / SIZE + '%' }}>
            {j ? 'B' : 'A'}
          </span>
        ))}
      </div>
    </section>
  )
}
