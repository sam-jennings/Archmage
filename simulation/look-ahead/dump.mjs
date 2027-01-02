// node dump.mjs TABLE_DIR room.json seat > decisions.txt : one line per decision: label | what was chosen | numbers
import { readFileSync } from 'fs'; import { resolve } from 'path'; import { pathToFileURL } from 'url';
const [, , dir, file, seat] = process.argv; const P = +seat;
const G = await import(pathToFileURL(resolve(dir, 'game.js')).href), C = await import(pathToFileURL(resolve(dir, 'computer.js')).href);
const raw = JSON.parse(readFileSync(file)).m; const moves = Object.keys(raw).sort().map((k) => JSON.parse(raw[k]));
const { steps } = G.replay(moves);
const KNOWN = ['five', 'nowild', 'endcheck', 'echo4', 'newtrade', 'counter', 'echo3', 'fewwilds'], odd = (steps[0].s.rules || []).filter((r) => !KNOWN.includes(r)); if (odd.length) throw new Error(`judge.cpp doesn't know the rule switch ${odd}`);
const code = (id) => id.startsWith('wild') ? 75 : G.ENERGIES.indexOf(G.card(id).e) * 15 + G.card(id).v - 1;
const out = (label, kind, phase, i, choice) => console.log([label, kind, C.describe(steps.slice(0, i + 1), P, phase, 'strong', [1, 1]).join(' '), choice.join(' ')].join('|'));
// book and hand in describe's own numbers
const K = ['conjuration', 'transfiguration', 'perfect', 'enchantment'];
const state = (s) => { const q = s.players[P]; const sp = (x) => { const r = x.cards.find((id) => !id.startsWith('wild')); return [K.indexOf(x.kind), x.kind === 'conjuration' ? G.ENERGIES.indexOf(G.card(r).e) : x.kind === 'enchantment' ? G.card(r).v - 1 : x.lo - 1, x.cards.length, ...x.cards.map(code)]; }; const b = q.book.filter((x) => x.kind); return [b.length, ...b.flatMap(sp), q.hand.length, ...q.hand.map(code)]; };
let learnAt = -1;
for (let i = 1; i < steps.length; i++) { const { s } = steps[i - 1]; const m = moves[steps[i].n]; if (m.p !== P) continue; const R = `Round ${s.round}${s.phase === 'drought' ? ' Drought' : ''}`;
  if (m.t === 'assist') continue; // asking the computer for a hint is not a choice
  if (m.t === 'bind') { const j = 0; out('Bind', 'bind', 'bind', j, [code(m.card)]); continue; }
  if (s.trade) { if (m.t === 'discard') out(R, 'discard', 'discard', i - 1, m.cards.map(code)); else out(R, 'take', 'take', i - 1, [code(m.card)]); continue; }
  if (!s.collected) { if (s.phase !== 'drought') out(R, 'collect', 'collect', i - 1, [m.t === 'draw' ? -1 : code(m.card)]); continue; }
  if (m.t === 'cast') { out(R, 'cast', 'cast', i - 1, [s.players[P].book.filter((x) => x.kind).findIndex((x) => x.id === m.spell)]); continue; }
  if (learnAt < 0) { learnAt = i - 1; if (G.step(s) === 'casting' && G.countersLeft(s, P) > 0 && s.players[P].book.some((x) => x.kind && x.kind !== 'enchantment' && !s.casts.includes(x.id))) out(R, 'cast', 'cast', i - 1, [-1]); }
  if (m.t === 'end') { const a = steps[learnAt].s; // learning counters: a turn's casting and learning counters are separate
    const d = C.describe(steps.slice(0, learnAt + 1), P, 'learn', 'strong', [1, 1]); d[8] = a.players[P].counters; console.log([R, 'learn', d.join(' '), state(s).join(' ')].join('|')); learnAt = -1; } }
