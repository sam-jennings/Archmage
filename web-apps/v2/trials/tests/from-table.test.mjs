// A finished game from the shared card table, carried into the Trials.
import test from 'node:test';
import assert from 'node:assert/strict';
import { toHash, fromHash, tableSession, tableRoom, tableRoomCode, sameBooks, adoptResult, isTable, tableRun, tableOf } from '../from-table.js';
import { connectRoom, cleanCode } from '../net/room.js';
import { memoryHub } from '../net/transport-memory.js';
import { reduce, tableStates, resolveSession } from '../state.js';
import { readCards, checkTable } from '../book.js';
import { loadRuleset, RULESETS } from '../rulesets/index.js';
import { deckProfile, RULES } from '../../data/current.js';

const run = (e, from, n) => Array.from({ length: n }, (_, i) => ({ e, v: from + i }));
const WILD = { e: 'wild', v: null };
const players = [
  { id: 'aa1', name: 'Ana & Co', spells: [{ kind: 'perfect', cards: [...run('void', 5, 3), WILD] }, { kind: 'enchantment', cards: ['void', 'flux', 'aether'].map((e) => ({ e, v: 12 })) }] },
  { id: 'bb2', name: 'Ben #2', spells: [{ kind: 'conjuration', cards: [{ e: 'flux', v: 2 }, { e: 'flux', v: 5 }, { e: 'flux', v: 9 }] }, { kind: null, cards: [{ e: 'flux', v: 1 }] }] },
];
const game = { from: 'ABCDEF-1766800000000', me: 'bb2', players };
const pack = { rulesetId: RULESETS[0].id, options: {} };

test('the address carries names, seats and Spellbooks, and leaves out cards that are not a spell', () => {
  const back = fromHash(toHash(game));
  assert.equal(back.from, game.from); assert.equal(back.me, 'bb2');
  assert.deepEqual(back.players.map((p) => p.name), ['Ana & Co', 'Ben #2']);
  assert.deepEqual(back.players[0].spells.map((s) => [s.type, s.size, s.energy_domain]), [['perfect_transmutation', 4, 'void'], ['enchantment', 3, null]]);
  assert.deepEqual(back.players[0].spells[0].cards, players[0].spells[0].cards);
  assert.equal(back.players[1].spells.length, 1);
  const ids = back.players.flatMap((p) => p.spells.map((s) => s.id));
  assert.equal(new Set(ids).size, ids.length);
});

test('an address that is not a card table game is ignored', () => {
  for (const bad of ['', '#turn', '#table=', '#table=%7B', '#table=%E0%A4%A', toHash({ ...game, me: 'zz9' }), toHash({ ...game, players: players.slice(0, 1) })]) assert.equal(fromHash(bad), null, bad);
});

test('each spell reads the same here as at the table, with no complaint about the cards', () => {
  const deck = deckProfile(RULES.players.groups[0].id);
  const session = tableSession(fromHash(toHash(game)), pack);
  for (const p of session.players) for (const s of session.books[p.id]) assert.ok(readCards(s.cards, deck, () => 1).options.some((o) => o.type === s.type && o.energy_domain === s.energy_domain));
  assert.deepEqual(checkTable(session.players.map((p) => ({ playerId: p.id, spells: session.books[p.id] })), deck), []);
});

test('one device: straight to the Spellbooks, and on to the allocation', () => {
  let s = tableSession(fromHash(toHash({ ...game, me: null })), pack);
  assert.equal(s.phase, 'books');
  assert.ok(Object.values(tableStates(s, loadRuleset(pack.rulesetId))).every((x) => Object.values(x.normal_power).some((n) => n > 0)));
  s = reduce(s, { type: 'add-spell', playerId: 'aa1', spell: { type: 'conjuration', size: 3, energy_domain: 'aether', cards: null } });
  const ids = Object.values(s.books).flat().map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  s = reduce(s, { type: 'start-allocation' });
  assert.equal(s.phase, 'allocate'); assert.equal(s.from, game.from);
});

test('several devices: every link leads to one room, whoever arrives first, and later arrivals change nothing', async () => {
  const hub = memoryHub();
  const code = tableRoomCode(game.from);
  assert.equal(cleanCode(code), code); assert.equal(code.length, 4);
  assert.notEqual(tableRoomCode('ABCDEF-1766800009999'), code); assert.notEqual(tableRoomCode(game.from, 1), code);
  const g = fromHash(toHash(game));
  const seen = {};
  const phone = (id) => { const kept = new Map(); return connectRoom({ transport: hub.room(code), meId: id, store: { get: (k, f) => (kept.has(k) ? kept.get(k) : f), set: (k, v) => kept.set(k, v) }, onChange: (s) => { seen[id] = s; } }); };
  const ben = phone('bb2'); const ana = phone('aa1');
  assert.equal(await ben.enter(tableRoom(g)), true); ben.start();
  assert.equal(await ana.enter(tableRoom(g, pack)), true); ana.start();
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(seen.aa1.rulesetId, null); // the first to arrive was not the host, so the host still chooses
  assert.equal(seen.aa1.net.host, 'aa1');
  await ana.setRuleset(pack.rulesetId, {}); await ana.startAllocation(); await ben.seal();
  await ana.enter(tableRoom(g, pack)); // a refresh
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(seen.aa1.phase, 'allocate'); assert.ok(seen.aa1.locked.bb2);
  assert.deepEqual(seen.bb2.players.map((p) => p.id), ['aa1', 'bb2']);
  assert.equal(await phone('x').enter(tableRoom({ ...g, from: 'other' })), false);
});

test('the way back: a result by seat, for the same Spellbooks only', async () => {
  const g = fromHash(toHash({ ...game, me: null }));
  const rs = loadRuleset(pack.rulesetId);
  let s = tableSession(g, pack);
  assert.ok(sameBooks(g, s));
  assert.ok(!sameBooks(g, reduce(s, { type: 'remove-spell', playerId: 'aa1', spellId: s.books.aa1[0].id })));
  s = reduce(s, { type: 'start-allocation' });
  for (const p of s.players) s = reduce(s, { type: 'lock', playerId: p.id });
  s = reduce(s, { type: 'reveal' });
  const run = tableRun(g, resolveSession(s, rs), { pack: 'P', trials: rs.config.trials.map((t) => ({ id: t.id, name: t.id })), parts: (e) => JSON.stringify(e.normal_on), name: (d) => d });
  assert.ok(run.trials.every((t) => t.put.length === 0)); assert.ok(run.left.every((x) => / \d/.test(x))); // nobody placed anything
  assert.equal(run.pts.length, 2); assert.ok(run.win.every((p) => p === 0 || p === 1));
  assert.deepEqual(tableOf(g.from), { code: 'ABCDEF', at: 1766800000000 });

  // Over a room the Spellbooks survive the trip (Firebase drops nulls), and can be played again.
  const hub = memoryHub(); const seen = {};
  const phone = (id) => connectRoom({ transport: hub.room('ABCD'), meId: id, store: new Map(), onChange: (x) => { seen.s = x; } });
  const api = phone('aa1'); await api.enter(tableRoom(g, pack)); api.start(); await new Promise((r) => setTimeout(r, 5));
  assert.ok(sameBooks(g, seen.s));
  await api.startAllocation(); await api.sameBooks(); await new Promise((r) => setTimeout(r, 5));
  assert.ok(sameBooks(g, seen.s)); assert.equal(seen.s.phase, 'books'); assert.equal(seen.s.net.round, 2); assert.ok(seen.s.net.done.bb2);
});

test('a result played from a link with the same Spellbooks becomes the table\'s, whatever the order', () => {
  const g = fromHash(toHash({ ...game, me: null }));
  const rs = loadRuleset(pack.rulesetId);
  // The link: other ids, the players, spells and cards all in another order.
  const link = { from: 'session9', me: null, players: [...game.players].reverse().map((p, i) => ({ id: 'p' + (i + 1), name: 'Player ' + (i + 1), spells: [...p.spells].reverse().map((sp) => ({ ...sp, cards: [...sp.cards].reverse() })) })) };
  let s = tableSession(fromHash(toHash(link)), pack);
  assert.equal(adoptResult(g, s), null); // not finished
  s = reduce(s, { type: 'start-allocation' });
  const states = tableStates(s, rs);
  const trial = rs.config.trials[0].id;
  const domain = Object.keys(states.p1.normal_power).find((d) => states.p1.normal_power[d] > 0);
  s = reduce(s, { type: 'set-normal', playerId: 'p1', trialId: trial, domain, value: 1 });
  for (const p of s.players) s = reduce(s, { type: 'lock', playerId: p.id });
  s = { ...reduce(s, { type: 'reveal' }), run: 'pabc' };
  const mine = adoptResult(g, s);
  assert.equal(mine.phase, 'results'); assert.equal(mine.from, game.from); assert.equal(mine.run, 'pabc');
  assert.ok(sameBooks(g, mine)); assert.deepEqual(mine.seats, [1, 0]);
  const before = resolveSession(s, rs).player_results; const after = resolveSession(mine, rs).player_results;
  assert.deepEqual([after.aa1, after.bb2].map((x) => x.recognition_points), [before.p2, before.p1].map((x) => x.recognition_points));
  assert.deepEqual(mine.allocations.bb2, s.allocations.p1);
  assert.equal(adoptResult(g, { ...s, books: { ...s.books, p1: s.books.p1.slice(1) } }), null);
  assert.ok(isTable(game.from)); assert.ok(!isTable('session9'));
});

test('the way back: what each player put on each trial, and what they kept', () => {
  const g = fromHash(toHash({ ...game, me: null })); const rs = loadRuleset(pack.rulesetId);
  let s = reduce(tableSession(g, pack), { type: 'start-allocation' });
  const states = tableStates(s, rs); const trial = rs.config.trials.find((t) => t.id === 'energy_purity') || rs.config.trials[0];
  const energies = rs.config.domains.filter((d) => d.class === 'energy').map((d) => d.id);
  const d = energies.find((x) => states.bb2.normal_power[x] > 0); const has = states.bb2.normal_power[d];
  s = reduce(s, { type: 'set-normal', playerId: 'bb2', trialId: trial.id, domain: d, value: 1 });
  for (const p of s.players) s = reduce(s, { type: 'lock', playerId: p.id });
  const result = resolveSession(reduce(s, { type: 'reveal' }), rs);
  const run = tableRun(g, result, { pack: 'P', trials: [{ id: trial.id, name: 'T' }], parts: (e) => d + ' ' + e.normal_on[d], name: (x) => x });
  assert.deepEqual(run.trials[0].put.map((x) => [x.p, x.of]), [[1, d + ' 1']]);
  assert.equal(run.left[1].includes(d + ' ' + (has - 1)), has > 1);
});
