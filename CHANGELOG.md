# Changelog

All notable changes to CRBC. This project uses the app's own version numbers.

## [2.9.0] — 2026-08-17

Presentation and ergonomics release. **No calculation logic changed** — the
bundling engine is byte-for-byte identical to 2.7 and 2.8.

### Added
- **Denomination progress strip**: pills for all eight denominations (grey = not
  done, blue = current, green = locked & balanced, red = locked but out of
  balance), a progress bar, and a `3 / 8` counter. Click a pill to jump.
- **Compact / Comfortable** density control (replaces the old Desktop / Laptop /
  Mobile width buttons; width is now handled responsively).
- Keyboard shortcuts + a "Shortcuts" dialog: `Ctrl+Enter` lock, `Alt+↑/↓`
  denomination nav, `←/→` tab nav, `Ctrl+P` print, `Esc` dismiss.

### Changed
- Visual system rebuilt on design tokens (4 radii, 3 elevations, one spacing
  scale, semantic colour triples). Colour is used as a signal on the data, not
  as page decoration. All 100+ colour pairs re-verified against WCAG 2.1 AA in
  both themes.
- All emoji replaced with inline SVG icons for consistent rendering and correct
  screen-reader behaviour.

### Fixed
- **Print sheet is now measured, not estimated.** 2.7/2.8 guessed text size from
  a row count, often leaving half the page blank or (on long reserves) spilling
  to a second page. 2.9 measures the sheet and binary-searches both text size
  and column count to fill one page (239–253 mm of the 261 mm printable area).
  It also refuses any layout that would clip a bundle line.

### Verification
- Engine re-tested over 36,000+ fuzz cases with zero invariant failures.
- 206 automated tests (139 regression + 67 new).
- Print fit verified in a real browser across 16 layouts (1–80 stacks, EN/FR).

---

## Public repository packaging — 2026-08-24

- Introduced a modular `src/` layout, a zero-dependency Node `build.js`, and
  `tools/engine-test.js`. The build is verified so the assembled `dist/` file
  always matches the source byte-for-byte.
- Published publicly under a source-available, view-only license (readable and
  learnable, but not open source). Renamed the app to **Cash Reserve Batch
  Calculator** (display strings only) to describe it generically; no calculation
  logic changed.

## Earlier versions

See prior release notes. Storage key is `crbc_v2_9`, with automatic migration
from `crbc_v2_8` back through `crbc_v2_0`.
