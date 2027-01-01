# Twin Current

A local two-player magnetic grid puzzle built with React and Bun. The original standalone game remains in `twin-current-v3.html`. The redesigned game lives in `ui/`.

## Run the game

Install [Bun](https://bun.sh/) (tested with 1.4.5), then run these commands from the repository root.

```sh
cd ui
bun install --frozen-lockfile
bun run dev
```

Open the address Bun prints. Run `bun test` for game and rendering tests and `bun run build` to generate the static site in `ui/dist/`.

## Rules

Use arrow keys, WASD or the on-screen arrows. First to get both linked tokens to their own numbered exits wins. A move or pass ends your turn. Swapping polarity costs 3 energy and keeps your turn.

- Each player starts with 25 energy. Only entered tiles apply their signed values. A move cannot take energy below zero.
- Walls, edges and gates of the wrong polarity stop individual tokens. Tokens cannot overlap. The sum of horizontal and vertical separation cannot exceed three squares.
- If both players end a turn at zero energy, the game ends in a draw.

## Four-person workflow

Each contributor owns one folder. Keep the folder names and export names stable.

| Person | Branch | Files | Responsibility |
| --- | --- | --- | --- |
| 1 | feature/game | ui/src/game/ | Level, transitions, movement, scoring and rule tests |
| 2 | feature/board | ui/src/board/ | Grid, gates, exits, tokens, SVG tethers and board CSS |
| 3 | feature/players | ui/src/players/ | Robot panels, stats, swap and pass controls and panel CSS |
| 4 | feature/shell | ui/src/shell/, ui root files and README.md | React entry, shared theme, layout, keyboard and touch input, rules, integration tests and dependencies |

### First delivery

Start each branch from the same original main commit (`9813fa3`). From a clean clone, switch to your branch and extract only your assigned ZIP at the repository root. For example, person 2 runs the following commands with the ZIP in Downloads.

```sh
git switch -c feature/board 9813fa3
unzip ~/Downloads/2-board.zip
git add ui/src/board
git diff --cached --stat
git commit -m "Render the magnetic grid and linked tokens"
git push -u origin feature/board
```

Substitute your branch, ZIP, paths and commit message. Person 4 stages `README.md ui/.gitignore ui/bun.lock ui/index.html ui/package.json ui/src/shell`. Never stage node_modules or dist.

Open a pull request for each branch. Merge game, board and players before shell. The app needs all four parts to run. Test the combined branches before merging the final PR. If main requires passing builds on every PR, target a shared integration branch and merge that branch into main after testing all four parts together.

For later changes, branch from updated main and skip ZIP extraction. Keep shared dependency and theme changes coordinated with person 4.

### Module contract

- The shell owns state via `useReducer(reduceMatch, null, newMatch)`. Actions are `up`, `down`, `left`, `right`, `swap`, `pass` and `reset`.
- Board receives `players`. Player receives `player`, zero-based `index`, `active` and `dispatch`. Components read state without modifying it.
- The shell defines shared CSS variables. Set `data-team` to 0 or 1 for the corresponding `--team` color.
