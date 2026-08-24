# How to use CRBC 2.9

## Run

1. Copy the file from `dist/` anywhere (or unzip it).
2. Double-click the HTML file to open it in **Edge or Chrome**.
3. It runs fully offline. No network access of any kind.

> **Important:** open the file **directly**. If you open it inside a SharePoint,
> Teams, or Outlook preview pane, printing and saving will not work. CRBC detects
> this and shows a warning banner at the top.

## Bundling rule (unchanged since 2.6)

- Whole-stack 100s are made first, with **nothing** opened.
- Then the **biggest** stack is opened and spread across bundles: each bundle is
  topped with whole stacks and a little is peeled off that same open pile. The
  same pile keeps being peeled across bundles until it is used up, **then** the
  next biggest stack is opened.
- "Stacks opened" counts only fresh strapped stacks torn open.

## What is new in 2.9

2.9 is a **presentation and ergonomics** release. No calculation logic changed —
the bundling engine is byte-for-byte identical to 2.7 and 2.8.

### Denomination progress strip
A row of pills under the totals shows all eight denominations at a glance:

- **grey** — not done yet
- **blue** — the one you are working on
- **green** — locked and balanced
- **red** — locked but out of balance

A progress bar and `3 / 8` counter show how much of the day is done. Click any
pill to jump straight to that denomination.

### Compact / Comfortable
A new density control in the top bar. Compact fits noticeably more on screen for
long reserve days. This **replaces** the old Desktop / Laptop / Mobile buttons;
width is now handled automatically by the window size.

### Print sheet now measured, not estimated
2.9 measures the sheet and searches both the text size and column count to fill
one page properly. Verified across 16 cases (1–80 stacks, EN and FR): all fit one
page, and no layout clips a bundle line.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl` + `Enter` | Lock in the current answer |
| `Alt` + `↑` / `↓` | Previous / next denomination |
| `←` / `→` | Move between the Bundle Assist and Logs tabs |
| `Ctrl` + `P` | Print |
| `Esc` | Dismiss the undo bar or close a dialog |

The **Shortcuts** button in the top bar lists these at any time.

## Balance check

- Enter an **Expected bills** figure per denomination. CRBC compares Expected /
  Counted / Difference and shows the dollar value of any gap.
- Leave it blank and CRBC says plainly that the balance was **not** checked,
  rather than showing a green tick for a check that cannot fail.
- The result appears on the printed sheet, the locked table, the logs, and the
  CSV export.

## Data & backup

- Saved locally in your browser. Settings and rows from 2.0 through 2.8 carry
  over automatically.
- Export **CSV**, export **JSON** (backup), and **import** a backup.
- Clearing browser data erases the logs — export a JSON backup to keep a record.
- CRBC stores denominations and counts only. **No operator names or other
  personal information.**

## Undo

Deleting a row, clearing the assist, closing a session, purging logs, and
restoring a backup can all be undone from the bar that appears at the bottom for
10 seconds.
