// node pick.mjs TABLE_DIR room.json GAME OUT.json : keeps one game of a room (GAME = 1, 2, ... as in "game 2" of the copied log) so dump.mjs and deal.mjs read that one, and prints what to check against the log. GAME = count prints how many there are
import { readFileSync, writeFileSync } from 'fs'; import { resolve } from 'path'; import { pathToFileURL } from 'url';
const [, , dir, file, game, out] = process.argv; const G = await import(pathToFileURL(resolve(dir, 'game.js')).href);
const room = JSON.parse(readFileSync(file)); const keys = Object.keys(room.m).sort(), moves = keys.map((k) => JSON.parse(room.m[k]));
const { deals } = G.replay(moves); if (game === 'count') { console.log(deals.length); process.exit(0); } const d = deals[+game - 1]; if (!d) { console.error(`this room has ${deals.length} game(s)`); process.exit(1); }
const end = deals[+game]?.n ?? moves.length; const r = G.replay(moves.slice(0, end)), s = r.table, n = s.players.length;
writeFileSync(out, JSON.stringify({ ...room, m: Object.fromEntries(keys.slice(0, end).map((k) => [k, room.m[k]])) }));
console.log(`game ${game} of ${deals.length}; ${s.phase === 'over' ? 'finished' : 'NOT FINISHED'}; expansion: ${s.expansion || 'none (plain)'}; rule switches on: ${(s.rules || []).join(', ') || 'none'}; computer level: ${r.level || 'none'}`);
for (let i = 0; i < n; i++) console.log(`seat ${i}: ${r.seats[i].name}${r.seats[i].bot ? ' (computer)' : ''}, place ${(i - r.steps[0].s.first + n) % n + 1} of ${n}, score ${G.score(s, i)}`);
