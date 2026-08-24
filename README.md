# CRBC — Cash Reserve Batch Calculator

A single-file, **fully offline, zero-dependency** web tool that helps someone
break physical stacks of bank notes into strapped bundles of 100, check the
count against an expected figure, and print a clean one-page summary sheet.

The shipped product is one self-contained `.html` file. It makes **no network
requests of any kind**, stores everything locally in the browser, and runs by
double-clicking — no server, no install, no build step for the end user.

This repository keeps that single file **maintainable**: the source is split
into small, labelled modules under [`src/`](src/), and a tiny Node script
reassembles them into the exact shipped file — verified byte-for-byte.

- **Version:** 2.9
- **License:** [Source-available, view-only](LICENSE) — public to read and learn from, not open source
- **Live-style demo:** open [`dist/`](dist) in any modern browser (see below)

> **Disclaimer:** This is an independent, personal project. It is **not
> affiliated with, endorsed by, or connected to any employer, bank, or
> institution**, and it contains no confidential or proprietary information. The
> denominations are generic examples and can be changed in one line of config.

---

## What this project demonstrates

A compact but complete example of shipping a real front-end tool well:

- **Zero-dependency engineering** — the entire app is vanilla HTML/CSS/JS in one
  file. No framework, no runtime packages, works fully offline.
- **A reproducible build from modular source** — `build.js` (Node standard
  library only) assembles ~37 partials into the deliverable, and
  `build.js --verify` asserts the result is **byte-for-byte identical** to the
  committed artifact, so source and build can never silently drift.
- **A property-tested core** — the bundling solver is isolated as its own module
  and fuzz-tested against mathematical invariants (`tools/engine-test.js`,
  200k cases in CI).
- **Accessibility as a requirement** — WCAG 2.1 AA contrast in light and dark,
  visible keyboard focus, full keyboard control, correct page language on the
  EN/FR switch, Windows High Contrast and reduced-motion support.
- **Bilingual UI** (English / French) driven from a single `t()` helper.
- **Continuous integration** — every push builds, verifies parity, and runs the
  fuzz harness (`.github/workflows/ci.yml`).

## Features

- **Bundle Assist** — enter every physical stack once; the tool shows exactly
  which stacks to combine, which to open, and how to peel a single open pile
  across bundles (the fewest stacks opened, easiest to handle).
- **Balance check** — enter an expected count and see Expected / Counted /
  Difference, with the dollar value of any gap. Leave it blank and the tool says
  plainly the balance was *not* checked.
- **Measured one-page print sheet** — the layout is measured and scaled to fill a
  single page and never clip a line, rather than estimated from a row count.
- **Denomination progress strip**, **reserve roll-up totals**, **session logs**
  with retention, **CSV / JSON export + import**, **undo**, and **dark / light /
  compact / comfortable** modes.

## Quick start

You only need [Node.js](https://nodejs.org) (14+) to build; the built file itself
needs nothing.

```bash
# Build the single-file app into dist/
npm run build          # or: node build.js

# Rebuild and confirm it matches the committed dist byte-for-byte
npm run verify         # or: node build.js --verify

# Fuzz-test the bundling engine's invariants
npm test               # or: node tools/engine-test.js
```

To **use** the app, open the file in `dist/` directly in a modern browser
(Chrome, Edge, Firefox). Opening it inside a document *preview pane* (e.g. an
email or chat preview) can block printing and local saving; the app detects this
and shows a warning banner.

## Repository layout

```
crbc/
├── dist/                         Built, ready-to-run application (the deliverable)
│   └── CRBC 2.9 - Cash Reserve Batch Calculator.html
├── src/                          Modular source of truth
│   ├── template.html             HTML shell with /*__STYLES__*/ and /*__SCRIPT__*/ markers
│   ├── styles/                   CSS partials, concatenated in filename order (01-, 02-, …)
│   └── scripts/                  JS partials, concatenated in filename order (00-, 01-, …)
├── tools/engine-test.js          Zero-dep fuzz harness for the bundling solver
├── docs/                         How-to, architecture, bundling rule, verification notes
├── build.js                      Assembles src/ → dist/ (Node stdlib only)
├── package.json                  npm scripts (build / verify / test)
├── CHANGELOG.md · CONTRIBUTING.md · LICENSE
```

## How the build works

`src/template.html` is the full HTML page with two placeholder markers,
`/*__STYLES__*/` (inside the single `<style>`) and `/*__SCRIPT__*/` (inside the
single `<script>`). `build.js` concatenates every file in `src/styles/` (sorted)
into the first and every file in `src/scripts/` (sorted) into the second. Numeric
filename prefixes define the order. The concatenation is literal (`split`/`join`,
never `String.replace`, so `$` sequences in the code are never reinterpreted), so
the output is deterministic and reproducible — and CI proves it stays that way.

## The bundling rule

1. **Whole-stack 100s are made first**, with nothing opened.
2. Then the **biggest** stack is opened and *spread across bundles*: each bundle
   is topped with whole stacks and a little is peeled off that same open pile.
   The same pile keeps being peeled across bundles until it is used up, then the
   next biggest stack is opened.
3. "Stacks opened" counts only fresh strapped stacks torn open.

This favours the way people actually handle cash (fewest stacks opened, easiest
to manage) over strictly minimal mathematical breaks. See
[`docs/bundling-rule.md`](docs/bundling-rule.md).

## Building it yourself

Edit files under `src/`, then rebuild and verify:

```bash
npm run build && npm run check
```

The regenerated `dist/` file must always match its `src/`. See the
[build & maintainer notes](CONTRIBUTING.md) for how the project is structured.
(Note: this is a view-only project — see [License](#license) — so outside
contributions aren't being accepted, but you're welcome to read and learn.)

## License

**Source-available, view-only.** This code is published publicly so it can be
read, studied, and evaluated, but it is **not open source**: copying, modifying,
redistributing, or reusing it in other projects is not permitted without written
permission. See [LICENSE](LICENSE) for the exact terms.
