# Architecture

CRBC is intentionally simple: **one HTML file, no dependencies, no server, no
network.** The repository only adds a thin build layer so that single file can be
maintained as small modules.

## Build pipeline

```
src/styles/*.css  ─┐
                   ├─►  build.js  ─►  dist/CRBC 2.9 … .html   (the deliverable)
src/scripts/*.js  ─┤       ▲
                   │       │ injects into
src/template.html ─┘   /*__STYLES__*/ and /*__SCRIPT__*/ markers
```

- `build.js` reads `src/template.html`, concatenates every file in
  `src/styles/` (sorted) into the `/*__STYLES__*/` marker and every file in
  `src/scripts/` (sorted) into `/*__SCRIPT__*/`.
- Concatenation is literal (`split`/`join`) so `$` sequences in the code are
  never reinterpreted, and the output is fully deterministic.
- `build.js --verify` rebuilds and asserts equality with the committed `dist/`
  file. CI runs this on every push, so the modular source can never drift from
  the shipped artifact.

## Runtime shape

The whole app is a single IIFE (`00-iife-header.js` … `99-bootstrap.js`) with a
small immutable state object `S` persisted to `localStorage` under `crbc_v2_9`
(falling back through older keys for migration). There is no framework and no DOM
library beyond a one-line `$ = id => document.getElementById(id)` helper.

### JavaScript modules (`src/scripts/`)

| File | Responsibility |
| --- | --- |
| `00-iife-header.js` | Opens the IIFE + change summary |
| `01-config.js` | Version, denomination table `B`, constants, state `S` |
| `02-icons.js` | Inline SVG icon set (no emoji) |
| `03-helpers.js` | Escaping, i18n `t()`, number/money formatting |
| `04-storage.js` | Load/save, storage probe, warning banners |
| `05-parser.js` | Strict input parser + auto-space typing aid |
| **`06-engine.js`** | **Bundling solver — byte-identical since 2.7. Do not touch lightly.** |
| `07-reserve.js` | Roll-up across all locked denominations |
| `08-render.js` | Bundle Assist output + balance block |
| `09-cards-strip.js` | Hero stat cards + denomination progress strip |
| `10-print.js` | Measured one-page print sheet |
| `11-undo.js` | Undo bar / snapshots |
| `12-locked-rows.js` | Locked answers table + lock action |
| `13-logs.js` | Session logs, retention, purge |
| `14-export-import.js` | CSV / JSON export, sanitised import |
| `15-input.js` | Input handling, denomination stepping |
| `16-shortcuts.js` | Keyboard shortcuts dialog |
| `17-labels-view.js` | i18n labels, theme/density/tab view |
| `18-init.js` | Wiring and initialisation |
| `99-bootstrap.js` | `DOMContentLoaded` + closes the IIFE |

### CSS modules (`src/styles/`)

Design tokens first (`01-tokens.css`: four radii, three elevations, one spacing
scale, semantic colour triples, light + dark), then base, then one file per UI
region (header, banners, cards, strip, tabs, controls, readback, buttons, tiles,
balance, bundles, tables, toast, modal), and finally the print sheet.

## Constraints (do not break)

- **Offline & dependency-free.** No CDN, no `fetch`, no external fonts.
- **Single-file deliverable.** The build must always collapse to one `.html`.
- **Privacy.** Only denominations and counts are stored — never operator names.
- **Accessibility.** WCAG 2.1 AA contrast, visible focus, correct page language
  on EN/FR switch, High Contrast + reduced-motion support.
