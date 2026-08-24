# The bundling rule

CRBC's solver deliberately prioritises **how operators actually work** over
strictly minimal mathematical breaks. The goal is: open the fewest fresh stacks,
and keep the handling simple.

## The rule (unchanged since 2.6)

1. **Make whole-stack 100s first.** Combine whole, unopened stacks into exact
   bundles of 100 wherever possible. Nothing is opened for these.
2. **Keep one open pile at a time.** Open the *biggest* remaining stack. Finish
   each bundle by topping it with whole stacks (biggest first, as many as fit)
   and peeling the small remainder off that same open pile.
3. **Keep peeling the same pile** across successive bundles until it is used up,
   **then** open the next biggest stack.
4. A **"stack opened" (break)** is counted only when a fresh strapped stack is
   torn open. Peeling more off the pile you already hold is free.

## Why this rule (not strict minimisation)

A purely optimal algorithm might open several stacks a little bit each to
minimise total leftover. On the counting table that means juggling many
half-open piles at once, which is error-prone. Spreading a *single* open pile
across consecutive bundles keeps exactly one loose pile in play, which matches
operator habit and is easier to audit.

## Invariants (guaranteed for every input)

These hold for all inputs and are checked by `tools/engine-test.js`:

- **Conservation:** the sum of the input stacks equals the reported total.
- **Bundle count:** `clean + chain === floor(total / 100)`.
- **Remainder:** `remSum === total % 100`, and `remSum < 100`.
- **Every bundle sums to exactly 100.**

## Where it lives

The entire rule is implemented in [`src/scripts/06-engine.js`](../src/scripts/06-engine.js)
(`buildStacks`, `subsetExactly`, `sortDesc`, `poolSum`, `solve`). This module is
**byte-identical to 2.7 and 2.8** and has no DOM or I/O dependencies, which is
why it can be fuzz-tested in isolation. Verified over 36,000+ cases with zero
invariant failures — do not change it without re-running `npm test`.
