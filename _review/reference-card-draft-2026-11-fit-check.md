---
title: Reference card draft — A6 fit check (layout fix)
type: review
updated: 2026-11-23
updated_by: Arcane
---

# Reference card draft — A6 fit check

Checks `_review/reference-card-draft-2026-11.html` (the DRAFT, not canon) against its
four 105×148 mm faces. This is a layout-only fix. No rules wording, symbol SVGs, rulebook or
other cards changed.

## Method

Headless Edge (`--dump-dom` with a measurement probe injected into a scratch copy; the real
file was not changed for this). For each `.face`: `scrollHeight` vs `clientHeight`, plus the
bottom of the lowest content element (footer left out) compared with the face's inner limit
(148 mm minus 6 mm bottom padding = 142 mm). Also checked: whether each energy-symbol image
loaded and sits inside the face. Print to PDF from the real file to count pages and read the
MediaBox.

## Results

| Face | Before: scroll / client (px) | Before: content bottom | After: scroll / client (px) | After: content bottom (slack) |
|---|---|---|---|---|
| A front — Your Turn | 557 / 557 ✓ | 127.4 mm | 557 / 557 ✓ | 119.5 mm (22.5 mm) |
| A back — Learning & the End | **592 / 557 ✗** | **145.6 mm** (footer cut off) | 557 / 557 ✓ | 134.2 mm (7.8 mm) |
| B front — The Four Spells | **606 / 557 ✗** | **149.3 mm**, Echo symbol and label cut off (4/5 symbols visible) | 557 / 557 ✓ | 138.8 mm (3.2 mm), 5/5 symbols visible |
| B back — Recognition Points | 557 / 557 ✓ | 122.9 mm | 557 / 557 ✓ | 116.3 mm (25.7 mm) |

The brief named only card B front, but card A back also overflowed: its "DRAFT" footer was
pushed out of the face.

PDF: 4 pages before and after, MediaBox `0 0 298.08 420` pt = 105.2 × 148.2 mm (A6).

Screenshots of all four faces (before and after) were kept in a temporary local folder that
gets cleared, so re-run the check to regenerate them.

## What changed (CSS only)

- `.face` gap between blocks: 2 mm → 1.2 mm.
- `.face` line-height: 1.25 → 1.2.
- `h2` top margin: 1 mm → 0.5 mm.
- Footer (`.foot`): changed from a flex item pushed down with `margin-top: auto` to
  `position: absolute` inside the 6 mm bottom padding band (`.face` is now `position: relative`).
  It now uses no content height and can no longer be pushed off the card.

Not changed: every font size (body 10 pt, table cells 9 pt within the spec's 9 pt table
minimum, score numerals 10 pt), symbol size, colours, block order, and all text.

## Could not fit / open

Nothing. All content fits at the current sizes. B front has the least room (3.2 mm), so any
new line on that face will overflow again. If one is added, the next options are: shrink the
energy symbols (4.5 mm → 4 mm), set the Energies row inline with its heading, or move the
Wilds block to card A front (22.5 mm free).

Not addressed: existing 9 pt notes (`.note`, energy labels) sit below the spec's 10 pt body
floor. They are footnote/label text and were 9 pt before this fix. Raising them to 10 pt would
use about 1 mm on B front, which still fits, but that is a sizing decision for Sam, not a fit fix.
