// rubiks-cube-solver-01 entry: for every instance, the shortest solution a two-phase search finds inside a fixed node
// budget (counted, never the clock, so the run is deterministic), verified by replaying it on the cube before it is
// written. The harness reads /input/<id>/cube.txt and takes /output/<id>/solution.txt as "U R2 F' ...".
//
// Local run (from the repository root):
//   MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setFlagsFromString } from 'node:v8';
import { Cube, moveName } from './cube.mjs';
import { initTables, solveQuick } from './solver.mjs';

// V8's incremental marking off before the search allocates its tables, as the house baseline does.
setFlagsFromString('--no-incremental-marking');

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Search nodes per instance: deterministic, and 10 of them fit the 60 s wall with a wide margin. */
const NODES = 50_000_000;
/** Ceiling on the answer's length; every 3x3 state is solvable inside 22 half turns. */
const MAX_LENGTH = 22;

/** A solution `moves` of `cube`, checked by replay; the empty string when the search answers nothing usable. */
function solveOne(cube) {
  const { moves } = solveQuick(cube, { maxLength: MAX_LENGTH, nodes: NODES, first: false });
  if (!moves || moves.length === 0) return '';
  const replay = cube.clone();
  for (const m of moves) replay.turn(m);
  return replay.isSolved() ? moves.map(moveName).join(' ') : '';
}

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  const answer = cube === null ? '' : solveOne(cube);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), answer + '\n');
}
