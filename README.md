# ⚡ Twin Current

**Twin Current** is a competitive multi-agent grid puzzle where players guide two synchronized tokens to their respective exits while minimizing total energy consumption. 

Designed as an interactive test bed for algorithm analysis, this project solves the exact same 4D joint state space using **five foundational algorithmic paradigms**—allowing direct side-by-side bench marking of execution time, memory overhead, and energy optimality.

---

## Game Rules & Mechanics
* **The Grid:** An \(N \times M\) board containing open floor tiles, impassable walls, high-resistance terrain (extra energy cost), and two distinct exit portals (\(E_1, E_2\)).
* **Joint Movement:** Two tokens, \(T_1\) and \(T_2\), navigate the grid simultaneously. A single step moves one or both tokens to adjacent valid cells.
* **Collision Constraints:** Tokens cannot walk through walls, move out of bounds, or occupy the same cell at the same time (\(T_1 \neq T_2\)).
* **Energy Cost:** Every move consumes energy based on terrain weights. The objective is to reach the goal state \((E_1, E_2)\) with the **lowest cumulative energy**.

---

## 🧠 Algorithmic Paradigms Implemented

The solver models the board as a combined state tuple \((x_1, y_1, x_2, y_2)\) and compares five distinct strategies:

| Paradigm | Strategy | Guarantees Optimal Energy? | Primary Trade-off |
| :--- | :--- | :---: | :--- |
| **1. Backtracking** | Exhaustive depth-first exploration with state undo on collisions or dead ends. | Yes (if exhaustive) | Exponential time complexity; revisits identical board states. |
| **2. Branch & Bound** | Tracks `best_energy` found so far and prunes any branch whose `current_cost + lower_bound >= best_energy`. | ✅ Yes | Dramatically reduces search tree size using an admissible heuristic. |
| **3. Dynamic Programming** | Memoizes minimum energy to reach each joint state \((x_1, y_1, x_2, y_2)\) to eliminate overlapping subproblems. | ✅ Yes | Trades \(O(N^2 M^2)\) memory to avoid redundant path recalculations. |
| **4. Greedy Graph Search** | Uses a priority queue ordered strictly by heuristic distance \(h(s)\) to expand the closest-looking state first. | ✅ Yes | Blazingly fast, but can get trapped in local optima around obstacles. |
| **5. Divide & Conquer** | Solves independent single-token shortest paths first, partitioning the grid before resolving token collisions. | ✅ Yes | Scales to massive grids; requires local conflict resolution when paths cross. |

---

## 📊 Benchmarking Metrics

When running a grid puzzle across all five solvers, Twin Current logs:
1. **Total Energy Consumed:** Verifies whether the solver found the true minimum-cost path.
2. **States Expanded:** Measures raw computational work and pruning efficiency.
3. **Execution Time (ms):** Tracks real-world runtime performance.
4. **Peak Memory:** Captures recursion stack depth and DP/visited table size.

---

## 🚀 Getting Started

### Prerequisites
* Python 3.9+ *(or update with your project's language/compiler)*

### Installation & Usage
```bash
# Clone the repository
git clone https://github.com
cd twin-current

# Run the solver benchmark on a sample grid
python main.py --map levels/level_01.txt --algo all
```

---

## 🗂️ Project Structure
```text
twin-current/
├── levels/              # Grid definitions, terrain weights, and start/exit coordinates
├── solvers/
│   ├── backtracking.py
│   ├── branch_bound.py
│   ├── dp_solver.py
│   ├── greedy.py
│   └── divide_conquer.py
├── core/
│   ├── board.py         # Grid parsing and collision validation
│   └── heuristics.py    # Manhattan & single-agent lower-bound estimators
└── main.py              # CLI runner and performance comparison table
```
