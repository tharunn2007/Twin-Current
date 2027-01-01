<div align="center">

# ⚡ Twin Current

### A local two-player &amp; vs-Bot synchronized magnetic grid puzzle

Move **two linked tokens** across a polarized **10×10 energy grid**, thread matching **`P+` / `P−`** gates, manage your tether and energy budget, and race to lock both tokens onto your exits first.

<p>
  <img alt="React 19" src="https://img.shields.io/badge/React-19.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=000" />
  <img alt="Bun 1.4.5" src="https://img.shields.io/badge/Bun-1.4.5-FBF0DF?style=for-the-badge&logo=bun&logoColor=000" />
  <img alt="Arenas" src="https://img.shields.io/badge/Arenas-3-ffcf42?style=for-the-badge" />
  <img alt="Themes" src="https://img.shields.io/badge/Themes-Light%20%26%20Dark-b894ff?style=for-the-badge" />
  <img alt="Audio" src="https://img.shields.io/badge/SFX-Web%20Audio%20Synth-2563eb?style=for-the-badge" />
  <img alt="Tests" src="https://img.shields.io/badge/Tests-12%20Passing-16a34a?style=for-the-badge" />
</p>

<p>
  <a href="#-highlights">Highlights</a> •
  <a href="#-how-to-play">How to Play</a> •
  <a href="#-arenas">Arenas</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-four-person-workflow">Team Workflow</a>
</p>

</div>

---

## ✨ Highlights

<table>
  <tr>
    <td width="50%">
      <strong>🎯 Pixel-Exact Board &amp; Smooth Motion</strong><br />
      Mathematically centered tokens and SVG tethers (<code>0px</code> drift at any viewport size), spring-eased slides, active-turn halos, bottom-right polarity pips, <code>A–J</code> / <code>1–10</code> coordinates, and a crisp board legend.
    </td>
    <td width="50%">
      <strong>👁️ Live Move Preview</strong><br />
      Every arrow button shows its exact energy delta (<code>+2</code>, <code>−3</code>, <code>0</code>, or <code>✕</code> blocked). Hover or focus a direction to render ghost landing rings, preview tethers, and per-tile deltas before committing.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>🤖 Optional Bot AI</strong><br />
      Flip <strong>vs Bot</strong> in the header or on Player 2's card to play solo against a BFS-guided tactical opponent that evaluates shortest paths, polarity swaps, tether span, and energy efficiency.
    </td>
    <td width="50%">
      <strong>🌓 Light &amp; Dark Lab Themes</strong><br />
      Switch instantly between the tactile neo-brutalist paper theme and the high-contrast dark blueprint lab theme—automatically persisted in <code>localStorage</code> with reduced-motion support.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>🔊 Layered Web Audio SFX</strong><br />
      Zero-dependency procedural synthesizer with dynamics compression, subtle stereo room reverb, energy-scaled chimes, drain pulses, polarity coil sweeps, exit latch snaps, blocked feedback, and victory fanfare.
    </td>
    <td width="50%">
      <strong>↩️ Undo, Move Log &amp; Stats Modal</strong><br />
      Rewind any move or swap (<code>Z</code> / <code>Ctrl+Z</code>), track turns in a compact live log, swipe on touch devices, and celebrate wins with a side-by-side match stats overlay plus <em>Rematch</em> &amp; <em>Next Arena</em>.
    </td>
  </tr>
</table>

---

## 🎮 How to Play

Twin Current is played on a **10×10 magnetic grid** by two players on one device (or solo using **vs Bot** for Player 2). Each player controls a linked pair of tokens (**`A`** and **`B`**) starting at the top corners with **25 energy**:

| Player | Starting Tokens | Starting Polarity | Target Exits | Color |
| :---: | :---: | :---: | :---: | :---: |
| **Player 1** | `A1` / `C1` | `+ Positive` | `EXIT 1` (`H10` / `J10`) | 🟡 Yellow |
| **Player 2** | `H1` / `J1` | `− Negative` | `EXIT 2` (`A10` / `C10`) | 🟣 Lavender |

### 🏆 Objective
Be the first player to move **both** of your linked tokens (**`A`** and **`B`**) onto your two matching numbered exits (**in either order**) to win.

### 🔄 On Your Turn
Act using **Arrow Keys**, **`WASD`**, the **on-screen arrow buttons**, or by **swiping directly on the board**:

1. **Move** *(ends your turn)* — Shifts both **A** and **B** one square together. Hover/focus an arrow button first to preview landing positions and energy deltas.
2. **Swap polarity** *(keeps your turn · costs `3` energy)* — Flips your polarity between **`+ Positive`** and **`− Negative`** to unlock matching gates.
3. **Pass** *(ends your turn)* — Skip your move without spending energy.

### 📋 Core Rules

| Symbol | Meaning | Rule |
| :---: | :--- | :--- |
| **`+N`** *(Green)* | Energy gain tile | Adds `+N` energy when a token **enters** it |
| **`−N`** *(Coral)* | Energy drain tile | Subtracts `N` energy when entered (cannot drop below `0`) |
| **`P+`** *(Blue)* | Positive gate | Open only to **`+ Positive`** tokens; hatched `✕` when locked |
| **`P−`** *(Coral)* | Negative gate | Open only to **`− Negative`** tokens; hatched `✕` when locked |
| **Wall / Edge** | Impassable block | Stops only the blocked token; its partner can still slide |
| **Tether** | Dashed link | Manhattan distance `\|x₁ − x₂\| + \|y₁ − y₂\|` cannot exceed **`3`** |
| **Draw** | Mutual zero | If both players end a turn at **`0` energy**, the match is a draw |

> **Tip:** Only tiles a token *actually enters* count toward energy—if one token stops against a wall or locked gate, it contributes `0`.

### ⌨️ Controls & Shortcuts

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

## 🗺️ Arenas

Switch arenas anytime from the top bar without losing your theme or sound preferences:

| Arena | Difficulty | Tactical Style |
| :--- | :---: | :--- |
| **Twin Circuit** *(default)* | `Classic` | Original symmetric polarity quadrants with wide central crossing lanes |
| **Polarity Bridge** | `Tactical` | Dual airlock bridges divide the grid—time every polarity swap |
| **Core Vault** | `Expert` | High-yield central reactor flanked by tight walls and mirrored gates |

---

## 🚀 Quick Start

Requires [Bun](https://bun.sh/) *(tested with `1.4.5`)*. From the repository root:

```sh
cd ui
bun install --frozen-lockfile
bun run dev
```

Open the local URL Bun prints in your browser.

```sh
bun test        # Run game engine & SSR integration tests
bun run build   # Build production static bundle into ui/dist/
```

<details>
<summary><strong>Legacy standalone prototype</strong></summary>

The original single-file dark neon prototype remains in [`twin-current-v3.html`](twin-current-v3.html) (with its duplicated `<head>`/`<body>` paste bug cleaned up). The upgraded modular React app lives in [`ui/`](ui/).

</details>

---

## 🏗️ Architecture

Twin Current keeps a clean, unidirectional React architecture with **zero extra runtime dependencies** beyond React 19:

```mermaid
flowchart LR
  Shell["shell/ (App, theme, sound)"] -->|dispatch actions| Game["game/ (level, match, AI)"]
  Game -->|match state & previews| Shell
  Shell -->|players, preview, lastEvent| Board["board/ (grid, SVG tethers, popups)"]
  Shell -->|player, active, stats| Players["players/ (avatars, gauges, actions)"]
```

- **`ui/src/game/`** — Pure rules engine, 3 symmetric arenas, `previewMove()`, undo snapshots, stats tracking, and BFS-guided `getBestAIMove()`.
- **`ui/src/board/`** — Responsive 10×10 CSS Grid, mathematically centered tokens, animated SVG tethers, open/locked polarity gates, hover ghost previews, floating delta popups, and legend.
- **`ui/src/players/`** — Animated robot avatars, energy bar with surplus/low warnings, exit progress pips (`0/2`–`2/2`), 3-segment tether gauge, polarity pills, and swap/pass buttons.
- **`ui/src/shell/`** — `useReducer` state shell, Light/Dark CSS variable themes, procedural Web Audio synth (`sound.js`), keyboard/swipe input, arena switcher, move log, rules modal, and victory stats overlay.

---

## 👥 Four-Person Workflow

Each contributor owns one folder. Keep the folder names and export names stable.

| Person | Branch | Files | Responsibility |
| :---: | :--- | :--- | :--- |
| **1** | `feature/game` | `ui/src/game/` | Arenas, transitions, movement, preview, AI, scoring, and rule tests |
| **2** | `feature/board` | `ui/src/board/` | Grid, gates, exits, tokens, SVG tethers, previews, popups, legend, and board CSS |
| **3** | `feature/players` | `ui/src/players/` | Robot panels, stats, exit pips, tether gauge, swap/pass controls, and panel CSS |
| **4** | `feature/shell` | `ui/src/shell/`, `ui/` root files, `README.md` | React entry, light/dark themes, sound synth, layout, input, move log, end modal, rules, integration tests, and dependencies |

### Module Contract

- The shell owns state via `useReducer(reduceMatch, null, newMatch)`. String actions (`up`, `down`, `left`, `right`, `swap`, `pass`, `reset`) remain fully supported alongside `{ type: 'undo' }`, `{ type: 'level', levelId }`, and `{ type: 'move', dir }`.
- `Board` works with just `players`; `active`, `preview`, `board`, `grid`, `lastEvent`, `over`, and `winner` are optional enhancement props.
- `Player` works with just `player`, zero-based `index`, `active`, and `dispatch`; `winner`, `over`, `isAI`, and `onToggleAI` are optional enhancement props.
- The shell defines shared CSS variables for both light and dark themes. Set `data-team` to `0` or `1` for the corresponding `--team` color.

---

<div align="center">

Made with ⚡ by the **Twin Current** team

</div>
