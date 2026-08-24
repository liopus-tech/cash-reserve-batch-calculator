#!/usr/bin/env node
/*
 * Engine invariant harness — zero dependencies.
 *
 * Loads ONLY src/scripts/06-engine.js (the bundling solver, which the app
 * ships byte-identical from 2.7) in isolation and fuzz-tests the invariants
 * the app relies on. This is possible precisely because the engine is its own
 * module: no DOM, no globals, no I/O.
 *
 *   node tools/engine-test.js [cases]
 *
 * Invariants asserted for every case:
 *   1. Conservation:  sum(input) === total
 *   2. Bundle count:  clean + chain === floor(total / 100)
 *   3. Remainder:     remSum === total % 100
 *   4. Every bundle sums to exactly 100
 *   5. Remainder pieces sum to remSum, and remSum < 100
 */
'use strict';
const fs = require('fs');
const path = require('path');

const engineSrc = fs.readFileSync(
  path.join(__dirname, '..', 'src', 'scripts', '06-engine.js'), 'utf8');

// Expose the solver without any surrounding app scaffolding.
const factory = new Function(engineSrc + '\n;return { solve, buildStacks };');
const { solve } = factory();

function bundleSum(b) {
  // clean bundles are arrays of {val}; chain bundles are {items:[{val|take}]}
  if (Array.isArray(b)) return b.reduce((a, s) => a + s.val, 0);
  return b.items.reduce((a, it) => a + (it.type === 'whole' ? it.val : it.take), 0);
}

function check(values) {
  const inputSum = values.reduce((a, v) => a + Math.max(0, Math.floor(v)), 0);
  const r = solve(values);

  if (r.total !== inputSum)
    throw new Error(`conservation: ${r.total} !== ${inputSum}`);
  if (r.clean.length + r.chain.length !== Math.floor(r.total / 100))
    throw new Error(`bundle count: ${r.clean.length + r.chain.length} !== floor(${r.total}/100)`);
  if (r.remSum !== r.total % 100)
    throw new Error(`remainder: ${r.remSum} !== ${r.total % 100}`);

  for (const b of r.clean)
    if (bundleSum(b) !== 100) throw new Error(`clean bundle != 100 (${bundleSum(b)})`);
  for (const b of r.chain)
    if (bundleSum(b) !== 100) throw new Error(`chain bundle != 100 (${bundleSum(b)})`);

  const remSum = r.remainder.reduce((a, x) => a + x.val, 0);
  if (remSum !== r.remSum) throw new Error(`remainder pieces ${remSum} !== ${r.remSum}`);
  if (r.remSum >= 100) throw new Error(`remainder not reduced: ${r.remSum}`);
}

const N = parseInt(process.argv[2], 10) || 20000;
let cases = 0;

// Deterministic PRNG so failures are reproducible.
let seed = 0x1234abcd;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);

// Edge cases first.
[[], [100], [1], [99], [100, 100, 100], [50, 50], [1, 1, 1], [99, 1],
 [37, 63, 100, 5], Array(20).fill(100), Array(50).fill(7)].forEach(v => { check(v); cases++; });

// Randomised stacks of 1..100, counts 0..40.
for (let i = 0; i < N; i++) {
  const n = Math.floor(rnd() * 40);
  const v = Array.from({ length: n }, () => 1 + Math.floor(rnd() * 100));
  check(v);
  cases++;
}

console.log(`ENGINE OK: ${cases} cases, all invariants hold.`);
