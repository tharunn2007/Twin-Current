<div align="center">
  <img src="docs/logo.svg" alt="Twin Current Icon" width="108" height="108" />

  <h1>Twin Current</h1>
  <p><strong>Move two linked tokens across a polarized energy grid — lock both exits first.</strong></p>

  <p>
    <img alt="React 19" src="https://img.shields.io/badge/React-19.3.1-61DAFB?style=flat-square&logo=react&logoColor=000" />
    <img alt="Bun 1.4.5" src="https://img.shields.io/badge/Bun-1.4.5-1e1d2a?style=flat-square&logo=bun&logoColor=FBF0DF" />
    <img alt="Arenas" src="https://img.shields.io/badge/arenas-3%20balanced-ffcf42?style=flat-square" />
    <img alt="Themes" src="https://img.shields.io/badge/themes-light%20%7C%20dark-b894ff?style=flat-square" />
    <img alt="Audio" src="https://img.shields.io/badge/audio-Web%20Audio%20SFX-2563eb?style=flat-square" />
    <img alt="Tests" src="https://img.shields.io/badge/tests-12%20passing-10B981?style=flat-square" />
  </p>

  <p>
    <a href="#preview">Preview</a> •
    <a href="#features">Features</a> •
    <a href="#how-to-play">How to Play</a> •
    <a href="#arenas">Arenas</a> •
    <a href="#quick-start">Quick Start</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#four-person-workflow">Team Workflow</a>
  </p>
</div>

---

## Preview

<div align="center">
  <img src="docs/preview-dark.png" alt="Twin Current Gameplay — Dark Lab Theme on Polarity Bridge Arena" width="820" />
  <br />
  <sub><em>Dark Lab theme on the <strong>Polarity Bridge</strong> arena — showing live hover preview, open/locked polarity gates, move log, and stable controls.</em></sub>
</div>

---

## Why Twin Current?

Most grid puzzles move one piece at a time. **Twin Current** links two tokens (`A` and `B`) by a magnetic tether: every directional input shifts **both** pieces together across walls, energy-draining tiles, and polarity-locked gates.

Choose whether to thread a gate together, stop one piece against a wall to shorten your tether, spend `3` energy to flip polarity, or risk a high-yield lane — all while racing your opponent (or the built-in Bot) to the opposite corner exits.

> **Verified live at `1280×800`** with `0px` token-to-tile drift, `0` console errors, full Light & Dark themes, automated Bot play, and **12/12 passing tests**.

---

## Features

- **Exact Token & Tether Geometry** — Tokens and dashed SVG tethers lock dead-center on every tile across desktop and mobile viewports, with smooth spring transitions, active-turn halos, bottom-right polarity pips, `A–J` / `1–10` coordinates, and a compact board legend.
- **Live Move Preview** — Every direction button displays its exact energy delta (`+2`, `−3`, `0`, or `✕` blocked). Hover or focus any direction to render translucent ghost landing rings, preview tethers, and per-tile deltas before committing.
- **Polarized Gate Readability** — Blue **`P+`** and coral **`P−`** gates dynamically indicate whether they are **open** or **locked** (hatched with `✕`) for the active player, making legal paths immediately obvious.
- **Three Balanced Arenas** — Play the original **Twin Circuit** (`Classic`) plus two symmetric, verified-solvable tactical boards: **Polarity Bridge** (`Tactical`) and **Core Vault** (`Expert`).
- **Optional Tactical Bot AI** — Toggle **vs Bot** in the header or directly on Player 2's card to play solo against a BFS-guided opponent that weighs shortest paths, polarity swaps, tether span, and energy efficiency.
- **Layered Procedural Web Audio SFX** — Zero-dependency Web Audio synthesizer featuring dynamics compression, subtle stereo room reverb, magnitude-scaled energy chimes and drains, polarity coil sweeps, exit latch snaps, distinct blocked feedback, hover ticks, and a victory fanfare.
- **Light & Dark Lab Themes** — Tactile neo-brutalist paper theme by default plus a high-contrast dark blueprint lab theme persisted in `localStorage`, with full `prefers-reduced-motion` support.
- **Undo, Move Log & Match Summary** — Rewind any move or swap (`Z` / `Ctrl+Z`), review recent turns in a compact log strip, swipe directly on the board on touch screens, and finish with a side-by-side stats modal (`Rematch`, `Next Arena`, `Inspect Board`).

---

## How to Play

Twin Current is played on a **10×10 magnetic grid** by two players on one device (or solo using **vs Bot** for Player 2). Each player controls a linked pair of tokens (**`A`** and **`B`**) starting at the top corners with **25 energy**:

| Player | Start Tiles | Starting Polarity | Target Exits | Team Color |
| :---: | :---: | :---: | :---: | :---: |
| **Player 1** | `A1` / `C1` | `+ Positive` | `EXIT 1` (`H10` / `J10`) | Yellow |
| **Player 2** | `H1` / `J1` | `− Negative` | `EXIT 2` (`A10` / `C10`) | Lavender |

### Goal
Be the first player to move **both** linked tokens (**`A`** and **`B`**) onto your two matching numbered exits (**in either order**) to win.

### On Your Turn
Play with **Arrow Keys**, **`WASD`**, the **on-screen arrow buttons**, or by **swiping directly on the board**:

1. **Move** *(ends your turn)* — Shifts both **A** and **B** one square together. Hover or focus an arrow button first to preview landing cells and energy change.
2. **Swap polarity** *(keeps your turn · costs `3` energy)* — Flips between **`+ Positive`** and **`− Negative`** to pass through matching gates.
3. **Pass** *(ends your turn)* — Skip your move without spending energy.

### Rules at a Glance

| Element | Rule |
| :--- | :--- |
| **Energy tiles (`+N` / `−N`)** | Green adds energy; coral subtracts it. Only tiles a token **actually enters** count (blocked tokens score `0`). Moves cannot drop energy below `0`. |
| **Polarity gates (`P+` / `P−`)** | Require matching player polarity to enter. Mismatched gates stop only the token trying to enter them. |
| **Walls, edges & overlap** | Stop individual tokens while letting the partner move. Tokens cannot overlap or occupy an opponent's square. |
| **Tether limit (`3`)** | Manhattan distance `\|x₁ − x₂\| + \|y₁ − y₂\|` between **A** and **B** cannot exceed **`3`**. |
| **Draw** | If both players end a turn at **`0` energy**, the match ends in a draw. |

### Controls & Shortcuts

| Shortcut | Action |
| :---: | :--- |
| `↑ ↓ ← →` / `W A S D` / Swipe | Move both linked tokens |
| `E` / `Q` | Swap polarity (`−3` energy) |
| `P` | Pass turn |
| `Z` / `Ctrl+Z` | Undo last move or swap |
| `R` | Reset current arena |
| `?` | Open in-game rules dialog |
| `Esc` | Close rules / inspect finished board |

---

## Arenas

| Arena | Difficulty | Description |
| :--- | :---: | :--- |
| **Twin Circuit** *(default)* | `Classic` | Original symmetric polarity quadrants with wide central crossing lanes. |
| **Polarity Bridge** | `Tactical` | Dual airlock bridges divide the grid — time every polarity swap. |
| **Core Vault** | `Expert` | High-yield central reactor flanked by tight walls and mirrored gates. |

---

## Quick Start

Requires [Bun](https://bun.sh/) *(tested with `1.4.5`)*. From the repository root:

```sh
cd ui
bun install --frozen-lockfile
bun run dev
```

Open the address Bun prints in your browser.

```sh
bun test        # Run game engine & SSR integration tests
bun run build   # Generate production static bundle in ui/dist/
```

The original single-file dark neon prototype remains in [`twin-current-v3.html`](twin-current-v3.html) (with its duplicated `<head>`/`<body>` paste fixed). The upgraded modular React app lives in [`ui/`](ui/).

---

## How It Works

```text
Keyboard / WASD / Arrow Buttons / Swipe / Bot AI
                       │
                       ▼
        Shell (useReducer + theme + SFX)
                       │
                       ▼
       Game Engine (reduceMatch / previewMove)
                       │
        ┌──────────────┴──────────────┐
        ▼                             ▼
 Board Renderer                Player Panels
 (10×10 grid, SVG tethers,     (avatars, energy meter,
  gates, ghost previews,        exit pips, tether gauge,
  delta popups, legend)         swap / pass / BOT toggle)
```

---

## Architecture

| Folder | Responsibility |
| :--- | :--- |
| [`ui/src/game/`](ui/src/game) | Pure rules engine, 3 symmetric arenas, `previewMove()`, undo snapshots, stats tracking, BFS-guided `getBestAIMove()`, and unit tests |
| [`ui/src/board/`](ui/src/board) | 10×10 CSS Grid, mathematically centered tokens, animated SVG tethers, open/locked polarity gates, hover previews, delta popups, and legend |
| [`ui/src/players/`](ui/src/players) | Animated robot avatars, energy bar with surplus/low states, exit progress pips (`0/2`–`2/2`), 3-segment tether gauge, polarity pills, and action buttons |
| [`ui/src/shell/`](ui/src/shell) | React entry, Light/Dark CSS variable themes, procedural Web Audio engine (`sound.js`), keyboard/swipe input, move log, rules modal, stats overlay, and SSR tests |
| [`docs/`](docs) | Brand icon (`logo.svg`) and verified live gameplay screenshot (`preview-dark.png`) |

---

## Four-Person Workflow

Each contributor owns one folder. Keep the folder names and export names stable.

| Person | Branch | Files | Responsibility |
| :---: | :--- | :--- | :--- |
| 1 | `feature/game` | `ui/src/game/` | Arenas, transitions, movement, preview, AI, scoring, and rule tests |
| 2 | `feature/board` | `ui/src/board/` | Grid, gates, exits, tokens, SVG tethers, previews, popups, legend, and board CSS |
| 3 | `feature/players` | `ui/src/players/` | Robot panels, stats, exit pips, tether gauge, swap/pass controls, and panel CSS |
| 4 | `feature/shell` | `ui/src/shell/`, `ui/` root files, `README.md` | React entry, light/dark themes, sound synth, layout, input, move log, end modal, rules, tests, and dependencies |

### Module Contract

- The shell owns state via `useReducer(reduceMatch, null, newMatch)`. String actions (`up`, `down`, `left`, `right`, `swap`, `pass`, `reset`) remain fully supported alongside `{ type: 'undo' }`, `{ type: 'level', levelId }`, and `{ type: 'move', dir }`.
- `Board` works with just `players`; `active`, `preview`, `board`, `grid`, `lastEvent`, `over`, and `winner` are optional enhancement props.
- `Player` works with just `player`, zero-based `index`, `active`, and `dispatch`; `winner`, `over`, `isAI`, and `onToggleAI` are optional enhancement props.
- The shell defines shared CSS variables for both light and dark themes. Set `data-team` to `0` or `1` for the corresponding `--team` color.

---

## Contributing

1. Branch from updated `main`.
2. Keep changes scoped to your module folder and preserve the module contract above.
3. Run `bun test` and `bun run build` inside `ui/` before opening a pull request.
