# Build & maintainer notes

> **Note on contributions:** This project is **source-available, view-only** (see
> [LICENSE](LICENSE)) — it is published to read and learn from, and outside
> contributions are not being accepted at this time. These notes document how the
> project is built and maintained, for anyone studying the repository.

CRBC ships as **one self-contained HTML file** that must keep working fully
offline, by double-click, with no dependencies. Everything here protects that
guarantee.

## Golden rules

1. **Never hand-edit `dist/`.** It is generated. Edit `src/`, then rebuild.
2. **`src/` and `dist/` must always match.** Commit the regenerated `dist/` file
   in the same commit as your `src/` change. CI enforces this with
   `node build.js --verify`.
3. **Do not modify `src/scripts/06-engine.js` casually.** It is the bundling
   solver, byte-identical since 2.7 and verified over 36,000+ cases. If you must
   change it, re-run `npm test` (and ideally `npm run test:long`) and document
   why in the PR and CHANGELOG.
4. **Keep it offline and dependency-free.** No CDN links, no `fetch`, no npm
   runtime dependencies, no external fonts. Everything ships inside the file.
5. **Preserve the finalized visuals and button layout.** Functionality-only
   changes unless a visual change is explicitly requested.

## Workflow

```bash
# 1. Edit the relevant module under src/styles/ or src/scripts/
# 2. Rebuild the single-file app
npm run build
# 3. Verify src/dist parity AND engine invariants
npm run check
# 4. Manually open dist/ in Edge/Chrome and smoke-test:
#    entry → Start → Lock → Print (one page) → theme/lang/density toggles
```

## Adding a denomination

Add one row to the `B` array in `src/scripts/01-config.js`:

```js
['CODE', 'English name', 'Nom français', valueInDollars]
```

Everything else (dropdown, strip pills, totals, print sheet) derives from it.

## Module map

CSS partials (`src/styles/`) and JS partials (`src/scripts/`) are concatenated in
filename order. The numeric prefixes ARE the ordering — keep them. The JS is a
single IIFE: `00-iife-header.js` opens it, `99-bootstrap.js` closes it, and the
numbered files in between are the app's labelled sections (config, icons,
helpers, storage, parser, engine, reserve, render, cards/strip, print, undo,
locked-rows, logs, export/import, input, shortcuts, labels/view, init).

## Commit / PR checklist

- [ ] Edited only `src/` (plus regenerated `dist/`)
- [ ] `npm run check` passes
- [ ] Opened the built file and smoke-tested the core flow and printing
- [ ] Updated `CHANGELOG.md` if behaviour or appearance changed
- [ ] No new network calls, dependencies, or external assets
