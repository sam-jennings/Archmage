// The Spellbook Optimizer, checked against every legal turn as the shared card table plays it.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../table/game.js';
import { castTier, deckProfile, points } from '../data/current.js';
import { cardLabel, parsePosition, plan } from '../studio/optimizer.js';

const rulesFor = (group) => ({ deck: deckProfile(group), points, capacity: (n) => castTier('enchantment', n).counters });
const R = rulesFor('2-4');
const solve = (hand, book, counters, rules = R, more = {}) => plan(parsePosition(hand, book, rules), rules, { counters, ...more });
const best = (...args) => solve(...args).plans[0];

// ── Every legal turn, through table/game.js ─────────────────────────────────────────
const NAMES = { R: 'radiance', V: 'void', F: 'flux', A: 'aether' };
const subsets = (a) => a.reduce((o, x) => o.concat(o.map((s) => [...s, x])), [[]]).filter((s) => s.length);
const pick = (r) => ({ kind: r.kind, lo: r.lo });
function covers(cards) {
  if (!cards.length) return [[]];
  const [first, ...rest] = cards;
  return [[], ...subsets(rest)].map((s) => [first, ...s]).filter((g) => G.readings(g).length)
    .flatMap((g) => covers(rest.filter((x) => !g.includes(x))).map((p) => [g, ...p]));
}
function moves({ players: [me] }) {
  const out = [];
  for (const cards of subsets(me.hand)) {
    for (const r of G.readings(cards)) out.push({ t: 'learn', p: 0, cards, pick: pick(r) });
    for (const sp of me.book) for (const r of G.readings([...sp.cards, ...cards], sp)) out.push({ t: 'empower', p: 0, spell: sp.id, cards, pick: pick(r) });
  }
  for (const sp of me.book) {
    for (const cards of subsets(sp.cards)) {
      const left = G.readings(sp.cards.filter((x) => !cards.includes(x)), sp);
      for (const r of left.length ? left : [null]) out.push({ t: 'unlearn', p: 0, spell: sp.id, cards, pick: r && pick(r) });
    }
  }
  for (const broken of subsets(me.book)) {
    for (const groups of covers(broken.flatMap((sp) => sp.cards))) {
      const ways = groups.reduce((all, cards) => all.flatMap((w) => G.readings(cards).map((r) => [...w, { cards, pick: pick(r) }])), [[]]);
      for (const way of ways) out.push({ t: 'reshape', p: 0, spells: broken.map((sp) => sp.id), groups: way });
    }
  }
  return out;
}
function table(hand, book, counters) {
  const s = G.deal({ seed: 1, first: 0, at: 1 });
  const made = book.map((cards, i) => { const r = G.readings(cards)[0]; return { id: 'b' + i, kind: r.kind, as: r.as, lo: r.lo, cards }; });
  s.players[0] = { ...s.players[0], hand, book: made, counters };
  s.players[1].hand = [];
  return { ...s, phase: 'main', collected: true, array: [], source: [], reserve: [] };
}
/** [points, spells, fewest counters used], best first, over every legal turn. */
function everyTurn(first) {
  const seen = new Set();
  let top = [-1, 0, 0];
  let open = [first];
  while (open.length) {
    const next = [];
    for (const s of open) {
      const me = s.players[0];
      const free = me.counters - s.used;
      const key = JSON.stringify([me.hand.slice().sort(), me.book.map((sp) => [sp.kind, sp.as, sp.cards.slice().sort()].map((x) => JSON.stringify(x)).join()).sort(), free, me.soon]);
      if (seen.has(key)) continue;
      seen.add(key);
      const now = [G.bookPoints(me.book), me.book.length, first.players[0].counters - free];
      if ((now[0] - top[0] || now[1] - top[1] || top[2] - now[2]) > 0) top = now;
      if (free <= 0) continue;
      for (const m of moves(s)) {
        if (G.check(s, m).length) continue;
        const after = G.apply(s, m, seen.size);
        if (after !== s) { after.log = []; next.push(after); }
      }
    }
    open = next;
  }
  return top;
}
const id = (label) => (label[0] === 'W' ? 'wild-1' : NAMES[label[0]] + '-' + label.slice(1).padStart(2, '0'));
function compare(hand, book, counters) {
  const cards = (text) => text.split(' ').filter(Boolean).map(id);
  const p = best(hand, book, counters);
  assert.deepEqual([p.score, p.book.length, p.used], everyTurn(table(cards(hand), book.split('\n').filter(Boolean).map(cards), counters)), `${hand} / ${book} / ${counters}`);
}

test('finds the best of every legal turn', () => {
  let seed = 2027;
  const random = (n) => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return Math.floor((seed / 0x7fffffff) * n) % n; };
  for (let done = 0; done < 40;) {
    const deck = 'RVFA'.split('').flatMap((e) => [1, 2, 3, 4, 5, 6].map((v) => e + v)).concat('W');
    for (let i = deck.length - 1; i > 0; i--) { const j = random(i + 1); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    const book = [deck.slice(0, 3 + random(3)), deck.slice(6, 9 + random(2))];
    if (!book.every((cards) => G.readings(cards.map(id)).length === 1)) continue;
    compare(deck.slice(12, 16).join(' '), book.map((cards) => cards.join(' ')).join('\n'), 2);
    done += 1;
  }
});
test('tries both numbers a rebuilt wild could stand for', () => compare('F1 V3 R1', 'R5 F5 W\nF4 V5 F3', 3));

// ── The two last turns Sam asked about on 2026-12-27 ────────────────────────────────
const FIRST = ['R1 A1 R2 A4 F9 F11 R14', 'R3 V3 A3 F3\nV1 V2 V4 V13 V15\nF4 F5 F6 A7 F8 A9 R10 A11\nF13 F14 F15\nA13 A14 A15'];
const SECOND = ['A1 F1 R3 F4 R5 F6 R7 F7 R8 A8 R10 R11 F11 R13 V13 V14', 'V1 V2 V3 V4\nV9 A9 F9 W\nA10 A11 A12 A13 A14'];
test('real position: taking a run apart, 32 to 46', () => {
  const r = solve(...FIRST, 4, R, { budget: 2000 });
  assert.equal(r.start, 32);
  assert.equal(r.plans[0].score, 46);
});
test('real position: a wild worth its lost capacity, 39 to 51', () => {
  const r = solve(...SECOND, 4, R, { budget: 2000 });
  assert.equal(r.start, 39);
  assert.equal(r.plans[0].score, 51);
  assert.deepEqual(r.plans[0].steps.map((s) => [s.t, s.cost, s.loss]), [['unlearn', 1, 2], ['learn', 1, 0]]);
  assert.equal(best(...SECOND, 3, R, { budget: 2000 }).score, 49, 'with 3 counters the wild costs everything');
});

// ── Counters ────────────────────────────────────────────────────────────────────────
test('a counter limit is a limit on what you can learn', () => {
  const hand = 'V1 V2 V3 F7 F8 F9 A12 A13 A14';
  assert.deepEqual([1, 2, 3, Infinity].map((c) => best(hand, '', c).score), [5, 10, 15, 15]);
  assert.equal(best(hand, 'R1 R2 R3', 0).used, 0);
});
test('capacity gained this turn is not spent this turn', () => assert.equal(best('V8 F8 A8 R1 R2 R3', '', 1).used, 1));
test('no plan spends more than it has', () => {
  for (const c of [1, 2, 3, 4]) for (const p of solve(...SECOND, c, R, { budget: 1000 }).plans) assert.ok(p.used <= c && p.used === p.steps.reduce((n, s) => n + s.cost + s.loss, 0));
});

// ── Decks and typing ────────────────────────────────────────────────────────────────
test('5–6 players: Echo, and Enchantments of 5', () => {
  assert.equal(best('R6 V6 F6 A6 E6', '', 1, rulesFor('5-6')).score, points('enchantment', 5));
  assert.throws(() => parsePosition('E6', '', R), /Echo is only used/);
});
test('never makes a spell of wilds alone', () => assert.equal(best('W W W', '', 3, rulesFor('5-6')).score, 0));
test('says what is wrong in words', () => {
  const bad = (hand, book, message) => assert.throws(() => parsePosition(hand, book, R), message);
  bad('', '', /Enter some cards/);
  bad('V5 X2', '', /“X2” is not a card/);
  bad('V16', '', /numbers run from 1 to 15/);
  bad('V5', 'V5 V6 V7', /entered twice/);
  bad('W W', 'V1 V2 W3', /only 2 wilds/);
  bad('V5', 'V1 F9 A2', /not a spell/);
  bad('V1', 'V5 F6 W', /say which number the wild stands for/);
  const { book: [spell] } = parsePosition('v1', 'v5, f6, w4', R);
  assert.deepEqual([spell.kind, [...spell.as.values()], cardLabel(spell.cards[0])], ['transfiguration', [4], 'V5']);
});
