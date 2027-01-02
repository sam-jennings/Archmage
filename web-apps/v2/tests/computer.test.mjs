// The card table's computer player: whole games within the rules, no peeking, and its seats in the room.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { canAskComputer, collectionAdvice, collectionReason, createComputer, describe, known, loadPlayer } from '../table/computer.js';
import { card as cardOf, SWITCHES, TEST_RULES, rulesFor, apply, check, deal, fullDeck, pastGames, replay, score, totalCards, versionFor } from '../table/game.js';

const play = await loadPlayer(readFileSync(new URL('../table/computer.wasm', import.meta.url)));
const numbers = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed; };

async function game(seats, seed, levels, rules = []) {
  let s = deal({ seed, first: seed % seats, at: 1, rules }, seats);
  const steps = [{ n: 0, s }];
  const lost = [];
  const players = s.players.map(() => createComputer(async (x) => play(x), numbers(seed + 1), (_, want) => lost.push(want)));
  for (let n = 1; s.phase !== 'over'; n++) {
    assert.ok(n < 1500, 'the game ends');
    const p = s.phase === 'binding' ? s.players.findIndex((x) => !x.bound) : s.turn;
    const m = await players[p](steps, p, levels[p % levels.length]);
    assert.deepEqual(check(s, m), [], JSON.stringify(m));
    const next = apply(s, m, n);
    assert.notEqual(next, s, 'possible: ' + JSON.stringify(m));
    s = next; steps.push({ n, s, p, t: m.t });
    assert.equal(totalCards(s), fullDeck(seats, rulesFor(rules, seats)).length);
  }
  assert.deepEqual(lost, [], 'every planned step could be made');
  return steps;
}

function collectionState(seed = 19) {
  let s = deal({ seed, first: 0, at: 1 }, 2);
  s = apply(s, { t: 'bind', p: 0, card: s.players[0].hand[0] }, 1);
  s = apply(s, { t: 'bind', p: 1, card: s.players[1].hand[0] }, 2);
  return { s, steps: [{ n: 2, s }] };
}

test('Collection advice asks Strong once and is gated to a relevant private turn', async () => {
  const { s, steps } = collectionState();
  const p = s.turn;
  const card = s.array[0];
  let asked = 0;
  const hint = await collectionAdvice(async (_steps, q, level) => { asked++; assert.deepEqual([q, level], [p, 'strong']); return { t: 'take', p: q, card }; }, steps, p);
  assert.equal(hint.card, card);
  assert.equal(asked, 1);
  assert.ok(canAskComputer(s, p));

  const logged = apply(s, { t: 'assist', p, card }, 3);
  assert.deepEqual(logged.log.at(-1), { p, k: 'assist', card });
  assert.equal(canAskComputer(logged, p), false, 'one recommendation per Collection');
  assert.equal(apply(logged, { t: 'assist', p, card }, 4), logged, 'a second assistance move is ignored');

  for (const nearby of [
    { ...s, collected: true },
    { ...s, turn: 1 - p },
    { ...s, phase: 'drought', released: s.source.slice(), source: [], array: [] },
    { ...s, expansion: 'schools' },
    { ...s, array: [] },
  ]) assert.equal(canAskComputer(nearby, p), false);
  assert.equal(await collectionAdvice(async () => { assert.fail('not asked'); }, [{ n: 2, s: { ...s, array: [] } }], p), null);
});

test('Collection advice can prefer the Source and gives a factual immediate-spell reason', async () => {
  const { s, steps } = collectionState();
  const p = s.turn;
  const source = await collectionAdvice(async () => ({ t: 'draw', p }), steps, p);
  assert.deepEqual(source, { card: null, reason: { k: 'source' } });

  const explained = structuredClone(s);
  explained.players[p].hand = ['void-05', 'void-06'];
  explained.players[p].book = [];
  assert.deepEqual(collectionReason(explained, p, 'void-07'), { k: 'make', kind: 'perfect', n: 3 });
});

test('plays whole games within the rules, at every level and table size', async () => {
  for (const seats of [2, 3, 4, 5, 6]) for (let seed = 1; seed <= 4; seed++) await game(seats, seed * 31 + seats, ['gentle', 'steady']);
  await game(2, 7, ['strong', 'steady']);
  await game(3, 8, ['strong']);
});

test('plays the test rules too, and everyone gets the same number of turns', async () => {
  for (const seats of [2, 3, 4, 5, 6]) for (let seed = 1; seed <= 3; seed++) {
    const { s } = (await game(seats, seed * 57 + seats, ['gentle', 'steady'], TEST_RULES)).at(-1);
    const turns = s.players.map((_, p) => s.log.filter((e) => e.p === p && (e.k === 'turn' || e.k === 'begins')).length);
    assert.equal(new Set(turns).size, 1, turns.join());
  }
});

test('has every counter back for learning after it casts', async () => {
  let both = 0;
  for (let seed = 1; seed <= 4; seed++) {
    let cast = false;
    for (const { s, t } of (await game(4, seed * 31 + 4, ['steady'])).slice(1)) {
      if (t === 'end') cast = false;
      else if (t === 'cast') {
        cast = true;
        const told = describe([{ n: 0, s }], s.turn, 'learn', 'steady', [1, 2]);
        assert.equal(told[8], s.players[s.turn].counters, 'Recall gives back the counters on cast spells');
      } else if (cast && ['learn', 'empower', 'unlearn', 'reshape'].includes(t)) both++;
    }
  }
  assert.ok(both > 0, 'some turn both casts and learns');
});

test('is told which rules on trial change how to play, and nothing else changes', () => {
  const steps = [{ n: 0, s: deal({ seed: 4, first: 0, at: 1 }, 2) }];
  const told = (rules) => describe([{ n: 0, s: { ...steps[0].s, rules } }], 0, 'bind', 'strong', [1, 2]);
  const none = describe(steps, 0, 'bind', 'strong', [1, 2]);
  assert.deepEqual([[], ['five', 'nowild'], ['endcheck'], ['echo4'], ['newtrade'], ['counter'], ['echo3'], ['echo3', 'fewwilds'], Object.keys(SWITCHES)].map((x) => told(x)[0]), [2, 2, 12, 22, 42, 82, 162, 482, 632]);
  assert.deepEqual(told(Object.keys(SWITCHES)).slice(1), none.slice(1));
});

test('plays every mix of the switches within the rules, at every table size', { concurrency: true }, async () => {
  const keys = Object.keys(SWITCHES);
  for (const seats of [2, 3, 4, 5, 6]) {
    const able = rulesFor(keys, seats);
    for (let mix = 0; mix < 2 ** able.length; mix++) await game(seats, mix * 7 + seats, ['gentle', 'steady'], able.filter((_, i) => mix >> i & 1));
  }
  for (const few of [[], ['fewwilds']]) await game(3, 21, ['strong', 'steady'], [...TEST_RULES, 'echo3', ...few]);
  for (const seats of [3, 4]) await game(seats, 5, ['strong', 'steady'], keys);
});

test('uses the new trade: Transfigurations get cast, which they hardly are today', async () => {
  const casts = async (rules) => { let n = 0; for (let seed = 1; seed <= 8; seed++) n += (await game(3, seed, ['steady'], rules)).at(-1).s.log.filter((e) => e.k === 'cast' && e.kind === 'transfiguration').length; return n; };
  const [today, tried] = [await casts([]), await casts(['newtrade'])];
  assert.ok(tried >= 8 && tried > 2 * today, `${today} today, ${tried} with the new trade`);
});

test('steady beats gentle', async () => {
  let ahead = 0;
  for (let seed = 100; seed < 120; seed++) { const { s } = (await game(2, seed, ['steady', 'gentle'])).at(-1); ahead += score(s, 0) - score(s, 1); }
  assert.ok(ahead > 0, String(ahead));
});

test('sees only what its seat would see', async () => {
  const steps = await game(3, 5, ['steady']);
  const i = steps.findIndex((x) => x.s.phase === 'main' && x.s.round === 4);
  const { s } = steps[i];
  const p = s.turn; const q = (p + 1) % 3;
  const hidden = s.players[q].hand.filter((id) => !known(steps.slice(0, i + 1), q).includes(id));
  assert.ok(hidden.length);
  const other = structuredClone(s);
  other.players[q].hand = other.players[q].hand.map((id) => (id === hidden[0] ? s.source[3] : id));
  other.source[3] = hidden[0];
  other.source.reverse();
  const told = (now) => describe([...steps.slice(0, i), { ...steps[i], s: now }], p, 'collect', 'strong', [1, 2]);
  assert.deepEqual(told(other), told(s));
});

test('a room remembers which seats the computer plays, and each game its level', () => {
  const deals = (seed, level) => ({ t: 'start', v: versionFor(2), seed, first: 0, at: seed, level });
  const moves = [{ t: 'sit', id: 'a', name: 'Ana' }, { t: 'sit', id: 'a!2', name: 'Computer', bot: true }, deals(1, 'gentle'), { t: 'finish', p: 0, at: 2 }, deals(3, 'strong')];
  const now = replay(moves);
  assert.deepEqual(now.seats, [{ id: 'a', name: 'Ana' }, { id: 'a!2', name: 'Computer', bot: true }]);
  assert.equal(now.level, 'strong');
  assert.equal(pastGames(moves)[0].level, 'gentle');
});

test('plays Echo at four players, with the test rules and without', async () => {
  let used = 0;
  for (const more of [[], TEST_RULES]) for (let seed = 1; seed <= 4; seed++) {
    const steps = await game(4, seed * 77, ['gentle', 'steady'], [...more, 'echo4']);
    assert.deepEqual(describe(steps.slice(0, 1), 0, 'bind', 'steady', [1, 2])[0], more.length ? 31 : 21);
    used += steps.at(-1).s.players.flatMap((x) => x.book.flatMap((sp) => sp.cards)).filter((id) => id.startsWith('echo')).length;
  }
  await game(4, 9, ['strong', 'steady'], [...TEST_RULES, 'echo4']);
  assert.ok(used > 20, 'Echo cards end up in spells: ' + used);
});

const sit = (id, name, bot) => ({ t: 'sit', id, name, ...(bot ? { bot } : {}) });
const begin = (seats, seed, more = {}) => ({ t: 'start', v: versionFor(seats, null, { rules: more.rules, computers: true }), seed, first: 0, at: seed, level: 'steady', ...more });

test('Echo at four: 79 cards, one counter, five-card Enchantments; only at four, and only in the plain game', () => {
  const four = [sit('a', 'Ana'), sit('b', 'Ben'), sit('a!x', 'Computer 1', true), sit('a!y', 'Computer 2', true)];
  const { table } = replay([...four, begin(4, 5, { rules: [...TEST_RULES, 'echo4'] })]);
  assert.deepEqual(replay([...four, begin(4, 5, { echo: true, variant: 'deal5' })]).table, table, 'a game from before the switches');
  assert.deepEqual([totalCards(table), table.players.map((x) => x.counters).join(), table.players[0].hand.length], [79, '1,1,1,1', 5]);
  const ids = ['radiance-07', 'void-07', 'flux-07', 'aether-07', 'echo-07'];
  const rigged = { ...table, phase: 'main', turn: 0, collected: true, players: table.players.map((x, i) => (i ? x : { ...x, hand: ids })) };
  const made = (s) => apply(s, { t: 'learn', p: 0, cards: ids }, 9).players[0].book[0].kind;
  assert.deepEqual([made(rigged), made({ ...rigged, rules: [] })], ['enchantment', null]);
  assert.equal(replay([...four.slice(0, 3), begin(3, 5, { echo: true })]).table, null);
  assert.equal(replay([...four, begin(4, 5, { rules: ['echo4'], game: 'duels' })]).table, null);
  assert.equal(totalCards(replay([...four, begin(4, 5)]).table), 62);
});

test('computer players come and go between games, and the last game keeps its names', () => {
  const room = [sit('a', 'Ana'), sit('a!x', 'Computer 1', true), sit('b', 'Ben'), { t: 'leave', id: 'a!x' }];
  assert.deepEqual(replay(room).seats.map((x) => x.id), ['a', 'b']);
  assert.ok(replay(room).reseated);
  assert.equal(replay([...room, { t: 'leave', id: 'b' }]).seats.length, 2, 'people are never sent away');
  const one = [sit('a', 'Ana'), sit('a!x', 'Computer 1', true), sit('b', 'Ben'), begin(3, 1)];
  assert.equal(replay([...one, { t: 'leave', id: 'a!x' }]).seats.some((x) => x.gone), false, 'not during a game');
  const over = [...one, { t: 'finish', p: 0 }, { t: 'leave', id: 'a!x' }];
  assert.equal(replay(over).table.phase, 'over');
  assert.deepEqual(replay(over).seats.map((x) => x.name), ['Ana', 'Computer 1', 'Ben']);
  const next = [...over, sit('b!z', 'Computer 2', true), begin(3, 2)];
  assert.deepEqual(replay(next).seats.map((x) => x.name), ['Ana', 'Ben', 'Computer 2']);
  assert.deepEqual(pastGames(next).map((g) => g.seats.slice(0, 3).map((x) => x.name)), [['Ana', 'Computer 1', 'Ben']]);
});

test('one Undo goes back past the computer to a person\'s move', () => {
  const start = [sit('a', 'Ana'), sit('b', 'Ben'), sit('a!x', 'Computer 1', true), begin(3, 4)];
  const hands = replay(start).table.players.map((x) => x.hand);
  const moves = [...start, ...[0, 1, 2].map((p) => ({ t: 'bind', p, card: hands[p][0] })), ...[0, 1, 2].flatMap((p) => [{ t: 'draw', p }, { t: 'end', p }])];
  const last = moves.length - 1; // the computer's End turn; Ben's is two moves earlier
  assert.deepEqual(replay([...moves, { t: 'undo', p: 0, n: last, to: last - 2 }]).table, replay(moves.slice(0, last - 2)).table);
  assert.equal(replay([...moves, { t: 'undo', p: 0, n: last }]).steps.length, replay(moves).steps.length - 1);
  assert.equal(replay([...moves, { t: 'undo', p: 0, n: last - 1, to: last - 2 }]).steps.length, replay(moves).steps.length, 'not the latest move');
  assert.equal(replay([...moves, { t: 'undo', p: 0, n: last, to: 1 }]).steps.length, replay(moves).steps.length - 1, 'never past the deal');
});

test('Steady and Strong bind the card that fits no spell with at most one more card', async () => {
  const base = deal({ seed: 3, first: 0, at: 1 }, 4);
  const wilds = base.players.flatMap((x) => x.hand).concat(base.source, base.array).filter((id) => id.startsWith('wild'));
  const e = { R: 'radiance', V: 'void', F: 'flux', A: 'aether' };
  const named = (x) => x === 'W' ? wilds[0] : fullDeck(4).find((id) => { const c = !id.startsWith('wild') && cardOf(id); return c && c.e === e[x[0]] && c.v === +x.slice(1); });
  const hand = ['R1', 'R13', 'V2', 'V13', 'F3', 'F9', 'F12'].map(named), array = ['F2', 'A13', 'R4', 'W', 'V7'].map(named);
  const used = new Set([...hand, ...array]), rest = fullDeck(4).filter((id) => !used.has(id));
  const players = base.players.map((x, i) => ({ ...x, hand: i === 3 ? hand : rest.splice(0, 7) }));
  const s = { ...base, players, array, source: rest };
  for (const level of ['steady', 'strong']) {
    const m = await createComputer(async (x) => play(x), numbers(5))([{ n: 0, s }], 3, level);
    assert.deepEqual(m, { t: 'bind', p: 3, card: named('R1') }, level);
  }
});
