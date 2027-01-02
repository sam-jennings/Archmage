// The shared card table: rules readings, the turn, the Drought, undo, and whole random games.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SWITCHES, TEST_RULES, rulesFor, groupFor, hasRule, finalRound, turnsLeft, droughtNear, sinceTurn, pastGames, neighbours, enchMaxFor, canReplay, fitsForm, SEALS, sealChoices, sealsClash, holdsSeal, canContinue, ritualFits, FORMS, canDuel, canImprint, versionFor, SCHOOLS, RITES, lean, score, actor, paysFor, card, deal, apply, check, replay, readings, fullDeck, totalCards, DECK_SIZE, castEffect, countersLeft, step, summary, story, winner, TABLE_VERSION, inPlay } from '../table/game.js';

const T0 = 1_700_000_000_000;
const start = (seed = 5, first = 0) => deal({ seed, first, at: T0 });
const kinds = (ids, prev) => readings(ids, prev).map((r) => r.kind + (r.lo ? ':' + r.lo : ''));
/** A table in play with exactly these cards where we want them; the rest fill the Source. */
function rig({ hand = [], book = [], array, source, phase = 'main', collected = true, counters = 1, reserve = [] }) {
  const s = start();
  let rest = fullDeck();
  const take = (ids) => { for (const id of ids) { assert.ok(rest.includes(id), id); rest = rest.filter((x) => x !== id); } return ids.slice(); };
  s.players[0] = { ...s.players[0], hand: take(hand), book: book.map((cards, i) => { const r = readings(take(cards))[0]; return { id: 'b' + i, kind: r.kind, as: r.as, lo: r.lo, cards }; }), counters, soon: 0, bound: 'x' };
  s.reserve = take(reserve);
  s.array = array ? take(array) : null;
  s.source = source ? take(source) : null;
  s.array ||= rest.splice(0, 5);
  s.players[1] = { ...s.players[1], hand: rest.splice(0, 7), book: [], counters: 1, soon: 0, bound: 'x' };
  s.source ||= rest.splice(0);
  s.reserve.push(...rest); // whatever is left over
  s.phase = phase; s.collected = collected;
  assert.equal(totalCards(s), DECK_SIZE);
  return s;
}
const no = (s, m) => check(s, { p: 0, ...m }).map((x) => x.k);

test('deals the right table, the same on every phone', () => {
  const s = start();
  assert.deepEqual([s.players[0].hand.length, s.players[1].hand.length, s.array.length, s.source.length], [7, 7, 5, 43]);
  assert.deepEqual(start(), s);
  assert.notDeepEqual(start(6).source, s.source);
  assert.equal(new Set(fullDeck()).size, 62);
});

test('reads spells', () => {
  assert.deepEqual(kinds(['void-02', 'void-05', 'void-09']), ['conjuration']);
  assert.deepEqual(kinds(['void-05', 'flux-06', 'radiance-07']), ['transfiguration:5']);
  assert.deepEqual(kinds(['void-05', 'void-06', 'void-07']), ['perfect:5'], 'a same-energy run is always a Perfect Transmutation');
  assert.deepEqual(kinds(['void-08', 'flux-08', 'aether-08']), ['enchantment']);
  assert.deepEqual(kinds(['void-14', 'void-15', 'void-01']), ['conjuration'], 'no looping');
  assert.deepEqual(kinds(['void-05', 'flux-06']), []);
  assert.deepEqual(kinds(['void-05', 'flux-07', 'radiance-09']), []);
  assert.deepEqual(kinds(['void-05', 'void-07', 'wild-1']), ['perfect:5'], 'one wild leaves no choice of type');
  assert.deepEqual(kinds(['void-05', 'void-06', 'wild-1']), ['perfect:5', 'perfect:4'], 'but it can stand at either end');
  assert.deepEqual(kinds(['void-14', 'void-15', 'wild-1']), ['perfect:13']);
  assert.deepEqual(new Set(kinds(['void-08', 'wild-1', 'wild-2']).map((k) => k.split(':')[0])), new Set(['perfect', 'conjuration', 'enchantment']));
  assert.deepEqual(kinds(['radiance-08', 'void-08', 'flux-08', 'aether-08', 'wild-1']), [], 'an Enchantment has at most 4 at this player count');
});

test('a wild keeps its number when the spell grows', () => {
  const [prev] = readings(['void-05', 'void-06', 'wild-1']); // the wild is 7
  assert.equal(prev.as['wild-1'], 7);
  assert.deepEqual(kinds(['void-05', 'void-06', 'wild-1', 'void-08'], prev), ['perfect:5']);
  assert.deepEqual(kinds(['void-05', 'void-06', 'wild-1', 'void-07'], prev), ['conjuration']);
});

test('binding: both choose, then the first player begins', () => {
  let s = start(5, 1);
  s = apply(s, { t: 'bind', p: 0, card: s.players[0].hand[0] }, 1);
  assert.equal(s.phase, 'binding');
  assert.equal(totalCards(s), DECK_SIZE);
  s = apply(s, { t: 'bind', p: 1, card: s.players[1].hand[0] }, 2);
  assert.deepEqual([s.phase, s.turn, s.reserve.length], ['main', 1, 2]);
  assert.equal(apply(s, { t: 'draw', p: 0 }, 3), s, 'not your turn');
});

test('collecting: one card, and the Array refills', () => {
  let s = rig({ hand: ['void-01'], collected: false });
  assert.deepEqual(no(s, { t: 'draw' }), []);
  const want = s.array[2];
  const next = s.source[0];
  s = apply(s, { t: 'take', p: 0, card: want }, 1);
  assert.equal(s.array[2], next);
  assert.ok(s.players[0].hand.includes(want));
  assert.deepEqual(no(s, { t: 'draw' }), ['collected']);
});

test('casting a Perfect Transmutation draws, then owes a trade', () => {
  let s = rig({ hand: ['flux-01'], book: [['void-05', 'void-06', 'void-07']] });
  assert.deepEqual(castEffect(s.players[0].book[0]), { draw: 1, discard: 2, take: 1 });
  assert.deepEqual(no(s, { t: 'cast', spell: 'b0' }), []);
  s = apply(s, { t: 'cast', p: 0, spell: 'b0' }, 1);
  assert.equal(s.players[0].hand.length, 2);
  assert.deepEqual(s.trade, { discard: 2, take: 1 });
  assert.deepEqual(no(s, { t: 'end' }), ['tradeOpen']);
  assert.deepEqual(no(s, { t: 'take', card: s.array[0] }), ['discardFirst']);
  s = apply(s, { t: 'discard', p: 0, cards: s.players[0].hand }, 2);
  s = apply(s, { t: 'take', p: 0, card: s.array[0] }, 3);
  assert.equal(s.trade, null);
  assert.equal(countersLeft(s, 0), 0);
  assert.deepEqual(no(s, { t: 'cast', spell: 'b0' }), ['castTwice', 'noCounters']);
  assert.equal(s.stats.spellDiscards[0], 2);
});

test('Recall: casting does not use up learning', () => {
  let s = rig({ hand: ['flux-02', 'flux-05', 'flux-09', 'aether-01'], book: [['void-02', 'void-06', 'void-08']] });
  s = apply(s, { t: 'cast', p: 0, spell: 'b0' }, 1);
  assert.deepEqual(no(s, { t: 'learn', cards: ['flux-02', 'flux-05', 'flux-09'] }), []);
  s = apply(s, { t: 'learn', p: 0, cards: ['flux-02', 'flux-05', 'flux-09'] }, 2);
  assert.equal(step(s), 'learning');
  assert.deepEqual(no(s, { t: 'empower', spell: 's2', cards: ['aether-01'] }), ['noCounters', 'notASpell']);
});

test('Enchantment capacity arrives next turn; a loss is immediate and must be affordable', () => {
  let s = rig({ hand: ['void-08', 'flux-08', 'aether-08'], counters: 2 });
  s = apply(s, { t: 'learn', p: 0, cards: ['void-08', 'flux-08', 'aether-08'] }, 1);
  assert.deepEqual([s.players[0].counters, s.players[0].soon], [2, 1]);
  const cancelled = apply(s, { t: 'unlearn', p: 0, spell: 's1', cards: ['void-08', 'flux-08', 'aether-08'] }, 2);
  assert.deepEqual([cancelled.players[0].counters, cancelled.players[0].soon], [2, 0], 'capacity that never arrived is not a loss');
  s = apply(s, { t: 'end', p: 0 }, 2);
  s = apply(apply(s, { t: 'draw', p: 1 }, 3), { t: 'end', p: 1 }, 4);
  assert.deepEqual([s.players[0].counters, s.players[0].soon, s.round], [3, 0, 2]);

  // The rulebook's worked example: only a 4-card Enchantment, capacity 4.
  const four = ['radiance-08', 'void-08', 'flux-08', 'aether-08'];
  let r = rig({ book: [four], counters: 4 });
  assert.deepEqual(no(r, { t: 'unlearn', spell: 'b0', cards: four }), []);
  assert.equal(apply(r, { t: 'unlearn', p: 0, spell: 'b0', cards: four }, 1).players[0].counters, 1);
  const stepped = apply(r, { t: 'unlearn', p: 0, spell: 'b0', cards: ['void-08'] }, 1);
  assert.equal(stepped.players[0].counters, 2);
  r.used = 1;
  assert.deepEqual(no(r, { t: 'unlearn', spell: 'b0', cards: four }), ['lossTooBig']);
});

test('Unlearn: what stays may change type, or all of it comes back', () => {
  const s = rig({ book: [['void-04', 'void-05', 'void-06', 'void-07']] });
  const a = apply(s, { t: 'unlearn', p: 0, spell: 'b0', cards: ['void-05'] }, 1);
  assert.equal(a.players[0].book[0].kind, 'conjuration');
  const b = apply(s, { t: 'unlearn', p: 0, spell: 'b0', cards: ['void-05', 'void-06'] }, 1);
  assert.deepEqual([b.players[0].book.length, b.players[0].hand.length], [0, 4]);
});

test('Reshape: every card must be placed; costs one counter per spell', () => {
  const s = rig({ book: [['void-05', 'void-06', 'void-07'], ['void-08', 'void-09', 'void-10']], counters: 2 });
  const all = ['void-05', 'void-06', 'void-07', 'void-08', 'void-09', 'void-10'];
  const m = { t: 'reshape', p: 0, spells: ['b0', 'b1'], groups: [{ cards: all, pick: { kind: 'perfect', lo: 5 } }] };
  assert.deepEqual(check(s, m), []);
  const r = apply(s, m, 1);
  assert.deepEqual([r.players[0].book.length, r.players[0].book[0].kind, countersLeft(r, 0)], [1, 'perfect', 0]);
  assert.equal(apply(s, { ...m, groups: [{ cards: all.slice(1), pick: null }] }, 1), s);
  assert.deepEqual(check({ ...s, used: 1 }, m).map((x) => x.k), ['noCounters']);
});

test('the Drought: begins when the Source empties, and the last card still gives a full turn', () => {
  let s = rig({ hand: ['void-02'], source: ['flux-01'], collected: false });
  const pool = s.array.length + s.reserve.length;
  s = apply(s, { t: 'draw', p: 0 }, 1);
  assert.deepEqual([s.phase, s.released.length, s.array.length, s.reserve.length, step(s), s.stats.emptiedBy], ['drought', pool, 0, 0, 'learning', 0]);
  s.released = s.released.slice(0, 1);
  s = apply(s, { t: 'end', p: 0 }, 2);
  s = apply(s, { t: 'draw', p: 1 }, 3);
  assert.deepEqual([s.phase, s.lastTurn], ['drought', true]);
  s = apply(s, { t: 'end', p: 1, at: T0 + 600000 }, 4);
  assert.equal(s.phase, 'over');
  assert.equal(summary(s).minutes, 10);
});

test('a refill that empties the Source finishes the trade first', () => {
  let s = rig({ hand: ['flux-01', 'flux-05'], book: [['void-02', 'flux-03', 'void-04']], source: ['aether-15'] });
  assert.deepEqual(no(s, { t: 'cast', spell: 'b0' }), []);
  s = apply(s, { t: 'cast', p: 0, spell: 'b0' }, 1);
  s = apply(s, { t: 'discard', p: 0, cards: ['flux-01', 'flux-05'] }, 2);
  assert.equal(s.phase, 'main');
  s = apply(s, { t: 'take', p: 0, card: s.array[0] }, 3);
  assert.equal(s.phase, 'drought');
  assert.equal(totalCards(s), DECK_SIZE);
});

test('tiebreakers: most spells, then the largest spell', () => {
  const s = rig({ book: [['void-05', 'void-06', 'void-07']] });
  assert.equal(winner(s), 0);
  s.players[0].book = [];
  assert.equal(winner(s), null);
});

const opening = (seed) => [
  { t: 'sit', id: 'a', name: 'Ann' }, { t: 'sit', id: 'b', name: 'Bo' },
  { t: 'start', v: TABLE_VERSION, seed, first: 0, at: T0 },
];
test('undo takes back exactly the move it names, never the deal', () => {
  const moves = opening(9);
  const base = replay(moves);
  assert.deepEqual(base.seats.map((x) => x.name), ['Ann', 'Bo']);
  assert.equal(base.undo, null);
  moves.push({ t: 'bind', p: 0, card: base.table.players[0].hand[0] });
  const bound = replay(moves);
  assert.equal(bound.undo.n, 3);
  assert.deepEqual(replay([...moves, { t: 'undo', n: 2 }]).table, bound.table, 'stale undo does nothing');
  assert.deepEqual(replay([...moves, { t: 'undo', n: 3 }]).table, base.table);
  assert.deepEqual(replay([...moves, { t: 'undo', n: 3 }, { t: 'undo', n: 3 }]).table, base.table);
});

test('notes: Undo and the other player leave them alone; a new game starts afresh', () => {
  const moves = opening(9);
  const note = (p, text) => { moves.push({ t: 'note', p, text }); return moves.length - 1; };
  const first = note(0, ' <b>Too slow?</b> ');
  const card0 = replay(moves).table.players[0].hand[0];
  moves.push({ t: 'bind', p: 0, card: card0 });
  const second = note(1, 'x'.repeat(900));
  note(1, '   ');
  assert.equal(replay(moves).undo.n, second - 1, 'Undo still points at the last move');
  moves.push({ t: 'undo', n: second - 1 }, { t: 'unnote', p: 1, n: first });
  const { notes, table } = replay(moves);
  assert.equal(table.players[0].bound, null);
  assert.deepEqual(notes.map((x) => [x.p, x.text.length, x.phase]), [[0, 16, 'binding'], [1, 500, 'binding']]);
  assert.equal(notes[0].text, '<b>Too slow?</b>');
  moves.push({ t: 'unnote', p: 0, n: first });
  assert.equal(replay(moves).notes.length, 1);
  moves.push({ ...opening(10).at(-1) });
  assert.deepEqual(replay(moves).notes, []);
});

/** A Schism table with the binding done, so the first Rift is open. */
function schism(ending, seed = 5, first = 0) {
  let s = deal({ seed, first, at: T0, game: 'schism', ending });
  for (const p of [0, 1]) s = apply(s, { t: 'bind', p, card: s.players[p].hand[0] }, p);
  return s;
}
const cut = (s, size) => { const [a, ...rest] = s.rift.cards; return s.rift.tithe ? { t: 'sever', p: s.turn, tithe: a, shares: [rest.slice(0, size), rest.slice(size)] } : { t: 'sever', p: s.turn, tithe: null, shares: [s.rift.cards.slice(0, size), s.rift.cards.slice(size)] }; };

test('The Schism: one splits, the other chooses, and fewer cards takes the Severance and plays first', () => {
  let s = schism('rift');
  assert.deepEqual([s.rift.cards.length, s.rift.tithe, s.severance, s.turn, step(s)], [4, true, 0, 1, 'rift']);
  assert.deepEqual(check(s, { ...cut(s, 2), tithe: null, shares: [s.rift.cards, []] }).map((x) => x.k), ['noTithe']);
  assert.equal(apply(s, { ...cut(s, 2), shares: [[], []] }, 3), s, 'every card must be placed');
  assert.equal(apply(s, { t: 'draw', p: 1 }, 3), s, 'nothing else happens while a Rift is open');
  const m = cut(s, 2);
  s = apply(s, m, 3);
  assert.deepEqual([s.reserve.length, s.reserve[0], s.turn], [3, m.tithe, 0]);
  assert.equal(apply(s, { t: 'claim', p: 1, share: 0 }, 4), s, 'the splitter does not choose');

  const more = apply(s, { t: 'claim', p: 0, share: 0 }, 4);
  assert.deepEqual([more.severance, more.turn, more.players[0].hand.length, more.players[1].hand.length, step(more)], [1, 1, 8, 7, 'casting']);
  const fewer = apply(s, { t: 'claim', p: 0, share: 1 }, 4);
  assert.deepEqual([fewer.severance, fewer.turn], [0, 0]);
  assert.deepEqual(no(fewer, { t: 'draw' }), ['riftOnly']);

  s = apply(apply(more, { t: 'end', p: 1 }, 5), { t: 'end', p: 0 }, 6);
  assert.deepEqual([s.round, s.rift.cards.length, s.turn], [2, 4, 0], 'the player without the Severance splits the next Rift');
  assert.equal(totalCards(s), DECK_SIZE);
});

test('The Schism: equal shares leave the Severance; short Rifts; the last card has no Tithe', () => {
  for (const [left, tithe] of [[3, true], [2, true], [1, false]]) {
    let s = schism('rift');
    s.reserve.push(...s.source.splice(0), ...s.rift.cards.splice(left));
    if (left === 1) s.rift.tithe = false;
    s = apply(s, cut(s, 1), 3);
    s = apply(s, { t: 'claim', p: 0, share: 0 }, 4);
    assert.equal(s.severance, left === 3 ? 0 : 1);
    assert.deepEqual([s.phase, s.stats.emptiedBy, step(s), s.rift], ['drought', 'rift', 'learning', null], 'the Rift finishes, then the Drought begins');
    assert.equal(totalCards(s), DECK_SIZE);
  }
  let s = schism('rift');
  s.reserve.push(...s.source.splice(1)); // the next Rift finds a single card
  s = apply(apply(s, cut(s, 1), 3), { t: 'claim', p: 0, share: 0 }, 4);
  s = apply(apply(s, { t: 'end', p: s.turn }, 5), { t: 'end', p: 1 - s.turn }, 6);
  assert.deepEqual([s.rift.cards.length, s.rift.tithe], [1, false]);
});

test('The Schism Drought, both versions', () => {
  const dry = (ending, pool) => {
    let s = schism(ending);
    s.players[0].hand.push(...s.source.splice(0));
    s = apply(apply(s, cut(s, 2), 3), { t: 'claim', p: 0, share: 1 }, 4); // seat 0 keeps the Severance
    s.players[0].hand.push(...s.released.splice(pool));
    assert.deepEqual(no(s, { t: 'end' }), [], 'both already had a share this round');
    return apply(apply(s, { t: 'end', p: 0 }, 5), { t: 'end', p: 1 }, 6);
  };
  let s = dry('rift', 3);
  assert.deepEqual([s.rift.cards.length, s.rift.tithe], [3, false]);
  s = apply(apply(s, cut(s, 3), 7), { t: 'claim', p: 0, share: 0 }, 8);
  assert.deepEqual([s.turn, s.lastTurn], [1, true]);
  s = apply(s, { t: 'end', p: 1 }, 9);
  assert.deepEqual([s.phase, s.turn], ['drought', 0], 'the last Rift still gives both players a turn');
  assert.equal(apply(s, { t: 'end', p: 0 }, 10).phase, 'over');

  s = dry('draw', 3);
  assert.deepEqual([s.rift, s.turn, s.collected, step(s)], [null, 0, false, 'collection']);
  const had = s.players[0].hand.length;
  s = apply(s, { t: 'draw', p: 0 }, 7);
  assert.deepEqual([s.players[0].hand.length - had, s.released.length], [2, 1]);
  assert.deepEqual(no(s, { t: 'draw' }), ['collected']);
  s = apply(apply(s, { t: 'end', p: 0 }, 8), { t: 'draw', p: 1 }, 9);
  assert.equal(apply(s, { t: 'end', p: 1 }, 10).phase, 'over', 'whoever draws the last card finishes, then it ends');
});

// ── The Schools ─────────────────────────────────────────────────────────────────────
const as = (school, setup) => { const s = rig(setup); s.expansion = 'schools'; s.players[0].school = school; return s; };

test('The Schools: four on offer, the second player picks first, then the game is set up as normal', () => {
  let s = deal({ seed: 3, first: 0, at: T0, game: 'schools' });
  assert.deepEqual([s.phase, s.market.length, s.turn], ['schools', 4, 1]);
  assert.equal(apply(s, { t: 'school', p: 0, school: s.market[0] }, 1), s, 'not first');
  s = apply(s, { t: 'school', p: 1, school: s.market[0] }, 1);
  s = apply(s, { t: 'school', p: 0, school: s.market[0] }, 2);
  assert.deepEqual([s.phase, s.market.length], ['binding', 2]);
  for (const p of [0, 1]) s = apply(s, { t: 'bind', p, card: s.players[p].hand[0] }, 3 + p);
  assert.deepEqual([s.phase, s.turn], ['main', 0]);
});

test('Ashbinders and Depthseekers change what a cast does', () => {
  const three = ['void-05', 'flux-06', 'radiance-07'];
  let s = as('ashbinders', { hand: ['flux-01'], book: [three] });
  s = apply(s, { t: 'cast', p: 0, spell: 'b0' }, 1);
  assert.deepEqual(s.trade, { discard: 1, take: 1 });
  s = as('ashbinders', { hand: ['flux-01'], book: [['void-05', 'void-06', 'void-07']] });
  assert.equal(castEffect(s.players[0].book[0], 'ashbinders').discard, 2, 'a Perfect Transmutation is not a Transfiguration');

  const six = ['void-01', 'void-03', 'void-05', 'void-07', 'void-09', 'void-11'];
  s = as('depthseekers', { book: [six] });
  assert.equal(apply(s, { t: 'cast', p: 0, spell: 'b0' }, 1).players[0].hand.length, 2);
  assert.equal(apply(s, { t: 'cast', p: 0, spell: 'b0', extra: true }, 1).players[0].hand.length, 3);
  s = as('depthseekers', { book: [six], source: ['flux-01', 'flux-02'] });
  assert.deepEqual([no(s, { t: 'cast', spell: 'b0' }), no(s, { t: 'cast', spell: 'b0', extra: true })], [[], ['sourceShort']]);
});

test('Archivists draw 2 and keep 1', () => {
  let s = as('archivists', { source: ['flux-01', 'flux-02', 'flux-03'], collected: false });
  s = apply(s, { t: 'draw', p: 0 }, 1);
  assert.deepEqual([s.peek.kind, s.peek.cards, totalCards(s)], ['archive', ['flux-01', 'flux-02'], DECK_SIZE]);
  assert.equal(apply(s, { t: 'end', p: 0 }, 2), s, 'choose first');
  assert.deepEqual(apply(s, { t: 'choose', p: 0, card: 'flux-02', bottom: true }, 2).source, ['flux-03', 'flux-01']);
  assert.deepEqual(apply(s, { t: 'choose', p: 0, card: 'flux-02' }, 2).source, ['flux-01', 'flux-03']);
  s = apply(as('archivists', { source: ['flux-01'], collected: false }), { t: 'draw', p: 0 }, 1);
  assert.deepEqual([s.peek, s.phase], [null, 'drought']);
});

test('Chronomancers may collect after casting, even into the Drought', () => {
  const setup = { hand: ['void-01', 'void-02', 'void-04'], book: [['flux-02', 'flux-06', 'flux-08']], collected: false };
  let s = apply(as('chronomancers', setup), { t: 'delay', p: 0 }, 1);
  assert.equal(step(s), 'casting');
  assert.deepEqual(no(s, { t: 'cast', spell: 'b0' }), []);
  s = apply(s, { t: 'cast', p: 0, spell: 'b0' }, 2);
  assert.deepEqual(no(s, { t: 'learn', cards: ['void-01', 'void-02', 'void-04'] }), ['collectFirst']);
  s = apply(s, { t: 'draw', p: 0 }, 3);
  assert.equal(step(s), 'learning');
  assert.equal(countersLeft(s, 0), 1, 'Recall gives the counter back');
  assert.ok(no(s, { t: 'cast', spell: 'b0' }).includes('castAfterLearning'));

  s = apply(as('chronomancers', { ...setup, source: ['aether-01'] }), { t: 'delay', p: 0 }, 1);
  s = apply(s, { t: 'cast', p: 0, spell: 'b0' }, 2);
  assert.deepEqual([s.phase, s.collected, step(s)], ['drought', false, 'collection']);
  s = apply(s, { t: 'draw', p: 0 }, 3);
  assert.equal(step(s), 'learning');
});

test('Menders may trade one returned card with the Array', () => {
  let s = as('menders', { book: [['void-04', 'void-05', 'void-06', 'void-07']], source: ['flux-01', 'flux-02'] });
  s = apply(s, { t: 'unlearn', p: 0, spell: 'b0', cards: ['void-07'] }, 1);
  assert.deepEqual(s.swap, ['void-07']);
  const want = s.array[1];
  const done = apply(s, { t: 'swap', p: 0, give: 'void-07', take: want }, 2);
  assert.deepEqual([done.array[1], done.players[0].hand, done.source.length, done.swap], ['void-07', [want], 2, null], 'no refill');
  assert.equal(apply(done, { t: 'swap', p: 0, give: want, take: done.array[0] }, 3), done, 'once per Unlearn');
});

test('Harmonists choose which of two cards refills the slot', () => {
  let s = as('harmonists', { source: ['flux-01', 'flux-02', 'flux-03'], collected: false });
  s = apply(s, { t: 'take', p: 0, card: s.array[2] }, 1);
  assert.deepEqual([s.peek.kind, s.array[2], totalCards(s)], ['refill', null, DECK_SIZE]);
  s = apply(s, { t: 'choose', p: 0, card: 'flux-02' }, 2);
  assert.deepEqual([s.array[2], s.source], ['flux-02', ['flux-01', 'flux-03']]);
  s = as('harmonists', { source: ['flux-01'], collected: false });
  assert.equal(apply(s, { t: 'take', p: 0, card: s.array[2] }, 1).phase, 'drought');
});

test('Lucent Order may number the wilds again when a run grows', () => {
  const setup = { hand: ['void-07'], book: [['void-05', 'void-06', 'wild-1', 'void-08']] };
  const m = { t: 'empower', spell: 'b0', cards: ['void-07'], pick: { kind: 'perfect', lo: 5 } };
  const s = as('lucent', setup);
  assert.deepEqual(no(s, m), []);
  const grown = apply(s, { p: 0, ...m }, 1).players[0].book[0];
  assert.deepEqual([grown.kind, grown.as], ['perfect', { 'wild-1': 9 }]);
  assert.equal(apply(as('menders', setup), { p: 0, ...m, pick: null }, 1).players[0].book[0].kind, 'conjuration', 'others must keep the wild as 7');
});

test('Gravewrights set a card aside before the shuffle, and collect it next', () => {
  // The other player empties the Source; the Gravewright is asked before the Drought begins.
  let s = rig({ source: ['flux-01'], reserve: ['void-09', 'void-10'], collected: false });
  s.players[1].school = 'gravewrights';
  s = apply(s, { t: 'draw', p: 0 }, 1);
  assert.deepEqual([s.phase, s.peek.kind, actor(s)], ['main', 'aside', 1]);
  assert.equal(apply(s, { t: 'end', p: 0 }, 2), s);
  s = apply(s, { t: 'choose', p: 1, card: 'void-10' }, 2);
  assert.deepEqual([s.phase, s.stats.emptiedBy, s.turn, s.released.includes('void-10'), totalCards(s)], ['drought', 0, 0, false, DECK_SIZE]);
  const pool = s.released.length;
  s = apply(apply(s, { t: 'end', p: 0 }, 3), { t: 'draw', p: 1 }, 4);
  assert.deepEqual([s.players[1].hand.includes('void-10'), s.released.length], [true, pool]);
});

test('Leans', () => {
  const book = [['void-04', 'void-05', 'void-06', 'void-07', 'void-08'], ['radiance-01', 'flux-02', 'aether-03'], ['radiance-09', 'flux-09', 'wild-1'], ['aether-05', 'aether-07', 'aether-10', 'aether-12', 'aether-14', 'aether-15']];
  const want = { ashbinders: 1, depthseekers: 2, archivists: 2, chronomancers: 2, menders: 4, harmonists: 4, lucent: 2, gravewrights: 2 };
  assert.deepEqual(Object.keys(want).sort(), SCHOOLS.slice().sort());
  for (const [school, points] of Object.entries(want)) assert.equal(lean(as(school, { book }), 0), points, school);
  const s = as('menders', { book });
  assert.equal(summary(s).players[0].total, 18 + 3 + 4 + 3 + 4);
});

// ── The Last Rites ──────────────────────────────────────────────────────────────────
const rites = (setup) => { const s = rig({ phase: 'drought', ...setup }); s.released = [...s.source, ...s.array, ...s.reserve]; Object.assign(s, { expansion: 'rites', rites: {}, dryTurn: true, source: [], array: [], reserve: [] }); return s; };
const rite = (s, key, cards, more) => ({ t: 'rite', p: 0, rite: key, cards, ...more });

test('Rites: when, how often and what they cost', () => {
  let s = rites({ hand: ['void-01', 'void-04', 'flux-04', 'wild-1', 'aether-04'], book: [['void-05', 'void-06', 'void-07']] });
  assert.ok(paysFor('binding', ['void-01', 'void-04'], []) && paysFor('binding', ['void-01', 'wild-1'], []) && !paysFor('binding', ['void-01', 'flux-04'], []));
  assert.ok(paysFor('transposition', ['void-04', 'flux-04'], []) && !paysFor('transposition', ['void-01', 'void-04'], []));
  const m = rite(s, 'binding', ['void-01', 'void-04'], { spell: 'b0' });
  assert.deepEqual(check(s, m), []);
  assert.deepEqual(check({ ...s, dryTurn: false }, m).map((x) => x.k), ['riteEarly']);
  s = apply(s, m, 1);
  assert.deepEqual([score(s, 0), s.players[0].book[0].sealed, s.banished.length, totalCards(s)], [7, true, 2, DECK_SIZE]);
  assert.ok(no(s, { t: 'unlearn', spell: 'b0', cards: ['void-07'] }).includes('sealed'));
  assert.equal(apply(s, m, 2), s, 'each Rite once per game');
  assert.deepEqual(check(s, rite(s, 'grave', ['flux-04'])).map((x) => x.k), ['riteTurn']);
  s.riteDone = false; s.players[0].rites.push({ rite: 'x', pts: 0 });
  assert.deepEqual(check(s, rite(s, 'grave', ['flux-04'])).map((x) => x.k), ['riteLimit']);
});

test('Final Pattern, Ash and Sundering', () => {
  const hand = ['flux-01', 'flux-04', 'flux-08', 'aether-04', 'aether-09'];
  let s = rites({ hand, book: [['void-05', 'void-06', 'void-07']] });
  assert.deepEqual(check(s, rite(s, 'pattern', hand.slice(0, 3))).map((x) => x.k), ['riteNeeds']);
  assert.equal(apply(s, rite(s, 'ash', hand), 1).players[0].ritePts, 2);
  const done = apply(s, rite(s, 'sundering', [], { spell: 'b0' }), 1);
  assert.deepEqual([done.players[0].ritePts, done.players[0].book.length, done.banished.length], [9, 0, 3]);
  s = rites({ book: [['radiance-09', 'flux-09', 'void-09']], counters: 2 });
  assert.deepEqual(check(s, rite(s, 'sundering', [], { spell: 'b0' })), []);
  assert.equal(apply(s, rite(s, 'sundering', [], { spell: 'b0' }), 1).players[0].counters, 1);
  assert.deepEqual(check({ ...s, used: 2 }, rite(s, 'sundering', [], { spell: 'b0' })).map((x) => x.k), ['riteLoss']);
});

test('Transposition: the draft’s own example', () => {
  let s = rites({ hand: ['flux-04', 'void-04', 'radiance-15'], book: [['radiance-10', 'flux-11', 'void-12', 'aether-13']] });
  s = apply(s, rite(s, 'transposition', ['flux-04', 'void-04'], { card: 'radiance-15', by: -1 }), 1);
  const id = s.players[0].hand[0];
  assert.deepEqual([card(id).v, card(id).e], [14, 'radiance']);
  assert.deepEqual(no(s, { t: 'end' }), ['shiftUnused']);
  assert.equal(apply(s, { t: 'end', p: 0 }, 2).players[0].hand[0], 'radiance-15');
  s = apply(s, { t: 'empower', p: 0, spell: 'b0', cards: [id], pick: null }, 2);
  assert.deepEqual([s.players[0].book[0].kind, s.players[0].book[0].cards.length], ['transfiguration', 5]);
  s.used = 0;
  s = apply(s, { t: 'unlearn', p: 0, spell: 'b0', cards: [id] }, 3);
  assert.deepEqual(s.players[0].hand, ['radiance-15'], 'back in hand, it has its own number again');
  assert.equal(totalCards(s), DECK_SIZE);
});

test('Grave-Song, Silence and Long Dusk', () => {
  let s = rites({ hand: ['flux-04', 'void-04', 'radiance-15', 'void-01', 'void-02', 'void-03'] });
  let g = apply(s, rite(s, 'grave', ['flux-04']), 1);
  g = apply(g, { t: 'end', p: 0 }, 2);
  g = apply(apply(g, { t: 'draw', p: 1 }, 3), { t: 'end', p: 1 }, 4);
  const top = g.released.slice(0, 3);
  g = apply(g, { t: 'draw', p: 0 }, 5);
  assert.deepEqual([g.peek.kind, g.peek.cards], ['song', top]);
  g = apply(g, { t: 'choose', p: 0, card: top[1], rest: [top[2], top[0]] }, 6);
  assert.deepEqual(g.released.slice(0, 2), [top[2], top[0]]);
  assert.equal(totalCards(g), DECK_SIZE);

  const q = apply(s, rite(s, 'silence', ['void-01', 'void-02', 'void-03'], { target: 'ash' }), 1);
  assert.equal(apply({ ...q, riteDone: false }, rite(q, 'ash', q.players[0].hand), 2).phase, 'drought');
  assert.deepEqual(Object.keys(q.rites).sort(), ['ash', 'silence']);

  const pool = s.released.length;
  let d = apply(s, rite(s, 'dusk', ['void-01', 'void-02']), 1);
  assert.deepEqual([d.peek.kind, actor(d)], ['dusk', 0]);
  d = apply(d, { t: 'choose', p: 0, card: 'radiance-15' }, 2);
  assert.equal(actor(d), 1);
  d = apply(d, { t: 'choose', p: 1, card: null }, 3);
  assert.deepEqual([d.peek, d.released.length, d.released.includes('radiance-15')], [null, pool + 1, true]);
  assert.deepEqual(check({ ...s, lastTurn: true }, rite(s, 'dusk', ['void-01', 'void-02'])).map((x) => x.k), ['duskLast']);
});

test('three seats: who can sit, who is dealt in, and which games allow it', () => {
  const sit = (id) => ({ t: 'sit', id, name: id });
  const start3 = { t: 'start', v: versionFor(3), seed: 4, first: 2, at: T0 };
  const three = replay([sit('a'), sit('b'), sit('c'), sit('d'), start3]);
  assert.deepEqual(three.seats.map((x) => x.id), ['a', 'b', 'c', 'd']);
  const s = three.table;
  assert.deepEqual([s.players.length, s.source.length, s.array.length, s.turn], [3, 36, 5, 2]);
  assert.equal(totalCards(s), DECK_SIZE);
  assert.equal(replay([sit('a'), sit('b'), sit('c'), { ...start3, game: 'schism', ending: 'rift' }]).table, null);

  // A page from before three seats existed deals for two; everyone must agree with it.
  assert.equal(replay([sit('a'), sit('b'), sit('c'), { ...start3, v: versionFor(2), first: 0 }]).table.players.length, 2);

  const two = [sit('a'), sit('b'), { ...start3, v: versionFor(2), first: 0 }, sit('c')];
  assert.equal(replay(two).seats.length, 2, 'not in the middle of a game');
  const after = replay([...two, { t: 'finish', p: 0, at: T0 }, sit('c')]);
  assert.deepEqual([after.seats.length, after.table.players.length], [3, 2], 'in the next deal, not this one');
});

test('four to six seats: the right deck, starting counters and Enchantments', () => {
  const sit = (id) => ({ t: 'sit', id, name: id });
  const at = (n, more = {}) => replay([...['a', 'b', 'c', 'd', 'e', 'f', 'g'].slice(0, n).map(sit), { t: 'start', v: versionFor(Math.min(n, 6), more.game), seed: 4, first: 1, at: T0, ...more }]);
  const shape = (s) => [s.players.length, totalCards(s), s.source.length, s.players[0].counters, s.players[0].hand.length];
  assert.deepEqual(shape(at(4).table), [4, 62, 29, 1, 7]);
  assert.deepEqual(shape(at(5).table), [5, 79, 39, 2, 7]);
  assert.deepEqual(shape(at(6).table), [6, 79, 32, 2, 7]);
  assert.deepEqual([at(7).seats.length, at(7).table.players.length], [6, 6], 'nobody else can sit');
  assert.equal(at(6, { game: 'schools' }).table.market.length, 8);
  assert.equal(at(4, { game: 'schism', ending: 'rift' }).table, null);
  assert.ok(canReplay(versionFor(4)) && ![2, 3].map((n) => versionFor(n)).concat(versionFor(2, 'duels'), versionFor(3, 'seals')).includes(versionFor(4, 'duels')), 'a page from before four seats asks to be reloaded');
  const five = ['void-09', 'flux-09', 'radiance-09', 'aether-09', 'echo-09'];
  const kind = (ids, n) => readings(ids, null, enchMaxFor(n)).map((r) => [r.kind, r.pts]);
  assert.deepEqual(kind(five, 5), [['enchantment', 16]]);
  assert.deepEqual(kind([...five.slice(0, 4), 'wild-1'], 4), [], 'four at most with up to four players');
  assert.deepEqual(kind([...five, 'wild-1'], 6), []);
  // On the table: a fifth card brings the counters up from +3 to +5 next turn.
  const s = structuredClone(at(5).table);
  Object.assign(s, { phase: 'main', turn: 0, collected: true });
  s.players[0].hand = ['echo-09']; s.players[0].book = [{ id: 'x', kind: 'enchantment', as: {}, lo: null, cards: five.slice(0, 4) }];
  const next = apply(s, { t: 'empower', p: 0, spell: 'x', cards: ['echo-09'] }, 9);
  assert.deepEqual([next.players[0].book[0].kind, next.players[0].book[0].cards.length, next.players[0].soon], ['enchantment', 5, 2]);
});

test('four or more: duels only with the players beside you, Echo fits any form, and the Spanning Arc needs one energy fewer than the deck', () => {
  const s = { players: Array(5).fill({}) };
  assert.deepEqual([neighbours(s, 0), neighbours({ players: [1, 2, 3] }, 1), neighbours({ players: [1, 2] }, 1)], [[1, 4], [2, 0], [0]]);
  assert.ok(Object.keys(FORMS).every((f) => fitsForm('echo-03', f)));
  const arc = [{ id: 'a', kind: 'transfiguration', cards: ['void-04', 'flux-05', 'radiance-06', 'void-07'] }];
  assert.deepEqual([ritualFits('breadth', arc, 4).length, ritualFits('breadth', arc, 5).length], [1, 0]);
  assert.equal(ritualFits('breadth', [{ ...arc[0], cards: ['void-04', 'flux-05', 'radiance-06', 'echo-07'] }], 6).length, 1);
});

test('three players: Schools are picked in reverse turn order, and turns go round', () => {
  let s = deal({ seed: 8, first: 1, at: T0, game: 'schools' }, 3);
  assert.equal(s.market.length, 5);
  const order = [];
  while (s.phase === 'schools') { order.push(s.turn); s = apply(s, { t: 'school', p: s.turn, school: s.market[0] }, 1); }
  assert.deepEqual(order, [0, 2, 1]);
  s = deal({ seed: 8, first: 1, at: T0 }, 3);
  for (const p of [2, 0, 1]) s = apply(s, { t: 'bind', p, card: s.players[p].hand[0] }, 5);
  const turns = [];
  for (let i = 0; i < 4; i++) { turns.push([s.turn, s.round]); s = apply(apply(s, { t: 'draw', p: s.turn }, 9), { t: 'end', p: s.turn }, 10); }
  assert.deepEqual(turns, [[1, 1], [2, 1], [0, 1], [1, 2]]);
});

// ── Spell Duels ─────────────────────────────────────────────────────────────────────
/** Seat 0 to move, holding `hand`; seat 1 holds `theirs`. Three seats unless told otherwise. */
function ring({ hand = [], theirs = [], book = [], theirBook = [], array, source = [], seats = 3 }) {
  const s = deal({ seed: 5, first: 0, at: T0, game: 'duels' }, seats);
  let rest = fullDeck().filter((id) => ![...hand, ...theirs, ...source, ...(array || []), ...book.flat(), ...theirBook.flat()].includes(id));
  const make = (list, tag) => list.map((cards, i) => { const r = readings(cards)[0]; return { id: tag + i, kind: r.kind, as: r.as, lo: r.lo, cards }; });
  Object.assign(s.players[0], { hand, book: make(book, 'a') }); Object.assign(s.players[1], { hand: theirs, book: make(theirBook, 'b') });
  if (seats > 2) s.players[2].hand = rest.splice(0, 3);
  s.array = array || rest.splice(0, 5); s.source = [...source, ...rest.splice(0, 6)]; s.reserve = rest;
  s.phase = 'main'; s.collected = true;
  assert.equal(totalCards(s), DECK_SIZE);
  return s;
}
const fight = (s, form, card, guard, spell) => { const open = apply(s, { t: 'duel', p: 0, target: 1, form, card, spell }, 1); assert.equal(open.peek.p, 1); return apply(open, { t: 'choose', p: 1, card: guard }, 2); };

test('Spell Duels: the higher number wins, ties go to the defender, a wild is 14, a wrong energy loses', () => {
  const result = (card, guard, form = 'flare') => fight(ring({ hand: [card, 'void-01'], theirs: [guard, 'void-02'].filter(Boolean) }), form, card, guard).duel.result;
  assert.equal(result('radiance-09', 'flux-08'), 'strike');
  assert.equal(result('radiance-09', 'flux-09'), 'parry');
  assert.equal(result('wild-1', 'flux-13'), 'strike');
  assert.equal(result('wild-1', 'flux-14'), 'parry');
  assert.equal(result('radiance-15', 'wild-1'), 'strike');
  assert.equal(result('aether-15', 'flux-01'), 'parry');
  assert.equal(result('aether-15', null), 'fizzle');
  assert.equal(result('radiance-01', null), 'yield');
});

test('Spell Duels: when you can start one, and what it ends', () => {
  let s = ring({ hand: ['radiance-09', 'void-01'], theirs: ['flux-08'], book: [['void-03', 'void-05', 'void-09']] });
  const duel = { t: 'duel', target: 1, form: 'flare', card: 'radiance-09' };
  assert.ok(canDuel(s, 0));
  assert.deepEqual(no(s, duel), []);
  assert.deepEqual([no({ ...s, collected: false }, duel), no({ ...s, used: 1 }, duel)], [['collectFirst'], ['duelLate']]);
  assert.equal(apply(s, { ...duel, p: 0, target: 0 }, 1), s, 'not yourself');
  assert.equal(apply({ ...s, phase: 'drought', released: ['x'] }, { ...duel, p: 0 }, 1).duel, null, 'not in the Drought');
  s = fight(s, 'flare', 'radiance-09', null);
  assert.deepEqual([s.peek.kind, s.peek.p, s.players[0].hand.length], ['toss', 0, 2], 'draws 1, then discards 1');
  s = apply(s, { t: 'choose', p: 0, card: 'void-01' }, 3);
  assert.deepEqual([s.peek, s.duel.done, s.players[1].warded, step(s), s.reserve[0]], [null, true, true, 'learning', 'void-01']);
  assert.deepEqual([no(s, { t: 'cast', spell: 'a0' }), no(s, duel)], [['castAfterDuel'], ['duelTwice', 'warded']]);
  assert.ok(!canDuel(s, 0));
  s = apply(s, { t: 'end', p: 0 }, 4);
  assert.deepEqual([s.players[1].warded, s.duel, s.dueled], [false, null, false], 'their turn starts');
});

test('Spell Duels: the winner takes either card with three; with two, neither', () => {
  const setup = { hand: ['void-09', 'void-01'], theirs: ['flux-08', 'flux-02'] };
  let s = fight(ring(setup), 'dampen', 'void-09', 'flux-08');
  assert.deepEqual([s.peek.kind, s.peek.p], ['spoils', 0]);
  assert.equal(totalCards(s), DECK_SIZE);
  s = apply(s, { t: 'choose', p: 0, card: 'flux-08' }, 3);
  assert.deepEqual([s.players[0].hand, s.reserve[0], s.peek.kind, s.peek.p], [['void-01', 'flux-08'], 'void-09', 'toss', 1]);
  s = fight(ring({ ...setup, seats: 2 }), 'dampen', 'void-09', 'flux-08');
  assert.deepEqual([s.players[0].hand, s.reserve.slice(0, 2), s.peek.kind], [['void-01'], ['void-09', 'flux-08'], 'toss']);
  s = fight(ring({ hand: ['void-09'], theirs: ['flux-08'], seats: 2 }), 'dampen', 'void-09', 'flux-08');
  assert.deepEqual([s.peek, s.duel.done], [null, true], 'an empty hand has nothing to discard');
});

test('Spell Duels: Displace swaps with the Array and never touches the Source', () => {
  const array = ['void-10', 'void-11', 'void-12', 'void-13', 'void-14'];
  let s = fight(ring({ hand: ['flux-02'], theirs: ['flux-08', 'aether-01', 'aether-02'], array, seats: 2 }), 'displace', 'flux-02', 'flux-08');
  assert.deepEqual([s.peek.kind, s.peek.p, s.peek.left], ['displace', 1, 2]);
  const before = s.source.length;
  s = apply(s, { t: 'choose', p: 1, give: 'aether-01', take: 'void-11' }, 3);
  assert.deepEqual([s.array[1], s.players[1].hand, s.peek.left, s.source.length], ['aether-01', ['aether-02', 'void-11'], 1, before]);
  assert.equal(apply(s, { t: 'choose', p: 1 }, 4).peek, null, 'may stop');
});

test('Spell Duels: an Imprint pays its owner after the spell, and when it goes', () => {
  const setup = { hand: ['aether-09', 'void-01'], theirs: ['flux-01', 'flux-02'], theirBook: [['void-05', 'flux-06', 'radiance-07'], ['void-02', 'flux-02', 'aether-02'].map((x) => x.replace('flux-02', 'radiance-02'))] };
  let s = ring(setup);
  assert.equal(apply(s, { t: 'duel', p: 0, target: 1, form: 'imprint', card: 'aether-09', spell: 'b1' }, 1), s, 'not on an Enchantment');
  s = fight(s, 'imprint', 'aether-09', null, 'b0');
  assert.deepEqual(s.imprints, [{ p: 0, q: 1, spell: 'b0' }]);
  s = apply(apply(s, { t: 'end', p: 0 }, 3), { t: 'draw', p: 1 }, 4);
  const skipped = apply(apply(apply(s, { t: 'end', p: 1 }, 5), { t: 'draw', p: 2 }, 6), { t: 'end', p: 2 }, 7);
  assert.deepEqual([skipped.turn, skipped.imprints], [0, []], 'gone when its owner’s next turn starts');
  assert.deepEqual(apply(s, { t: 'unlearn', p: 1, spell: 'b0', cards: ['void-05'] }, 5).imprints, [], 'gone with the spell');
  s = apply(s, { t: 'cast', p: 1, spell: 'b0' }, 5);
  assert.equal(s.peek, null, 'the trade comes first');
  s = apply(s, { t: 'discard', p: 1, cards: ['flux-01', 'flux-02'] }, 6);
  s = apply(s, { t: 'take', p: 1, card: s.array[0] }, 7);
  assert.deepEqual([s.peek.kind, s.peek.p, s.players[0].hand.length, s.imprints], ['toss', 0, 2, []]);
  s = apply(s, { t: 'choose', p: 0, card: 'void-01' }, 8);
  assert.deepEqual([s.peek, s.turn, s.players[1].warded], [null, 1, false]);

  // Won as the defender, on your own spell: it lasts through your next turn.
  s = fight(ring({ ...setup, hand: ['aether-01', 'void-01'], seats: 2 }), 'imprint', 'aether-01', 'flux-01', 'b0');
  assert.deepEqual([s.peek.kind, s.peek.p], ['mark', 1]);
  s = apply(apply(s, { t: 'choose', p: 1, spell: 'b0' }, 3), { t: 'end', p: 0 }, 4);
  assert.equal(s.imprints.length, 1);
  assert.equal(apply(apply(s, { t: 'draw', p: 1 }, 5), { t: 'end', p: 1 }, 6).imprints.length, 0);
});

test('Spell Duels: Flare can start the Drought, once the duel is over', () => {
  let s = ring({ hand: ['radiance-09', 'void-01'], theirs: ['flux-08'] });
  s.reserve.push(...s.source.splice(1));
  s.imprints = [{ p: 2, q: 0, spell: 'zz' }];
  s = fight(s, 'flare', 'radiance-09', null);
  assert.deepEqual([s.phase, s.source.length], ['main', 0]);
  s = apply(s, { t: 'choose', p: 0, card: 'void-01' }, 3);
  assert.deepEqual([s.phase, s.stats.emptiedBy, s.imprints, step(s)], ['drought', 0, [], 'learning']);
  assert.equal(totalCards(s), DECK_SIZE);
});

// ── Rituals & Mastery Seals ─────────────────────────────────────────────────────────
const RUN5 = ['void-01', 'flux-02', 'void-03', 'flux-04', 'void-05'];
const ARC4 = ['flux-05', 'radiance-06', 'void-07', 'flux-08'];
const CONJ4 = ['void-09', 'void-11', 'void-13', 'void-15'];
const ENCH = [['void-02', 'radiance-02', 'aether-02'], ['void-12', 'radiance-12', 'aether-12'], ['void-14', 'radiance-14', 'aether-14']];
/** A table where seat 0 holds these Seals: { key: [spell numbers] }. */
function sealed(setup, held = {}) {
  const s = rig(setup);
  s.expansion = 'seals';
  s.players[0].seals = Object.entries(held).map(([key, at]) => ({ key, spells: at.map((i) => 'b' + i) }));
  return s;
}
const keys = (s, p = 0) => s.players[p].seals.map((x) => x.key);

test('Rituals: what meets each one, and what never does', () => {
  const met = (...book) => sealChoices(sealed({ book }), 0).map((x) => x.key);
  assert.deepEqual(met(RUN5), ['continuity'], 'two energies are not enough for the Spanning Arc');
  assert.deepEqual(met(ARC4), ['breadth']);
  assert.deepEqual(met(['flux-05', 'radiance-06', 'wild-1', 'flux-08']), [], 'a wild has no energy');
  assert.deepEqual(met(CONJ4, ARC4, ENCH[0]), ['breadth', 'symmetry', 'note'], 'the example in the draft');
  assert.deepEqual(met(...ENCH), ['flame']);
  assert.deepEqual(met(['void-01', 'void-02', 'void-03', 'void-04', 'void-05', 'void-06', 'void-07']), [], 'never a Perfect Transmutation');
  assert.deepEqual(met([...CONJ4, 'void-01', 'void-03']), ['magnitude']);
  const four = [...ENCH, ['void-04', 'radiance-04', 'aether-04']].map((cards, i) => ({ id: 'b' + i, kind: 'enchantment', cards }));
  assert.equal(ritualFits('flame', four).length, 4, 'each set of three once');
});

test('Seals: up to 2 at the end of a turn, one spell each, gone when the shape or the Source goes', () => {
  let s = sealed({ hand: ['void-01', 'void-03'], book: [CONJ4, ARC4, ENCH[0]] });
  const end = (seals) => apply(s, { t: 'end', p: 0, seals }, 1);
  assert.deepEqual(keys(end([{ key: 'symmetry', spells: ['b0', 'b1'] }])), ['symmetry']);
  assert.deepEqual(keys(end([{ key: 'symmetry', spells: ['b0', 'b1'] }, { key: 'breadth', spells: ['b1'] }])), [], 'one spell, one Seal');
  assert.deepEqual(keys(end([{ key: 'flame', spells: ['b0', 'b1', 'b2'] }])), [], 'only what the Spellbook meets');

  s = sealed({ hand: ['void-01', 'void-03'], book: [CONJ4, ARC4, ENCH[0]] }, { symmetry: [0, 1] });
  const grown = apply(s, { t: 'empower', p: 0, spell: 'b0', cards: ['void-01'] }, 1);
  assert.deepEqual([keys(grown), grown.log.at(-1).k, grown.stats.seals.at(-1).k], [[], 'sealsLost', 'lost']);

  s = sealed({ book: [CONJ4, ARC4, ENCH[0]], source: ['flux-01'], collected: false }, { symmetry: [0, 1] });
  s = apply(s, { t: 'draw', p: 0 }, 1);
  assert.deepEqual([s.phase, keys(s), s.offer, sealChoices(s, 0).map((x) => x.key)], ['drought', [], false, ['note']]);
});

test('Continuity, Symmetry and Breadth', () => {
  let s = sealed({ hand: ['aether-01'], book: [RUN5], source: ['flux-10', 'flux-11', 'flux-12'], collected: false }, { continuity: [0] });
  s = apply(s, { t: 'draw', p: 0 }, 1);
  assert.ok(canContinue(s, 0));
  const used = apply(s, { t: 'continuity', p: 0, card: 'aether-01' }, 2);
  assert.deepEqual([used.players[0].hand, used.source, canContinue(used, 0)], [['flux-10', 'flux-11'], ['flux-12', 'aether-01'], false]);
  const late = apply(s, { t: 'cast', p: 0, spell: 'b0' }, 2);
  assert.equal(apply(late, { t: 'continuity', p: 0, card: 'aether-01' }, 3), late, 'only right after collecting');

  s = sealed({ book: [CONJ4, ARC4], array: ['flux-01', 'flux-02', 'flux-03', 'flux-04', 'flux-06'], source: ['aether-01', 'aether-02', 'aether-03'] }, { symmetry: [0, 1] });
  const plain = apply(s, { t: 'cast', p: 0, spell: 'b0' }, 1);
  const taken = apply(s, { t: 'cast', p: 0, spell: 'b0', from: 'flux-02' }, 1);
  assert.deepEqual([taken.players[0].hand.length, taken.source.length], [plain.players[0].hand.length, plain.source.length], 'the same number of cards');
  assert.deepEqual([taken.players[0].hand.includes('flux-02'), taken.array[1]], [true, 'aether-01']);

  s = sealed({ hand: ['aether-01', 'aether-02'], book: [ARC4], reserve: ['aether-10', 'aether-11', 'aether-12', 'aether-13'] }, { breadth: [0] });
  s = apply(s, { t: 'cast', p: 0, spell: 'b0' }, 1);
  assert.deepEqual(s.trade.look, ['aether-10', 'aether-11', 'aether-12']);
  const out = s.array[0];
  assert.deepEqual(no(s, { t: 'breadth', card: 'aether-11', out }), ['discardFirst']);
  s = apply(s, { t: 'discard', p: 0, cards: ['aether-01'] }, 2);
  assert.equal(apply(s, { t: 'breadth', p: 0, card: 'aether-01', out }, 3), s, 'not the card just discarded');
  const reserve = s.reserve.length; const source = s.source.length;
  s = apply(s, { t: 'breadth', p: 0, card: 'aether-11', out }, 3);
  assert.deepEqual([s.players[0].hand, s.reserve[0], s.reserve.length, s.source.length, s.trade], [['aether-02', 'aether-11'], out, reserve, source - 1, null]);
  assert.equal(totalCards(s), DECK_SIZE);
});

test('Inner Flame, Held Note and Magnitude', () => {
  let s = sealed({ book: ENCH, source: ['flux-10', 'flux-11', 'flux-12'], collected: false }, { flame: [0, 1, 2] });
  s = apply(s, { t: 'draw', p: 0 }, 1);
  assert.deepEqual([s.peek.kind, s.peek.cards], ['flame', ['flux-10']]);
  assert.deepEqual(apply(s, { t: 'choose', p: 0, card: 'flux-10' }, 2).players[0].hand, ['flux-10']);
  const under = apply(s, { t: 'choose', p: 0, card: 'flux-10', bottom: true }, 2);
  assert.deepEqual([under.players[0].hand, under.source], [['flux-11'], ['flux-12', 'flux-10']]);

  s = sealed({ hand: ['flux-09'], book: [CONJ4, ARC4, ENCH[0]] }, { note: [0, 1, 2] });
  const move = { t: 'empower', spell: 'b1', cards: ['flux-09'], back: 'flux-05' };
  assert.deepEqual(no(s, move), []);
  s = apply(s, { ...move, p: 0 }, 1);
  assert.deepEqual([s.players[0].hand, s.players[0].book[1].cards.length, keys(s)], [['flux-05'], 4, ['note']]);
  s = sealed({ hand: ['void-08'], book: [['void-07', 'void-09', 'void-11'], ARC4, ENCH[0]].map((x) => (x === ARC4 ? ['flux-05', 'radiance-06', 'aether-07'] : x)) }, { note: [0, 1, 2] });
  assert.deepEqual(no(s, { t: 'empower', spell: 'b0', cards: ['void-08'], back: 'void-11' }), ['sealBreaks'], 'it would become a Perfect Transmutation');

  const big = [...CONJ4, 'void-01', 'void-03', 'void-05'];
  s = sealed({ hand: ['void-07', 'flux-01'], book: [big] }, { magnitude: [0] });
  const swap = { give: 'void-01', take: 'void-07' };
  const next = apply(s, { t: 'reshape', p: 0, spells: ['b0'], groups: [{ cards: [...big.slice(0, 4), 'void-03', 'void-05', 'void-07'] }], swap }, 1);
  assert.deepEqual([next.players[0].hand, keys(next), totalCards(next)], [['flux-01', 'void-01'], ['magnitude'], DECK_SIZE]);
  assert.deepEqual(no(s, { t: 'reshape', spells: ['b0'], groups: [{ cards: big.slice(0, 4) }, { cards: ['void-03', 'void-05', 'void-07'] }], swap }), ['sealBreaks']);
});

const seen = new Set();
const powers = new Set(); // Schools whose power the story saw used
const GAMES = 100;
for (const [name, extra, seats = 2] of [['plain', {}], ['Schism, Rift ending', { game: 'schism', ending: 'rift' }], ['Schism, draw 2 ending', { game: 'schism', ending: 'draw' }], ['The Schools', { game: 'schools' }], ['The Last Rites', { game: 'rites' }], ['plain, three players', {}, 3], ['The Schools, three players', { game: 'schools' }, 3], ['The Last Rites, three players', { game: 'rites' }, 3], ['Spell Duels', { game: 'duels' }], ['Spell Duels, three players', { game: 'duels' }, 3], ['Rituals and Seals', { game: 'seals' }], ['Rituals and Seals, three players', { game: 'seals' }, 3], ['plain, four players', {}, 4], ['plain, five players', {}, 5], ['plain, six players', {}, 6], ['The Schools, six players', { game: 'schools' }, 6], ['The Last Rites, five players', { game: 'rites' }, 5], ['Spell Duels, six players', { game: 'duels' }, 6], ['Rituals and Seals, five players', { game: 'seals' }, 5]]) test(GAMES + ' random games finish, never lose a card, and replay the same: ' + name, () => {
  let x = 42;
  const rnd = (n) => { x = (x * 1103515245 + 12345) & 0x7fffffff; return (x >> 8) % n; };
  for (let g = 0; g < GAMES; g++) {
    const moves = opening(g + 1);
    if (!g) seen.clear();
    if (seats > 2) moves.splice(2, 0, ...['c', 'd', 'e', 'f'].slice(0, seats - 2).map((id) => ({ t: 'sit', id, name: id })));
    moves.at(-1).v = versionFor(seats, extra.game);
    Object.assign(moves.at(-1), extra, { first: g % seats });
    let s = replay(moves).table;
    const play = (m) => { const n = moves.length; const next = apply(s, m, n); if (next === s) return false; moves.push(m); s = next; assert.equal(totalCards(s), fullDeck(seats).length); return true; };
    while (s.phase === 'schools') play({ t: 'school', p: s.turn, school: s.market[rnd(s.market.length)] });
    for (const p of s.players.keys()) play({ t: 'bind', p, card: s.players[p].hand[rnd(7)] });
    assert.equal(s.players.length, seats);
    const hoard = s.expansion === 'seals' && g % 2; // the Inward Turn needs three Enchantments
    const answer = () => { while (s.peek) { const k = s.peek;
      if (['guard', 'toss', 'displace', 'mark'].includes(k.kind)) {
        const own = s.players[k.p]; const card = own.hand[rnd(own.hand.length || 1)]; const pass = !rnd(3);
        const spell = own.book.find(canImprint)?.id;
        assert.ok(play({ t: 'choose', p: k.p, ...{ guard: { card: pass ? null : card }, toss: { card }, displace: pass ? {} : { give: card, take: s.array[rnd(5)] }, mark: { spell: pass ? null : spell } }[k.kind] }));
        seen.add(k.imprint ? 'paid' : k.kind); continue;
      } const from = k.kind === 'dusk' ? s.players[k.p].hand : k.cards; assert.ok(play({ t: 'choose', p: k.p, card: from[rnd(from.length + (k.kind === 'dusk' ? 1 : 0))] ?? null, bottom: !rnd(2) })); seen.add(k.kind); } };
    for (let guard = 0; inPlay(s) && guard < 500; guard++) {
      answer();
      const p = s.turn;
      const hand = () => s.players[p].hand;
      const legal = (m) => { if (!inPlay(s) || s.turn !== p || check(s, { p, ...m }).length || !play({ p, ...m })) return false; answer(); return true; };
      if (s.players[p].school === 'chronomancers' && rnd(2)) legal({ t: 'delay' });
      if (s.rift) {
        assert.ok(s.rift.shares ? play({ t: 'claim', p, share: rnd(2) }) : play(cut(s, rnd(s.rift.cards.length))));
        if (!rnd(9)) { moves.push({ t: 'undo', n: replay(moves).undo.n }); s = replay(moves).table; }
        continue;
      }
      if (s.delayed) { /* cast first */ } else if (rnd(3) || s.phase === 'drought') legal({ t: 'draw' }); else legal({ t: 'take', card: s.array[rnd(5)] });
      if (canContinue(s, p) && rnd(4) && legal({ t: 'continuity', card: hand()[0] })) seen.add('continuity');
      for (const sp of s.players[p].book.slice()) if (sp.kind === 'conjuration' && holdsSeal(s, p, 'symmetry') && legal({ t: 'cast', spell: sp.id, from: s.array[rnd(5)] })) seen.add('symmetry'); else if (legal({ t: 'cast', spell: sp.id }) && s.trade) { legal({ t: 'discard', cards: hand().slice(0, s.trade.discard) }); if (s.trade.look && legal({ t: 'breadth', card: s.trade.look[0], out: s.array[rnd(5)] })) seen.add('breadth'); else legal({ t: 'take', card: s.array[rnd(5)] }); }
      if (s.delayed && !s.collected) { legal({ t: 'draw' }); seen.add('late'); }
      if (canDuel(s, p)) for (let i = 0; i < 6; i++) {
        const target = rnd(seats);
        if (target !== p && legal({ t: 'duel', target, form: Object.keys(FORMS)[rnd(4)], card: hand()[rnd(hand().length)], spell: s.players[target].book.find(canImprint)?.id })) break;
      }
      for (const sp of s.players[p].book.slice()) for (const c of hand().slice()) if (!hoard) legal({ t: 'empower', spell: sp.id, cards: [c] });
      if (holdsSeal(s, p, 'note')) for (const sp of s.players[p].book.slice()) for (const c of hand().slice()) for (const back of sp.cards.slice()) if (legal({ t: 'empower', spell: sp.id, cards: [c], back })) seen.add('note');
      if (holdsSeal(s, p, 'magnitude')) for (const sp of s.players[p].book.filter((x) => x.cards.length > 6)) for (const take of hand().slice()) { const cards = [...sp.cards.slice(1), take]; if (readings(cards).length && legal({ t: 'reshape', spells: [sp.id], groups: [{ cards }], swap: { give: sp.cards[0], take } })) { seen.add('magnitude'); break; } }
      const h = hand();
      out: for (let i = 0; i < h.length; i++) for (let j = 0; j < i; j++) for (let k = 0; k < j; k++) if (readings([h[i], h[j], h[k]]).some((r) => !hoard || r.kind === 'enchantment') && legal({ t: 'learn', cards: [h[i], h[j], h[k]] })) break out;
      if (!rnd(6) && s.players[p].book.length) legal({ t: 'unlearn', spell: s.players[p].book[0].id, cards: [s.players[p].book[0].cards[0]] });
      if (s.swap && legal({ t: 'swap', give: s.swap[0], take: s.array[0] })) seen.add('swap');
      if (s.rites && s.dryTurn && !s.riteDone) for (let i = 0, from = rnd(8); i < 8; i++) {
        const key = Object.keys(RITES)[(from + i) % 8];
        const all = hand();
        const pick = RITES[key].all ? all : all.filter((id, i) => i < 7).flatMap((a, i, l) => l.slice(i + 1).flatMap((b, j) => [[a], [a, b], ...l.slice(i + j + 2).map((c) => [a, b, c])])).find((c) => paysFor(key, c, all)) || [];
        const spare = all.filter((id) => !pick.includes(id));
        for (const sp of [{ id: null }, ...s.players[p].book]) if (legal({ t: 'rite', rite: key, cards: pick, spell: sp.id, target: ['ash', 'grave', 'dusk'][rnd(3)], card: spare[rnd(spare.length || 1)], by: 1 })) { seen.add(key); break; }
      }
      const undoable = !rnd(9) && replay(moves).undo;
      if (undoable) { moves.push({ t: 'undo', n: undoable.n }); s = replay(moves).table; if (!inPlay(s) || s.turn !== p || s.rift || s.peek) continue; if (!s.collected) legal({ t: 'draw' }); }
      const seals = [];
      if (s.expansion === 'seals') for (const { key, sets } of sealChoices(s, p)) if (seals.length < 2 && !sealsClash([...seals, { spells: sets[0] }])) seals.push({ key, spells: sets[0] });
      assert.ok(play({ p, t: 'end', at: T0 + 1000 * guard, ...(seals.length ? { seals } : {}) })); answer();
      if (seals.length && inPlay(s)) assert.equal(s.players[p].seals.length, seals.length);
    }
    assert.equal(s.phase, 'over', 'game ' + g + ' ended');
    const done = replay(moves);
    assert.deepEqual(done.table, s);
    const H = story(done.steps);
    assert.deepEqual(H.rounds.at(-1), s.players.map((_, p) => score(s, p)));
    assert.equal(H.rounds.length, s.round);
    assert.deepEqual(H.players.map((q) => Object.values(q.casts).reduce((a, b) => a + b, 0)), s.stats.spellsCast);
    assert.deepEqual(H.players.map((q) => q.counters.at(-1).n), s.players.map((q) => q.counters));
    const own = H.turns.filter((x) => !x.rift);
    assert.deepEqual(s.players.map((_, p) => own.filter((x) => x.p === p).at(-1).to), H.rounds.at(-1).map((n, p) => (own.at(-1).p === p ? n : own.filter((x) => x.p === p).at(-1).to)));
    assert.ok(own.every((x) => x.spareLearn >= 0 && (x.dry ? x.spareCast === null : x.spareCast >= 0)));
    assert.equal(own.reduce((n, x) => n + x.entries.filter((e) => e.k === 'cast').length, 0), s.stats.spellsCast.reduce((a, b) => a + b, 0));
    assert.equal(own.length, s.log.filter((e) => e.k === 'turn' || e.k === 'begins').length);
    H.players.forEach((q, p) => { if (q.school) powers.add(s.players[p].school); });
  }
  // With more seats, a Conjuration of 7 that can trade a card is too rare to count on.
  if (name.startsWith('Rituals')) assert.deepEqual([...seen, ...(seats > 3 ? ['magnitude'] : [])].filter((k, i, all) => all.indexOf(k) === i).sort(), ['breadth', 'continuity', 'flame', 'magnitude', 'note', 'symmetry']);
  if (name.startsWith('Spell Duels')) assert.deepEqual([...seen].sort(), ['displace', 'guard', 'mark', 'paid', ...(seats > 2 ? ['spoils'] : []), 'toss']);
  if (name.startsWith('The Schools')) assert.deepEqual([...powers].sort(), SCHOOLS.filter((k) => k !== 'depthseekers').sort());
  if (name.startsWith('The Schools')) assert.deepEqual([...seen].sort(), ['archive', 'aside', 'late', 'refill', 'swap']);
  if (name.startsWith('The Last Rites')) assert.deepEqual([...seen].sort(), [...Object.keys(RITES).filter((k) => k !== 'dusk'), 'dusk', 'song'].sort());
});

test('test rules: five cards from three players up, no wild in the opening Array, and no card lost', () => {
  for (let seats = 2; seats <= 6; seats++) {
    let replaced = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const now = deal({ seed, first: 0, at: T0 }, seats);
      const s = deal({ seed, first: 0, at: T0, rules: TEST_RULES }, seats);
      assert.deepEqual(s, deal({ seed, first: 0, at: T0, variant: 'deal5' }, seats), 'a game from before the switches is dealt the same');
      assert.ok(s.players.every((p) => p.hand.length === (seats > 2 ? 5 : 7)));
      assert.ok(s.array.length === 5 && !s.array.some((id) => id.startsWith('wild')));
      const all = [...s.players.flatMap((p) => p.hand), ...s.array, ...s.source];
      assert.deepEqual(all.sort(), fullDeck(seats).sort());
      if (seats === 2) { const wild = now.array.some((id) => id.startsWith('wild')); replaced += wild; if (!wild) assert.deepEqual({ ...s, rules: undefined }, { ...now, rules: undefined }); }
    }
    if (seats === 2) assert.ok(replaced > 10);
  }
});

test('test rules: a Drought round begins only with a card for everyone', () => {
  const at = (released, turn, rules = ['endcheck']) => { const s = rig({ phase: 'drought' }); return Object.assign(s, { players: [0, 1, 2].map(() => structuredClone(s.players[0])), first: 0, turn, rules, source: [], array: [], reserve: [], released: fullDeck().slice(0, released), stats: { ...s.stats, dryTurns: [0, 0, 0] } }); };
  const end = (s) => apply(s, { t: 'end', p: s.turn, at: T0 }, 9);
  assert.equal(end(at(2, 2)).phase, 'over');
  assert.deepEqual(end(at(2, 2)).log.at(-1), { p: 2, k: 'ended', left: 2 });
  assert.equal(end(at(3, 2)).phase, 'drought');
  assert.equal(end(at(2, 1)).phase, 'drought', 'the round is finished first');
  assert.equal(end(at(2, 2, [])).phase, 'drought', 'today’s rules play on');
  assert.deepEqual([finalRound(at(3, 1)), finalRound(at(4, 1)), finalRound(at(3, 1, []))], [true, false, false]);
});

test('rule switches: an older page asks to be reloaded, older games still replay, and only the plain game has them', () => {
  const sit = ['a', 'b', 'c', 'd'].map((id) => ({ t: 'sit', id, name: id }));
  const v = versionFor(4, null, { rules: TEST_RULES, computers: true });
  assert.ok(![2, 3, 4].some((n) => versionFor(n) === v) && versionFor(4, null, { computers: true }) !== v && canReplay(v));
  const start = (more) => replay([...sit, { t: 'start', v, seed: 3, first: 0, at: T0, ...more }]).table;
  const now = start({ rules: TEST_RULES });
  assert.deepEqual([now.players.length, now.rules, now.players[0].hand.length], [4, TEST_RULES, 5]);
  assert.deepEqual(start({ variant: 'deal5', v: versionFor(4).replace(/^\d+/, '7') }), now);
  assert.equal(start({ rules: TEST_RULES, game: 'duels' }), null);
  assert.equal(start({}).rules, undefined);
});

test('rule switches: each changes only its own rule, and nothing at player counts it isn’t for', () => {
  const at = (rules, seats) => deal({ seed: 11, first: 0, at: T0, rules }, seats);
  const facts = (s) => [s.players[0].hand.length, s.players[0].counters, totalCards(s)];
  for (let seats = 2; seats <= 6; seats++) {
    const today = facts(at([], seats));
    for (const key of Object.keys(SWITCHES)) {
      const s = at([key], seats);
      const want = today.slice();
      if (key === 'five' && seats > 2) want[0] = 5;
      if (key === 'counter' && seats > 4) want[1] = 1;
      if ((key === 'echo4' && seats === 4) || (key === 'echo3' && seats === 3)) want[2] = 79;
      assert.deepEqual(facts(s), want, key + ' at ' + seats);
      const idle = !rulesFor([key], seats).length;
      if (idle) assert.deepEqual(s, at([], seats), key + ' at ' + seats);
      assert.equal(hasRule(s, key), !idle);
    }
  }
  assert.deepEqual(at(['counter', 'nonsense', 'five'], 6).rules, ['five', 'counter'], 'known rules only, in one order');
});

test('Echo at three and four players, with 2 more wilds or without them', () => {
  const wilds = (rules, seats) => fullDeck(seats, rulesFor(rules, seats)).filter((id) => id.startsWith('wild')).length;
  for (const seats of [3, 4]) {
    const echo = 'echo' + seats;
    assert.deepEqual([[], [echo], [echo, 'fewwilds'], ['fewwilds']].map((x) => [fullDeck(seats, rulesFor(x, seats)).length, wilds(x, seats), enchMaxFor(seats, rulesFor(x, seats)), groupFor(seats, rulesFor(x, seats)).startingCounters]),
      [[62, 2, 4, 1], [79, 4, 5, 1], [77, 2, 5, 1], [62, 2, 4, 1]]);
  }
  assert.deepEqual([2, 3, 4, 5].map((n) => rulesFor(['echo3', 'echo4', 'fewwilds'], n)), [[], ['echo3', 'fewwilds'], ['echo4', 'fewwilds'], []]);
  // A page from before these decks asks to be reloaded; Echo at four as it was still plays on it.
  const v = (rules, seats) => versionFor(seats, null, { rules });
  assert.equal(v(['echo4'], 4), v(['five'], 4));
  for (const other of [v(['echo3'], 3), v(['echo4', 'fewwilds'], 4)]) { assert.notEqual(other, v(['five'], 4)); assert.ok(canReplay(other)); }
  const sit = ['a', 'b', 'c', 'd'].map((id) => ({ t: 'sit', id, name: id }));
  const rules = ['echo4', 'fewwilds'];
  const { table } = replay([...sit, { t: 'start', v: v(rules, 4), rules, seed: 3, first: 0, at: T0 }]);
  assert.deepEqual([table.players.length, totalCards(table), table.rules], [4, 77, rules]);
});

test('the new trade: discard 1 and take 1, or 2 from four cards, and the Array refills in between', () => {
  const rules = ['newtrade'];
  const fx = (kind, n, more) => castEffect({ kind, cards: Array(n) }, null, more);
  assert.deepEqual([3, 4, 9].map((n) => fx('transfiguration', n, { rules })), [{ draw: 0, discard: 1, take: 1 }, { draw: 0, discard: 1, take: 2 }, { draw: 0, discard: 1, take: 2 }]);
  assert.deepEqual([3, 4, 6].map((n) => fx('perfect', n, { rules })), [{ draw: 1, discard: 1, take: 1 }, { draw: 1, discard: 1, take: 2 }, { draw: 2, discard: 1, take: 2 }]);
  for (const kind of ['conjuration', 'enchantment']) assert.deepEqual(fx(kind, 4, { rules }), fx(kind, 4));
  const run = ['void-05', 'flux-06', 'void-07', 'aether-08'];
  let s = rig({ hand: ['radiance-01', 'radiance-02'], book: [run], collected: true });
  s.rules = rules;
  const [first, , third] = s.array;
  const go = (m) => { assert.deepEqual(check(s, { p: 0, ...m }), []); const next = apply(s, { p: 0, ...m }, 9); assert.notEqual(next, s); s = next; };
  go({ t: 'cast', spell: s.players[0].book[0].id });
  assert.deepEqual(s.trade, { discard: 1, take: 2 });
  go({ t: 'discard', cards: ['radiance-01'] }); go({ t: 'take', card: first });
  assert.deepEqual([s.trade.take, s.array.filter(Boolean).length], [1, 5]);
  go({ t: 'take', card: third });
  assert.deepEqual([s.trade, s.players[0].hand.length], [null, 3]);
});

test('rules fixed for a table last until changed, survive deals and Undo, and can be let go', () => {
  const sit = ['a', 'b'].map((id) => ({ t: 'sit', id, name: id }));
  const start = { t: 'start', v: versionFor(2, null, { rules: ['newtrade'] }), rules: ['newtrade'], seed: 3, first: 0, at: T0 };
  assert.equal(replay(sit).fixed, null);
  const moves = [...sit, { t: 'rules', rules: ['newtrade', 'five', 'nonsense'] }];
  assert.deepEqual(replay(moves).fixed, ['five', 'newtrade']);
  const bind = (p, s) => ({ t: 'bind', p, card: s.players[p].hand[0] });
  const dealt = [...moves, start]; dealt.push(bind(0, replay(dealt).table));
  const later = [...dealt, { t: 'rules', rules: [] }];
  assert.deepEqual([replay(later).fixed, replay(later).table.rules, replay(later).undo], [[], ['newtrade'], replay(dealt).undo], 'the game under way keeps its rules');
  assert.equal(replay([...later, { t: 'undo', n: 4, p: 0 }]).table.players[0].bound, null);
  assert.equal(replay([...later, { t: 'rules', rules: null }]).fixed, null);
});

test('the story of a game: scores by round, what each player did, and moves taken back left out', () => {
  const moves = opening(3);
  let r = replay(moves);
  const go = (m) => { moves.push({ at: T0 + 60000 * moves.length, ...m }); const next = replay(moves); assert.notEqual(next.table, r.table); r = next; return r.table; };
  for (const p of [0, 1]) go({ t: 'bind', p, card: r.table.players[p].hand[0] });
  for (let i = 0; i < 2; i++) { const p = r.table.turn; go({ t: i ? 'take' : 'draw', p, ...(i ? { card: r.table.array[0] } : {}) }); go({ t: 'end', p }); }
  const p = r.table.turn;
  go({ t: 'draw', p });
  const cards = r.table.players[p].hand.slice(0, 3);
  go({ t: 'learn', p, cards });
  go({ t: 'undo', n: r.undo.n, p });
  go({ t: 'learn', p, cards });
  go({ t: 'finish', p });
  const H = story(r.steps);
  assert.deepEqual([H.players[p].learn, H.players[p].source, H.players[1 - p].array, H.players[1 - p].learn], [1, 2, 1, 0]);
  assert.equal(H.rounds.length, 2);
  assert.deepEqual(H.rounds.at(-1), summary(r.table).players.map((x) => x.total));
  assert.equal(H.players[p].hand, r.table.players[p].hand.length);
  assert.equal(H.droughtAt, null);
  assert.deepEqual(H.turns.map((x) => [x.p, x.round, x.entries.map((e) => e.k)]), [[1 - p, 1, ['x']], [p, 1, ['x']], [p, 2, ['x']]].map((x, i) => [H.turns[i].p, x[1], [['drew'], ['took'], ['drew', 'learn', 'finish']][i]]));
  assert.deepEqual([H.turns[2].spareCast, H.turns[2].spareLearn, H.turns[2].hand], [1, 0, H.players[p].hand]);
});

test('answers after a game: only to our questions, the latest set counts, gone with the next deal', () => {
  const moves = opening(3);
  moves.push({ t: 'answer', p: 0, a: { fun: '5' } });
  assert.deepEqual(replay(moves).answers, {}, 'not during a game');
  moves.push({ t: 'finish', p: 0, at: T0 }, { t: 'answer', p: 0, a: { fun: '9', length: 'long', best: ' A big spell ', other: 'x' } });
  assert.deepEqual(replay(moves).answers, { 0: { length: 'long', best: 'A big spell' } });
  moves.push({ t: 'answer', p: 0, a: { fun: '4' } }, { t: 'answer', p: 1, a: null }, { t: 'answer', p: 7, a: { fun: '1' } });
  assert.deepEqual(replay(moves).answers, { 0: { fun: '4' } });
  moves.push(opening(4).at(-1));
  assert.deepEqual(replay(moves).answers, {});
});

test('the Depthseekers’ power counts only when they draw 3', () => {
  const s = rig({ book: [['void-01', 'void-03', 'void-05', 'void-07', 'void-09', 'void-12']] });
  s.players[0].school = 'depthseekers';
  const used = (extra) => story([{ s }, { s: apply(s, { t: 'cast', p: 0, spell: s.players[0].book[0].id, extra }, 1), p: 0, t: 'cast' }]).players[0].school;
  assert.deepEqual([used(true), used(false)], [1, 0]);
});

test('the page’s own names never hide the browser’s', () => {
  // Importing something called `history` once made "Open a new table" fail on the live site.
  const text = readFileSync(new URL('../table/app.js', import.meta.url), 'utf8');
  const imported = [...text.matchAll(/^import \{([^}]*)\}/gm)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(' as ').at(-1)));
  const declared = [...text.matchAll(/^(?:const|let|var|(?:async )?function) (\w+)/gm)].map((m) => m[1]);
  const browser = ['history', 'location', 'navigator', 'document', 'window', 'fetch', 'scrollTo', 'addEventListener', 'setTimeout', 'clearTimeout', 'CSS', 'performance', 'screen', 'name', 'event', 'open', 'close', 'print', 'stop', 'focus', 'blur', 'confirm', 'alert', 'prompt', 'status', 'origin', 'top', 'parent', 'self'];
  const used = (name) => new RegExp('(?<![\\w.])' + name + '\\.').test(text);
  assert.deepEqual([...imported, ...declared].filter((x) => browser.includes(x) && used(x)), []);
});

test('designer options: a button turns them on for this page, ?designer still does, and shared links never carry it', async () => {
  const text = readFileSync(new URL('../table/app.js', import.meta.url), 'utf8');
  const { S } = await import('../table/strings.en.js');
  assert.ok(S.switches.show && S.switches.title && S.switches.lobby);
  assert.match(text, /^let designer = new URLSearchParams\(location\.search\)\.has\('designer'\);$/m, 'old ?designer links open with the switches showing');
  assert.match(text, /btn\(S\.switches\.show, \(\) => \{\s*designer = true;/, 'the button turns them on');
  assert.match(text, /const designerOffer = \(redraw\) => \(designer \|\| game\.fixed \? null : designerButton\(redraw\)\);/, 'not offered once a table’s rules are fixed');
  assert.match(text, /const link = \(\) => location\.origin \+ location\.pathname \+ '#' \+ code;/, 'the link the table shares has no ?designer');
  assert.doesNotMatch(text, /store\.set\([^)]*designer/, 'it is never saved, so it stays on this page');
});

test('Trials results come back to the game they belong to', () => {
  const moves = opening(3);
  const g = replay(moves).table.startedAt;
  const run = { pack: 'C1', pts: [9, 14], win: [1], trials: [{ name: 'Energy Purity', win: [1, 7] }] };
  const trials = (m) => { moves.push({ t: 'trials', p: 0, g, id: 'a', ...m }); return replay(moves).trials; };
  assert.deepEqual(trials({ run }), [], 'not during a game');
  moves.push({ t: 'finish', p: 0, at: T0 });
  assert.deepEqual(trials({ g: g + 1, run }), [], 'another game');
  assert.deepEqual(trials({ run: { ...run, pts: [1] }, guess: 5, fair: 'maybe' }), [{ id: 'a', run: null, guess: {}, fair: {} }]);
  assert.deepEqual(trials({ run, guess: 0 }), [{ id: 'a', run: { ...run, trials: [{ name: 'Energy Purity', win: [1] }] }, guess: { 0: 0 }, fair: {} }]);
  trials({ p: 1, run, guess: 1 }); trials({ p: 1, fair: 'no' });
  const [one] = replay(moves).trials;
  assert.deepEqual([one.guess, one.fair], [{ 0: 0, 1: 1 }, { 1: 'no' }]);
  assert.equal(trials({ id: 'b', run }).length, 2);
  // The same result sent again, now with what everyone put in, fills in the one already there.
  const put = [{ p: 1, n: 11, of: 'Flux 11' }, { p: 0, n: null, of: 'Void 1' }];
  const full = trials({ run: { ...run, left: ['Void 2', ''], trials: [{ ...run.trials[0], put: [...put, { p: 9, n: 1, of: 'x' }] }] } });
  assert.equal(full.length, 2);
  assert.deepEqual([full[0].run.trials[0].put, full[0].run.left, full[0].guess], [put, ['Void 2', ''], { 0: 0, 1: 1 }]);
  moves.push(opening(4).at(-1));
  assert.deepEqual(replay(moves).trials, []);
});

test('an earlier game keeps its log, and can still be added to, after the next deal', () => {
  const moves = opening(3);
  const g = replay(moves).table.startedAt;
  moves.push({ t: 'note', p: 0, g, text: 'First game' }, { t: 'finish', p: 0, at: T0 + 60000 });
  const before = replay(moves);
  assert.deepEqual(pastGames(moves), []);
  const next = { ...opening(4).at(-1), at: T0 + 120000 };
  assert.equal(next.t, 'start');
  moves.push(next);
  assert.deepEqual(pastGames(moves).map((x) => x.table), [before.table]);
  assert.deepEqual(pastGames(moves)[0].notes, before.notes);
  // Said after the next deal, about the first game.
  const run = { pack: 'C1', pts: [9, 14], win: [1], trials: [] };
  moves.push({ t: 'answer', p: 1, g, a: { fun: '4' } }, { t: 'note', p: 1, g, text: 'Late thought' }, { t: 'trials', p: 0, g, id: 'a', run }, { t: 'note', p: 1, g: next.at, text: 'Second game' });
  const [first] = pastGames(moves);
  assert.deepEqual([first.answers, first.notes.map((x) => x.text), first.trials.length], [{ 1: { fun: '4' } }, ['First game', 'Late thought'], 1]);
  const now = replay(moves);
  assert.deepEqual([now.answers, now.notes.map((x) => x.text), now.trials, now.table], [{}, ['Second game'], [], replay([...moves.slice(0, moves.indexOf(next) + 1)]).table]);
  moves.push({ t: 'unnote', p: 1, g, n: first.notes[1].n });
  assert.deepEqual(pastGames(moves)[0].notes.map((x) => x.text), ['First game']);
  // A game dealt over before it ended has no scores to keep.
  moves.push({ ...next, at: T0 + 180000 });
  assert.equal(pastGames(moves).length, 1);
});

/** Plays whole games with simple legal moves, giving every step. */
function playOut(seats, seed, rules) {
  let s = deal({ seed, first: seed % seats, at: T0, rules }, seats);
  const steps = [{ s, n: 0 }];
  const go = (m) => { const next = apply(s, { ...m, at: T0 }, steps.length + 1); assert.notEqual(next, s, JSON.stringify(m)); s = next; steps.push({ s, n: steps.length, p: m.p }); };
  for (let p = 0; p < seats; p++) go({ t: 'bind', p, card: s.players[p].hand[0] });
  while (s.phase !== 'over') {
    const p = s.turn;
    go({ t: 'draw', p });
    const casty = s.phase === 'main' && s.players[p].book.find((x) => x.kind === 'conjuration');
    if (casty && !check(s, { t: 'cast', p, spell: casty.id }).length) go({ t: 'cast', p, spell: casty.id });
    const h = s.players[p].hand;
    const three = h.flatMap((a, i) => h.slice(i + 1).flatMap((b, j) => h.slice(i + j + 2).map((c) => [a, b, c]))).find((c) => readings(c).length);
    if (three && countersLeft(s, p) > 0) { const r = readings(three)[0]; go({ t: 'learn', p, cards: three, pick: { kind: r.kind, lo: r.lo } }); }
    go({ t: 'end', p });
  }
  return steps;
}
test('counts the turns left in the Drought, and warns before it starts', () => {
  for (const seats of [2, 3, 4, 6]) for (const rules of [undefined, ['endcheck']]) for (const seed of [3, 8]) {
    const steps = playOut(seats, seed, rules);
    const at = `${seats} players, ${rules}, seed ${seed}`;
    // Who really played, from each step of the Drought on.
    steps.forEach(({ s }, i) => {
      if (s.phase !== 'drought') { assert.deepEqual(turnsLeft(s), []); return; }
      const real = steps.slice(i + 1).filter((x, j) => steps[i + j].s.phase !== 'over' && (x.s.phase === 'over' || x.s.turn !== steps[i + j].s.turn)).map((x) => x.p);
      assert.deepEqual(turnsLeft(s), real, at);
    });
    const dry = steps.findIndex((x) => x.s.phase === 'drought');
    steps.slice(0, dry).forEach(({ s }, i) => {
      if (s.phase !== 'main') return;
      for (let p = 0; p < seats; p++) {
        const near = droughtNear(s, p);
        // Did it start before p's next turn began?
        const next = steps.slice(i + 1).findIndex((x, j) => x.s.turn === p && steps[i + j].s.turn !== p);
        const came = next < 0 || dry <= i + 1 + next;
        if (near === 'sure' || near === 'now') assert.ok(came, at + ' ' + near);
        if (!near && !surprise(steps, i, dry)) assert.ok(!came || next < 0, at + ' silent');
      }
    });
  }
});
/** Something was learned between here and the Drought, which nobody could have counted on. */
const surprise = (steps, i, dry) => steps.slice(i, dry + 1).some((x) => x.s.log.at(-1).k === 'learn');

test('remembers what the others did since your last turn', () => {
  const steps = playOut(4, 3);
  for (let p = 0; p < 4; p++) {
    // The start of each of p's turns, from the second on.
    const starts = steps.flatMap((x, i) => (i && ['main', 'drought'].includes(x.s.phase) && x.s.turn === p && steps[i - 1].s.turn !== p && steps[i - 1].s.phase !== 'binding' ? [i] : []));
    for (const i of starts.slice(1)) {
      const news = sinceTurn(steps.slice(0, i + 1), p);
      assert.ok(news.now);
      assert.deepEqual(news.turns.map((x) => x.p), [1, 2, 3].map((d) => (p + d) % 4));
      const learned = news.turns.flatMap((x) => x.moves).filter((e) => e.k === 'learn').length;
      assert.equal(Object.values(news.spells).filter((x) => x === 'new').length, learned);
      const later = steps[i + 1].s.turn === p ? sinceTurn(steps.slice(0, i + 2), p) : news;
      assert.deepEqual([later.turns, later.spells], [news.turns, news.spells], 'the same all through the turn');
    }
  }
  const dry = steps.findIndex((x) => x.s.phase === 'drought');
  assert.ok([0, 1, 2, 3].every((p) => sinceTurn(steps.slice(0, dry + 1), p).drought));
  assert.ok([0, 1, 2, 3].every((p) => !sinceTurn(steps.slice(0, dry), p).drought));
});
