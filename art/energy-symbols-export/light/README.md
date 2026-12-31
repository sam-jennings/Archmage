---
title: Light-background energy symbols (dark ink for parchment)
type: reference
updated: 2026-11-23
updated_by: Arcane (agent)
---

# Light-background energy symbols

Dark-ink versions of the five energy symbols, for printing on pale parchment
(the draft reference card `_review/reference-card-draft-2026-11.html`, paper `#fbf7ee`).
The originals one folder up were drawn for the dark card faces and print faint on
paper; the Echo symbol (pale bone-grey) almost disappears.

| File | Symbol | Derived from |
|---|---|---|
| `symbol_radiance_light.svg` | Radiance | `../symbol_radiance_simple.svg` |
| `symbol_void_light.svg` | Void | `../symbol_void_simple.svg` |
| `symbol_flux_light.svg` | Flux | `../symbol_flux_simple.svg` |
| `symbol_aether_light.svg` | Aether | `../symbol_aether_simple.svg` |
| `symbol_echo_light.svg` | Echo (5–6p) | `../symbol_echo_simple.svg` |
| `make-light-symbols.mjs` | generator | — |

## How they were made

The `*_simple.svg` exports are static SVG output of the procedural art in
`card-design/art/arcana.js`; no export script for them is kept in the repo. Rather
than redraw anything, `make-light-symbols.mjs` reads each `*_simple.svg` and keeps
every shape and path exactly. It changes three things:

1. **Colours.** Each source colour is mapped to a darker, saturated ink of the same hue
   (table below). Dark "inset" fills that sat on the black card ground (Aether `#400010`,
   Echo `#242724`) become paper `#fbf7ee`, so the insets stay hollow.
2. **Opacity floor.** Every opacity `o < 1` becomes `0.7 + 0.3 × o`, so the order of
   strong and faint layers stays the same but the faintest layer is still visible.
3. **Stroke width × 1.6.** At card size (about 4.5 mm) the source's 2–3 unit lines
   (of a 480-unit box) print as hairlines.

The dark set and `arcana.js` are unchanged.

## Colours and contrast

Contrast is the WCAG 2.x ratio against the card paper `#fbf7ee` and a darker parchment
`#f3ead6`. "Faintest" is the ink blended at the lowest opacity it is drawn at (after
the floor), which is the worst case. Every ink is at least 3:1 at its faintest on both
papers. The worst case is 3.47:1 (Flux secondary on `#f3ead6`).

| Symbol | Role | Source | Light ink | vs `#fbf7ee` full / faintest | vs `#f3ead6` full / faintest |
|---|---|---|---|---|---|
| Radiance | primary | `#f5c518` | `#8a5c00` | 5.44 / 3.89 | 4.86 / 3.60 |
| Radiance | secondary | `#c8961a` | `#7a5000` | 6.60 / 4.23 | 5.90 / 3.91 |
| Void | primary | `#c060f0` | `#5e1790` | 9.81 / 9.19 | 8.77 / 8.32 |
| Void | secondary | `#6a0dad` | `#7a2cb0` | 6.98 / 5.15 | 6.24 / 4.69 |
| Flux | primary | `#00c8b4` | `#00665b` | 6.44 / 6.07 | 5.75 / 5.42 |
| Flux | secondary | `#008878` | `#007a6d` | 4.90 / 3.77 | 4.38 / 3.47 |
| Aether | primary | `#e8304a` | `#a8102a` | 7.08 / 6.83 | 6.33 / 6.11 |
| Aether | secondary | `#c8203a` | `#8c0c22` | 8.97 / 6.96 | 8.01 / 6.34 |
| Aether | inset fill | `#400010` | `#fbf7ee` (paper) | — | — |
| Echo | primary | `#d7d4c8` | `#2e302c` | 12.47 / 7.49 | 11.14 / 6.90 |
| Echo | secondary | `#888a84` | `#5a5c56` | 6.34 / 3.83 | 5.66 / 3.56 |
| Echo | highlight | `#f2efe2` | `#141513` | 17.13 / 13.32 | 15.31 / 12.19 |
| Echo | inset fill | `#242724` | `#fbf7ee` (paper) | — | — |

**Greyscale:** the symbols are told apart by shape: a star of rays, a spiral, waves, a
hexagon lattice, and a tall ellipse with a central star. A greyscale render
(`filter: grayscale(1)`) checked on 2026-11-23 keeps all five distinct. The inks also
step in brightness, darkest to lightest: Echo, Void, Aether, Flux, Radiance (primary
luminance 0.029 / 0.050 / 0.089 / 0.103 / 0.131). Flux and Aether are close in grey,
but their shapes are very different.

## Regenerate

```bash
node art/energy-symbols-export/light/make-light-symbols.mjs
```

The script overwrites the five `*_light.svg` files, prints the contrast table, and
exits non-zero if any ink falls below 3:1. To change a colour, edit `MAP` in the script;
`FLOOR` and `STROKE_SCALE` are at the top. If the dark `*_simple.svg` exports are
regenerated with new colours, the script stops with "unmapped colour" until `MAP` is
updated.
