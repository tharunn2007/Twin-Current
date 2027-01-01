# Twin Current

A local two-player (and optional **vs Bot**) synchronized magnetic grid puzzle built with React 19 and Bun. The original standalone prototype remains in `twin-current-v3.html` (with its duplicated header markup cleaned up). The upgraded game lives in `ui/`.

## Highlights

- **Exact token & tether geometry** — tokens and SVG tethers sit mathematically dead-center on every tile across all viewport sizes, with smooth spring slide transitions and active-turn halos.
- **Live Move Preview** — every direction button displays its resulting energy delta (`+2`, `−3`, `0`, or `✕` blocked). Hover or focus a direction button to see translucent ghost landing rings and target tethers before committing.
- **3 Balanced Arenas** — **Twin Circuit** (classic), **Polarity Bridge** (tactical dual airlocks), and **Core Vault** (expert high-yield center).
- **Optional AI Opponent** — toggle **vs Bot** in the header (or on Player 2's card) for solo testing and play against a BFS-guided tactical opponent.
- **Light & Dark Lab Themes** — neo-brutalist paper theme by default plus a dark blueprint lab theme persisted in `localStorage`.
- **Polarized Gate Readability** — color-coded `P+` (blue) and `P−` (coral) gates dynamically show whether they are **open** or **locked** for the active player, paired with a compact board legend and `A–J` / `1–10` coordinates.
- **Player Panels & Feedback** — glowing active-turn indicators, animated robot avatars, exit progress pips (`0/2`–`2/2`), 3-segment tether gauge with max-stretch warning, surplus/low-energy meter states, floating energy popups, compact move log, and optional Web Audio sound effects.
- **Undo & End-of-Match Summary** — undo any move or swap (`Z` / `Ctrl+Z`), swipe directly on the board on touch devices, and review a full side-by-side match stats modal with Rematch and Next Arena buttons.

## Run the game

Install [Bun](https://bun.sh/) (tested with 1.4.5), then run these commands from the repository root.

```sh
cd ui
bun install --frozen-lockfile
bun run dev
```

Open the address Bun prints. Run `bun test` for game and rendering tests and `bun run build` to generate the static site in `ui/dist/`.

## How to Play

Twin Current is played on a **10×10 magnetic grid** by two players on one device (or solo using **vs Bot** for Player 2). Each player controls a linked pair of tokens (**A** and **B**) starting at the top corners with **25 energy**:

- **Player 1** starts Positive (`+`) at `A1` / `C1` and aims for `EXIT 1` (`H10` / `J10`).
- **Player 2** starts Negative (`−`) at `H1` / `J1` and aims for `EXIT 2` (`A10` / `C10`).

### Goal
Be the first player to place **both** of your linked tokens (**A** and **B**) onto your two matching numbered exits (in either order) to win.

### On Your Turn
You can take actions with **arrow keys**, **WASD**, the **on-screen arrow buttons**, or by **swiping directly on the board**:

1. **Move (ends your turn):** Shifts both **A** and **B** one square in the chosen direction. Hover or focus any arrow button first to preview landing positions and energy deltas (`+2`, `−3`, `0`, or `✕` blocked).
2. **Swap polarity (keeps your turn, costs `3` energy):** Flips your polarity between **+ Positive** and **− Negative** so you can pass through matching gates.
3. **Pass (ends your turn):** Skip your move without spending energy.

### Rules
- **Energy:** Every non-wall tile has a signed energy value (`+` green adds energy, `−` coral subtracts it). Only tiles a token **actually enters** count—a blocked token scores `0`. A move cannot drop your energy below `0`.
- **Polarity Gates:** Blue **`P+`** gates only let **+ Positive** tokens pass; coral **`P−`** gates only let **− Negative** tokens pass. Locked gates for the active player appear hatched with `✕`.
- **Walls, Edges & Overlap:** Walls, board edges, and mismatched gates stop only that individual token (the other can still slide). Tokens cannot land on the same square or occupy an opponent's square.
- **Tether Limit:** The Manhattan distance (`|x1 − x2| + |y1 − y2|`) between your **A** and **B** tokens cannot exceed **`3`**.
- **Draw:** If both players end a turn at `0` energy, the match ends in a draw.
- **Undo & Arenas:** Use **`Z` / `Ctrl+Z`** (or the **Undo** button) to rewind moves, and pick between **Twin Circuit** (original default), **Polarity Bridge**, and **Core Vault** in the top bar.

### Controls & Shortcuts

| Shortcut | Action |
| --- | --- |
| `↑ ↓ ← →` / `W A S D` / Swipe | Move both linked tokens |
| `E` / `Q` | Swap polarity (−3 energy) |
| `P` | Pass turn |
| `Z` / `Ctrl+Z` | Undo last action |
| `R` | Reset match |
| `?` | Open in-game rules dialog |
| `Esc` | Close rules / inspect finished board |

## Four-person workflow

Each contributor owns one folder. Keep the folder names and export names stable.

| Person | Branch | Files | Responsibility |
| --- | --- | --- | --- |
| 1 | `feature/game` | `ui/src/game/` | Arenas, transitions, movement, preview, AI, scoring, and rule tests |
| 2 | `feature/board` | `ui/src/board/` | Grid, gates, exits, tokens, SVG tethers, previews, popups, legend, and board CSS |
| 3 | `feature/players` | `ui/src/players/` | Robot panels, stats, exit pips, tether gauge, swap/pass controls, and panel CSS |
| 4 | `feature/shell` | `ui/src/shell/`, `ui/` root files, and `README.md` | React entry, light/dark themes, sound synth, layout, keyboard/touch input, move log, end modal, rules, integration tests, and dependencies |

### Module contract

- The shell owns state via `useReducer(reduceMatch, null, newMatch)`. String actions (`up`, `down`, `left`, `right`, `swap`, `pass`, `reset`) remain fully supported alongside `{ type: 'undo' }`, `{ type: 'level', levelId }`, and `{ type: 'move', dir }`.
- `Board` works with just `players`; `active`, `preview`, `board`, `grid`, `lastEvent`, `over`, and `winner` are optional enhancement props.
- `Player` works with just `player`, zero-based `index`, `active`, and `dispatch`; `winner`, `over`, `isAI`, and `onToggleAI` are optional enhancement props.
- The shell defines shared CSS variables for both light and dark themes. Set `data-team` to `0` or `1` for the corresponding `--team` color.
