// node deal.mjs TABLE_DIR room.json seat : the real deal, for seat.cpp: the rules in play (sim.cpp's names), seats, this player's place in turn order, hands in turn order, Array, Source (top first)
import { readFileSync } from 'fs'; import { resolve } from 'path'; import { pathToFileURL } from 'url';
const [, , dir, file, seat] = process.argv; const G = await import(pathToFileURL(resolve(dir, 'game.js')).href);
const raw = JSON.parse(readFileSync(file)).m; const { steps } = G.replay(Object.keys(raw).sort().map((k) => JSON.parse(raw[k])));
const s = steps[0].s, n = s.players.length; const code = (id) => id.startsWith('wild') ? 75 : G.ENERGIES.indexOf(G.card(id).e) * 15 + G.card(id).v - 1;
const NAME = { five: 'hand5', nowild: 'nowild', endcheck: 'whole', echo4: 'echo', echo3: 'echo', fewwilds: 'w2', newtrade: 'swap', counter: 'start1' };
const rules = (s.rules || []).map((r) => { if (!NAME[r]) throw new Error(`this replay doesn't know the rule switch "${r}"`); return NAME[r]; }).join('+') || 'now';
console.log([rules, n, (+seat - s.first + n) % n, ...s.players.flatMap((_, i) => s.players[(s.first + i) % n].hand.map(code)), ...s.array.map(code), s.source.length, ...s.source.map(code)].join(' '));
