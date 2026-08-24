#!/usr/bin/env node
/*
 * CRBC build — assembles the modular src/ partials into the single-file,
 * offline, zero-dependency application in dist/.
 *
 * There are NO npm dependencies. This uses only the Node standard library so
 * it runs on a locked-down machine with nothing installed.
 *
 *   node build.js            # build dist/<app>.html from src/
 *   node build.js --verify   # build, then assert it matches the committed dist
 *
 * How it works: src/template.html contains two markers, /*__STYLES__*​/ and
 * /*__SCRIPT__*​/. Every file in src/styles/ (sorted) is concatenated into the
 * first; every file in src/scripts/ (sorted) into the second. Numeric filename
 * prefixes (01-, 02-, ...) define the order, so the assembled CSS and JS come
 * out in exactly the authored sequence.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT     = __dirname;
const SRC      = path.join(ROOT, 'src');
const STYLES   = path.join(SRC, 'styles');
const SCRIPTS  = path.join(SRC, 'scripts');
const DIST     = path.join(ROOT, 'dist');
const OUT_NAME = 'CRBC 2.9 - Cash Reserve Batch Calculator.html';
const OUT      = path.join(DIST, OUT_NAME);

function concatDir(dir) {
  const files = fs.readdirSync(dir).filter(f => !f.startsWith('.')).sort();
  return files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('');
}

function build() {
  const template = fs.readFileSync(path.join(SRC, 'template.html'), 'utf8');
  const css = concatDir(STYLES);
  const js  = concatDir(SCRIPTS);

  if (!template.includes('/*__STYLES__*/')) throw new Error('template missing /*__STYLES__*/ marker');
  if (!template.includes('/*__SCRIPT__*/')) throw new Error('template missing /*__SCRIPT__*/ marker');

  // NB: use split/join, NOT String.replace — the replacement text contains
  // "$" sequences (e.g. '$'+num(...)) that replace() would treat as special
  // patterns ($&, $', $`), silently corrupting the output. join() is literal.
  const html = template
    .split('/*__STYLES__*/').join(css)
    .split('/*__SCRIPT__*/').join(js);

  fs.mkdirSync(DIST, { recursive: true });
  return html;
}

const verify = process.argv.includes('--verify');
const html = build();

if (verify) {
  let existing = null;
  try { existing = fs.readFileSync(OUT, 'utf8'); } catch (_) {}
  if (existing === null) {
    console.error('VERIFY FAIL: dist artifact does not exist yet. Run `node build.js` first.');
    process.exit(1);
  }
  if (existing !== html) {
    console.error('VERIFY FAIL: rebuilt output differs from the committed dist artifact.');
    console.error('             src/ and dist/ are out of sync — run `node build.js` and commit.');
    process.exit(1);
  }
  console.log('VERIFY OK: dist/' + OUT_NAME + ' matches a fresh build from src/.');
} else {
  fs.writeFileSync(OUT, html, 'utf8');
  const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log('BUILT  dist/' + OUT_NAME + '  (' + kb + ' kB, ' +
    fs.readdirSync(STYLES).length + ' css + ' +
    fs.readdirSync(SCRIPTS).length + ' js partials)');
}
