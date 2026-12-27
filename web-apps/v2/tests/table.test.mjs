// The shared card table: rules readings, the turn, the Drought, undo, and whole random games.
import test from 'node:test';
import assert from 'node:assert/strict';
import { deal, apply, check, replay, readings, fullDeck, totalCards, DECK_SIZE, castEffect, countersLeft, step, summary, winner, TABLE_VERSION, inPlay } from '../table/game.js';

const T0 = 1_700_000_000_000;
const start = (seed = 5, first = 0) => deal({ seed, first, at: T0 });
const kinds = (ids, prev) => readings(ids, prev).map((r) => r.kind + (r.lo ? ':' + r.lo : ''));
/** A table in play with exactly these cards where we want them; the rest fill the Source. */
function rig({ hand = [], book = [], array, source, phase = 'main', collected = true, counters = 1, reserve = [] }) {
  const s = start();
  let rest = fullDeck();
  const take = (ids) => { for (const id of ids) { assert.ok(rest.includes(id), id); rest = rest.filter((x) => x !== id); } return ids.slice(); };
  s.players[0] = { hand: take(hand), book: book.map((cards, i) => { const r = readings(take(cards))[0]; return { id: 'b' + i, kind: r.kind, as: r.as, lo: r.lo, cards }; }), counters, soon: 0, bound: 'x' };
  s.reserve = take(reserve);
  s.array = array ? take(array) : null;
  s.source = source ? take(source) : null;
  s.array ||= rest.splice(0, 5);
  s.players[1] = { hand: rest.splice(0, 7), book: [], counters: 1, soon: 0, bound: 'x' };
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
  { t: 'sit', id: 'a', name: 'Ann' }, { t: 'sit', id: 'b', name: 'Bo' }, { t: 'sit', id: 'c', name: 'No seat' },
  { t: 'start', v: TABLE_VERSION, seed, first: 0, at: T0 },
];
test('undo takes back exactly the move it names, never the deal', () => {
  const moves = opening(9);
  const base = replay(moves);
  assert.deepEqual(base.seats.map((x) => x.name), ['Ann', 'Bo']);
  assert.equal(base.undo, null);
  moves.push({ t: 'bind', p: 0, card: base.table.players[0].hand[0] });
  const bound = replay(moves);
  assert.equal(bound.undo.n, 4);
  assert.deepEqual(replay([...moves, { t: 'undo', n: 3 }]).table, bound.table, 'stale undo does nothing');
  assert.deepEqual(replay([...moves, { t: 'undo', n: 4 }]).table, base.table);
  assert.deepEqual(replay([...moves, { t: 'undo', n: 4 }, { t: 'undo', n: 4 }]).table, base.table);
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

for (const [name, extra] of [['plain', {}], ['Schism, Rift ending', { game: 'schism', ending: 'rift' }], ['Schism, draw 2 ending', { game: 'schism', ending: 'draw' }]]) test('200 random games finish, never lose a card, and replay the same: ' + name, () => {
  let x = 42;
  const rnd = (n) => { x = (x * 1103515245 + 12345) & 0x7fffffff; return (x >> 8) % n; };
  for (let g = 0; g < 200; g++) {
    const moves = opening(g + 1);
    Object.assign(moves.at(-1), extra);
    let s = replay(moves).table;
    const play = (m) => { const n = moves.length; const next = apply(s, m, n); if (next === s) return false; moves.push(m); s = next; assert.equal(totalCards(s), DECK_SIZE); return true; };
    for (const p of [0, 1]) play({ t: 'bind', p, card: s.players[p].hand[rnd(7)] });
    for (let guard = 0; inPlay(s) && guard < 500; guard++) {
      const p = s.turn;
      const hand = () => s.players[p].hand;
      const legal = (m) => !check(s, { p, ...m }).length && play({ p, ...m });
      if (s.rift) {
        assert.ok(s.rift.shares ? play({ t: 'claim', p, share: rnd(2) }) : play(cut(s, rnd(s.rift.cards.length))));
        if (!rnd(9)) { moves.push({ t: 'undo', n: replay(moves).undo.n }); s = replay(moves).table; }
        continue;
      }
      if (rnd(3) || s.phase === 'drought') legal({ t: 'draw' }); else legal({ t: 'take', card: s.array[rnd(5)] });
      for (const sp of s.players[p].book.slice()) if (legal({ t: 'cast', spell: sp.id }) && s.trade) { legal({ t: 'discard', cards: hand().slice(0, s.trade.discard) }); legal({ t: 'take', card: s.array[rnd(5)] }); }
      for (const sp of s.players[p].book.slice()) for (const c of hand().slice()) legal({ t: 'empower', spell: sp.id, cards: [c] });
      const h = hand();
      out: for (let i = 0; i < h.length; i++) for (let j = 0; j < i; j++) for (let k = 0; k < j; k++) if (readings([h[i], h[j], h[k]]).length && legal({ t: 'learn', cards: [h[i], h[j], h[k]] })) break out;
      if (!rnd(6) && s.players[p].book.length) legal({ t: 'unlearn', spell: s.players[p].book[0].id, cards: [s.players[p].book[0].cards[0]] });
      const undoable = !rnd(9) && replay(moves).undo;
      if (undoable) { moves.push({ t: 'undo', n: undoable.n }); s = replay(moves).table; if (!inPlay(s) || s.turn !== p || s.rift) continue; if (!s.collected) legal({ t: 'draw' }); }
      assert.ok(play({ p, t: 'end', at: T0 + 1000 * guard }));
    }
    assert.equal(s.phase, 'over', 'game ' + g + ' ended');
    assert.deepEqual(replay(moves).table, s);
  }
});
