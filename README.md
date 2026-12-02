# Two-phase 3x3x3 solver (make.fun bounty entry)

Entry for make.fun's **Build the best Rubik's Cube solver, 29 November 2026**
(<https://make.fun/bounty/rubiks-cube-solver-01-run-20261129>).

For each instance in `/input/<id>/cube.txt` (Kociemba facelets) it writes
`/output/<id>/solution.txt`: the shortest solution a two-phase search finds
inside a fixed node budget, as space-separated half-turn-metric moves.

## How it works

1. **Coordinates and tables** (`solver.mjs`): twist 2187, flip 2048, slice 495,
   corner/edge permutations 40320 each, and the phase-2 merge; three pruning
   tables built breadth-first at start-up (about 1.5 s, no table ships in the
   repository).
2. **Phase 1**: reach the subgroup `<U, D, R2, F2, L2, B2>` by iterative
   deepening on the phase-1 depth, in the classic d1-major order.
3. **Phase 2**: for every phase-1 sequence, solve inside that subgroup with
   its own iterative deepening, keeping the total below the best length found
   so far — so every improvement shortens the answer, and the search stops
   when its node budget is gone.
4. **Verification**: each answer is replayed on the cube before it is written;
   an answer that does not solve the cube is replaced by an empty one instead
   of a wrong one.

The budget is counted in search nodes, never in clock time, so two runs write
byte-identical output (`60_000_000` nodes per instance: about 28 s natively and
26.8 s inside the grading sandbox, 45% of the 60 s wall budget).

## Layout

| file | role |
| --- | --- |
| `main.ts` | driver: read cubes, solve, verify, write answers |
| `solver.mjs` | coordinates, move and pruning tables, two-phase search |
| `cube.mjs` | cubie model and facelet parsing (cubejs port, MIT) |
| `NOTICE` | third-party notice for cubejs 1.3.2 |

## Run locally

```sh
MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22.18 or later runs `main.ts` as it is.

## Score on the practice instance

`passed: 1`, 10/10 answered, **670 078 / 1 000 000** at 60M nodes and 662 198 at
30M (practice keys L=16-18, par = L-2), both measured with this kit's own scorer. The house baseline (cubejs two-phase at its first solution of at
most 22 moves) scores 564 967 on the same instance, measured with this kit's
own scorer.

## License

MIT (see `LICENSE`); `cube.mjs` and the search structure in `solver.mjs` are
ported from cubejs 1.3.2 (MIT, see `NOTICE`).
