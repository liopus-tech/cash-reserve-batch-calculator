# Verification

CRBC treats correctness as auditable, not assumed. Three layers guard it.

## 1. Build integrity (`src` ⇄ `dist`)

The modular `src/` is a faithful decomposition of the shipped file. The current
`dist/` artifact was produced by `build.js` and confirmed **byte-for-byte
identical** to the original single-file 2.9 application (same SHA-256). CI runs:

```bash
node build.js --verify
```

on every push. If anyone edits `src/` without regenerating `dist/` (or vice
versa), this fails, so the two can never silently diverge.

## 2. Engine invariants

The bundling solver is exercised by a zero-dependency fuzz harness:

```bash
node tools/engine-test.js 200000
```

For every case it asserts conservation, bundle count = `floor(total/100)`,
remainder = `total % 100` (and `< 100`), and that every emitted bundle sums to
exactly 100. The engine is byte-identical to 2.7, which itself was validated over
**36,000+ fuzz cases** with zero failures.

## 3. In-app self-test

The app performs a live self-check on the balance panel and print sheet:

```
bundleCount × 100 + remainder  ==  total bills
```

shown as an explicit ✓ / ⚠ so an operator can see the arithmetic reconcile on
screen and on the printed audit sheet.

## Release verification recorded for 2.9

- Bundling engine byte-for-byte identical to 2.7, re-tested over 36,000+ cases.
- 206 automated tests (139 regression + 67 new).
- All theme × language × density combinations exercised.
- All 100+ colour pairs verified against WCAG 2.1 AA (light and dark).
- Print fit verified in a real browser across 16 layouts (1–80 stacks, EN/FR):
  none overflow a page, none clip a line.

## Reproducing locally

```bash
npm run check          # verify src/dist parity + engine invariants
npm run test:long      # 200,000 fuzz cases
```

Then open `dist/CRBC 2.9 - Cash Reserve Batch Calculator.html` in Edge or
Chrome and smoke-test: entry → Start → Lock → Print (must be one page) →
toggle theme / language / density.
