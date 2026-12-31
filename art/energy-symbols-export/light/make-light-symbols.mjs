// Generates the light-background (dark-ink) energy symbols from the dark-background
// "simple" exports one folder up. Same shapes, same paths: only colours and opacities
// change. Run from the repo root or anywhere:  node art/energy-symbols-export/light/make-light-symbols.mjs
// Prints a contrast table (WCAG 2.x relative-luminance ratio) for every ink colour,
// including the faintest opacity it is drawn at, against both parchment tones.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..');

// Parchment tones the printed reference card uses (draft card --paper and a darker stock).
const PAPERS = { '#fbf7ee': 'card --paper', '#f3ead6': 'darker parchment' };
const PAPER_FILL = '#fbf7ee';

// Opacity floor: faint strokes on dark became near-invisible on light, so every
// opacity o < 1 becomes FLOOR + (1 - FLOOR) * o (hierarchy kept, faintest lifted).
const FLOOR = 0.7;

// Stroke widths are multiplied by this: at reference-card size (~4.5 mm) the
// source's 2-3 unit lines (of 480) print as hairlines. Shapes and paths are unchanged.
const STROKE_SCALE = 1.6;

// Source colour -> light-background colour, per symbol. "b" = primary ink (darkest),
// "m" = secondary ink, dark-ground fills ("dim" insets) become paper.
const MAP = {
  radiance: { '#f5c518': '#8a5c00', '#c8961a': '#7a5000' },
  void:     { '#c060f0': '#5e1790', '#6a0dad': '#7a2cb0' },
  flux:     { '#00c8b4': '#00665b', '#008878': '#007a6d' },
  aether:   { '#e8304a': '#a8102a', '#c8203a': '#8c0c22', '#400010': PAPER_FILL },
  echo:     { '#d7d4c8': '#2e302c', '#888a84': '#5a5c56', '#f2efe2': '#141513', '#242724': PAPER_FILL },
};

const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (h) => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const blend = (fg, bg, a) => '#' + rgb(fg).map((c, i) => Math.round(c * a + rgb(bg)[i] * (1 - a)).toString(16).padStart(2, '0')).join('');
const lift = (o) => (o >= 1 ? o : FLOOR + (1 - FLOOR) * o);

const rows = [];
for (const [name, map] of Object.entries(MAP)) {
  let svg = readFileSync(join(src, `symbol_${name}_simple.svg`), 'utf8');
  // Faintest opacity each source colour is drawn at (to report worst-case contrast).
  const minOp = {};
  for (const m of svg.matchAll(/<[^>]+>/g)) {
    const tag = m[0];
    const op = Number((tag.match(/\sopacity="([0-9.]+)"/) || [, '1'])[1]);
    for (const c of tag.match(/#[0-9a-fA-F]{6}/g) || []) {
      const k = c.toLowerCase();
      minOp[k] = Math.min(minOp[k] ?? 1, op);
    }
  }
  svg = svg.replace(/#[0-9a-fA-F]{6}/g, (c) => {
    const k = c.toLowerCase();
    if (!(k in map)) throw new Error(`${name}: unmapped colour ${k}`);
    return map[k];
  });
  svg = svg.replace(/(\sopacity=")([0-9.]+)"/g, (_, p, o) => `${p}${+lift(+o).toFixed(3)}"`);
  svg = svg.replace(/(stroke-width=")([0-9.]+)"/g, (_, p, w) => `${p}${+(w * STROKE_SCALE).toFixed(2)}"`);
  writeFileSync(join(here, `symbol_${name}_light.svg`), svg);
  for (const [from, to] of Object.entries(map)) {
    if (to === PAPER_FILL) continue;
    const op = lift(minOp[from] ?? 1);
    const cells = Object.keys(PAPERS).map((p) => [ratio(to, p), ratio(blend(to, p, op), p)]);
    rows.push({ name, from, to, op, cells, L: lum(to) });
  }
}

console.log('symbol    source   ink      L      min-op  ' + Object.keys(PAPERS).map((p) => `${p} full / at min-op`).join('   '));
for (const r of rows) {
  console.log(`${r.name.padEnd(9)} ${r.from}  ${r.to}  ${r.L.toFixed(3)}  ${r.op.toFixed(2)}    ` +
    r.cells.map(([a, b]) => `${a.toFixed(2)} / ${b.toFixed(2)}`.padEnd(24)).join('   '));
}
const worst = Math.min(...rows.flatMap((r) => r.cells.flat()));
console.log(`worst case: ${worst.toFixed(2)}:1 ${worst >= 3 ? '(>= 3:1 OK)' : '(BELOW 3:1)'}`);
if (worst < 3) process.exitCode = 1;
