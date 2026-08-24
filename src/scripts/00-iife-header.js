
(function(){'use strict';
/* ============================================================================
   CRBC 2.9 — Cash Reserve Batch Calculator
   Single file, zero dependencies, fully offline. No network calls of any kind.

   2.9 CHANGE SUMMARY (vs 2.8)  — presentation + ergonomics; no logic changes
     §2.3 Visual system rebuilt on tokens: 4 radii, 3 elevations, one density
          scale, and semantic colour triples. Vibrancy is applied to the DATA
          (bundles, chips, status, hero card), not to page chrome.
     §2.4 Compact / Comfortable density control replaces the old
          Desktop/Laptop/Mobile width buttons (width is now responsive).
     §2.5 All emoji replaced with inline SVG icons.
     §4.2 File organised into labelled sections.
     §4.4 CONFIG block lifted to the top.
     §4.5 Print sheet is now MEASURED and binary-searched to fill one page,
          replacing the 2.7/2.8 row-count estimate. Falls back to the old
          heuristic where no layout engine is available.
     §4.6 Alt+Up/Down denomination nav, "?" shortcuts dialog.
     New:  Denomination progress strip — see at a glance which denominations
           are done, which balance, and which are left.

   THE SOLVER IS UNCHANGED AND BYTE-IDENTICAL TO 2.7 AND 2.8. It was verified
   over 36,000+ fuzz cases with zero invariant failures. Do not modify it
   without re-running the harness.
   ========================================================================= */

