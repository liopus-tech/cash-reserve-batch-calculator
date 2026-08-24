# `src/` — modular source of truth

**Do not edit `dist/` by hand.** Edit the partials here, then run `node build.js`
from the repo root and commit the regenerated `dist/` file alongside your change.

- `template.html` — the full HTML page with two injection markers:
  `/*__STYLES__*/` (inside `<style>`) and `/*__SCRIPT__*/` (inside `<script>`).
- `styles/` — CSS partials, concatenated in **filename order** (`01-`, `02-`, …).
- `scripts/` — JS partials, concatenated in **filename order** (`00-` … `99-`).
  Together they form one IIFE: `00-iife-header.js` opens it, `99-bootstrap.js`
  closes it.

The numeric prefixes ARE the ordering — keep them. The build is a literal
concatenation, so these files are exact slices of the shipped app; reformatting
them will break the `node build.js --verify` byte-parity check.

See [`../docs/architecture.md`](../docs/architecture.md) for the full module map.
