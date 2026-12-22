// EXAMPLE PLAYS — the plays themselves, and the small rules model that runs them. No DOM.
//
// A play is a starting table plus a list of steps; each step is a phase and the moves made
// in it. buildPlay() runs the moves and returns the table after every step. A move that the
// rules do not allow throws, and so does a table that gains or loses a card, so a rules
// change that breaks an example fails tests/examples.test.mjs instead of misleading players.
//
// To add a play: add it to PLAYS, add its words to strings.en.js, add any new card pictures
// to assets/art/table/ and list them in sw.js.

import { RULES, deckSize, castTier, groupById } from '../data/current.js';
import { STRINGS } from '../data/strings.en.js';
import { classify } from '../learn/explainers/kit.js';
import { E } from './strings.en.js';

const GROUP = '2-4';
const DECK = RULES.decks[groupById(GROUP).deck];
const ENERGY = { R: 'radiance', V: 'void', F: 'flux', A: 'aether' };

/** 'V7' → { e: 'void', v: 7 }; 'W15' → a wild declared as 15. */
export const card = (code) => (code[0] === 'W'
  ? { e: 'wild', as: { v: Number(code.slice(1)) } }
  : { e: ENERGY[code[0]], v: Number(code.slice(1)) });
const cards = (text) => text.split(' ').filter(Boolean).map(card);
export const same = (a, b) => a.e === b.e && a.v === b.v;
export const cardId = (c) => (c.e === 'wild' ? 'wild' : c.e + '-' + String(c.v).padStart(2, '0'));

/** '1 card', '2 cards' — the site's own [one, other] pairs. */
const count = (key, n) => (E[key] || STRINGS[key])[n === 1 ? 0 : 1].replace('{n}', n);
const fail = (why) => { throw new Error('example play: ' + why); };
const has = (list, c) => list.some((x) => same(x, c));
const without = (list, gone) => {
  for (const c of gone) if (!has(list, c)) fail(cardId(c) + ' is not there to move');
  return list.filter((c) => !has(gone, c));
};

export const judge = (spell) => classify(spell, GROUP) || fail('not a spell: ' + spell.map(cardId).join(' '));
export const spellPoints = (spell) => judge(spell).pts;
export const bookPoints = (book) => book.reduce((sum, spell) => sum + spellPoints(spell), 0);
export const capacityOf = (book) => groupById(GROUP).startingCounters + book.reduce((sum, spell) => {
  const kind = judge(spell);
  return sum + (kind.kind === 'enchantment' ? castTier('enchantment', kind.size).counters : 0);
}, 0);

/** Lay runs and sets out in value order; a wild sits at its declared number. */
const at = (c) => (c.e === 'wild' ? c.as.v : c.v);
const sorted = (spell) => spell.slice().sort((a, b) => at(a) - at(b));

// ── Moves: each takes the table and returns the changes. `glow` lists the cards to mark. ──
const fromSource = (s, n) => (s.source >= n ? s.source - n : fail('the Source holds too few cards'));
const spend = (s) => (s.spent < s.capacity ? s.spent + 1 : fail('no counter left'));
const replace = (book, i, spell) => book.map((old, k) => (k === i ? sorted(spell) : old));

const MOVES = {
  /** Nothing moves: mark some cards to look at. */
  look: (s, codes) => ({ glow: cards(codes) }),
  score: () => ({ scored: true }),
  /** Everyone puts one card in the Arcane Reserve at the same time. */
  opening: (s, code) => ({ hand: without(s.hand, [card(code)]), reserve: s.players, reserveTop: card(code), hidden: s.hidden - (s.players - 1), glow: [card(code)] }),
  draw(s, code) {
    const c = card(code);
    if (s.released != null) return { released: s.released >= 1 ? s.released - 1 : fail('the Released Reserve is empty'), hand: [...s.hand, c], glow: [c] };
    return { source: fromSource(s, 1), hand: [...s.hand, c], glow: [c] };
  },
  take(s, code, refill) {
    const c = card(code);
    without(s.array, [c]);
    return { source: fromSource(s, 1), array: s.array.map((x) => (same(x, c) ? card(refill) : x)), hand: [...s.hand, c], glow: [c] };
  },
  /** Cast spell `i`. The cards drawn, discarded and taken must match its effect exactly. */
  cast(s, i, { draw = '', discard = '', take, refill } = {}) {
    if (s.source === 0) fail('nothing can be cast once the Source is dry');
    if (s.on.includes(i) || s.on.length >= s.capacity) fail('that spell cannot be cast now');
    const { kind, size } = judge(s.book[i]);
    const tier = castTier(kind, size);
    if (tier.kind === 'always-active') fail('an Enchantment is never cast');
    const parts = tier.parts || [tier];
    const wantDraw = parts.find((p) => p.kind === 'draw')?.draw || 0;
    const trade = parts.find((p) => p.kind === 'trade');
    if (s.source < wantDraw + (trade ? 1 : 0)) fail('the Source is too low for the whole effect');
    const drawn = cards(draw);
    const dropped = cards(discard);
    if (drawn.length !== wantDraw || dropped.length !== (trade?.discard || 0) || !!take !== !!trade) fail('the effect of ' + kind + ' does not match the moves');
    let next = { ...s, source: s.source - drawn.length, hand: [...s.hand, ...drawn] };
    if (trade) {
      next.hand = without(next.hand, dropped);
      next = { ...next, reserve: next.reserve + dropped.length, reserveTop: dropped.at(-1), ...MOVES.take(next, take, refill) };
    }
    return { ...next, on: [...s.on, i], glow: [...drawn, ...dropped, ...(take ? [card(take)] : [])], glowSpell: i };
  },
  recall: () => ({ on: [], recalled: true }),
  learn(s, codes) {
    const spell = sorted(cards(codes));
    judge(spell);
    return { spent: spend(s), hand: without(s.hand, spell), book: [...s.book, spell], glow: spell, glowSpell: s.book.length };
  },
  empower(s, i, codes) {
    const added = cards(codes);
    const spell = [...s.book[i], ...added];
    judge(spell);
    return { spent: spend(s), hand: without(s.hand, added), book: replace(s.book, i, spell), glow: added, glowSpell: i };
  },
  /** Take cards back from spell `i`. If what stays is not a spell, all of it comes back. */
  unlearn(s, i, codes) {
    const stays = without(s.book[i], cards(codes));
    const whole = !classify(stays, GROUP);
    const back = whole ? s.book[i] : cards(codes);
    if (judge(s.book[i]).kind === 'enchantment') fail('unlearning an Enchantment is not modelled here');
    return { spent: spend(s), hand: [...s.hand, ...back], book: whole ? s.book.filter((_, k) => k !== i) : replace(s.book, i, stays), glow: back };
  },
  drought: (s) => (s.source === 0 ? { released: s.array.length + s.reserve, array: [], reserve: 0, reserveTop: null, on: [], recalled: true } : fail('the Source is not dry')),
  /** Your next turn: counters are free again and new capacity has arrived. */
  nextTurn: (s) => ({ on: [], spent: 0, recalled: false, capacity: capacityOf(s.book) }),
  /** Skip ahead some whole Drought rounds: you gain these cards, the others draw the rest. */
  skipDrought(s, { gained, others, learn }) {
    const mine = cards(gained);
    const spell = sorted(cards(learn));
    judge(spell);
    return { released: s.released - mine.length - others, hidden: s.hidden + others, hand: without([...s.hand, ...mine], spell), book: [...s.book, spell], spent: 0, capacity: capacityOf([...s.book, spell]), glow: spell, glowSpell: s.book.length };
  },
};

// ── The plays ───────────────────────────────────────────────────────────────────────
// `hidden` counts the cards other players hold that you cannot see.
export const PLAYS = [
  {
    id: 'first-spell', rule: 'normal-turn', tile: 'V3 V9 V12',
    start: { players: 2, source: 43, array: 'A8 F1 R10 V14 A5', reserve: 0, hand: 'V3 V9 V12 F6 R7 A2 R13', book: [], hidden: 7 },
    steps: [
      [null],
      [null, ['opening', 'A2']],
      ['collection', ['take', 'A8', 'V11']],
      ['casting'],
      ['learning', ['learn', 'V3 V9 V12']],
      [null, ['nextTurn']],
    ],
  },
  {
    id: 'full-turn', rule: 'normal-turn', tile: 'F6 R7 A8',
    start: { players: 2, source: 25, array: 'V10 F2 A15 R5 V7', reserve: 8, reserveTop: 'F1', hand: 'V1 R13 A4', book: ['V3 V9 V12', 'F6 R7 A8', 'R10 F10 A10'], rival: ['A3 A6 A11 A14', 'R12 F12 A12'], hidden: 5 },
    steps: [
      [null],
      ['collection', ['draw', 'V14']],
      ['casting', ['cast', 0, { draw: 'R9' }]],
      ['casting', ['cast', 1, { discard: 'R13 A4', take: 'V10', refill: 'F13' }]],
      ['recall', ['recall']],
      ['learning', ['empower', 2, 'V10']],
      ['learning', ['empower', 1, 'R9']],
      [null, ['nextTurn']],
    ],
  },
  {
    id: 'rebuild', rule: 'learning', tile: 'F4 F5 F6',
    start: { players: 2, source: 22, array: 'F9 A14 R10 V6 A3', reserve: 12, reserveTop: 'A5', hand: 'V1 A13', book: ['F4 F7 F8', 'F5 F6 R7 A8', 'R2 V2 A2'], rival: ['V10 V11 V12', 'R9 V9 A9'], hidden: 5 },
    steps: [
      [null, ['look', 'F4 F7 F8 F5 F6']],
      ['collection', ['take', 'F9', 'V15']],
      ['casting', ['cast', 0, { draw: 'R15' }]],
      ['casting', ['cast', 1, { discard: 'V1', take: 'A14', refill: 'R1' }]],
      ['recall', ['recall']],
      ['learning', ['unlearn', 1, 'F5 F6']],
      ['learning', ['empower', 0, 'F5 F6 F9']],
      [null, ['nextTurn']],
    ],
  },
  {
    id: 'drought', rule: 'drought-turn', tile: 'R4 R5 R6',
    start: { players: 4, source: 2, array: 'R1 F5 A12 V3 F9', reserve: 11, reserveTop: 'A2', hand: 'V12 R8 A9', book: ['V2 V5 V9 V13', 'R4 R5 R6', 'R11 V11 F11 A11'], hidden: 30 },
    steps: [
      [null],
      ['collection', ['draw', 'F14']],
      ['casting', ['cast', 0, { draw: 'V10' }]],
      [null, ['drought']],
      ['learning', ['empower', 0, 'V10 V12']],
      [null, ['skipDrought', { gained: 'A13 W15 R9', others: 12, learn: 'A13 F14 W15' }]],
      ['collection', ['draw', 'R7']],
      ['learning', ['empower', 1, 'R7 R8 R9']],
      [null, ['score']],
    ],
  },
];
/** Every card you can see on this table. */
export const visible = (s) => [...s.hand, ...s.array, ...s.book.flat(), ...s.rival.flat(), ...(s.reserveTop ? [s.reserveTop] : [])];

function audit(s, where) {
  const total = s.source + s.array.length + s.reserve + (s.released || 0) + s.hand.length + s.book.flat().length + s.rival.flat().length + s.hidden;
  if (total !== deckSize(DECK)) fail(where + ': ' + total + ' cards on the table, not ' + deckSize(DECK));
  const ids = visible(s).map(cardId);
  if (ids.filter((x) => x !== 'wild').length !== new Set(ids.filter((x) => x !== 'wild')).size) fail(where + ': a card appears twice');
  if (ids.filter((x) => x === 'wild').length > DECK.wilds) fail(where + ': too many wilds');
  if (s.array.length !== (s.released == null ? RULES.setup.arraySize : 0)) fail(where + ': wrong Array size');
  [...s.book, ...s.rival].forEach(judge);
}

/** Numbers a caption may use, read from the rules data and the two tables around the step. */
function captionVars(first, before, now, move) {
  const cardsWord = (n) => count('cards', n);
  const vars = {
    ...RULES.setup, startCounters: count('counters', groupById(GROUP).startingCounters),
    capacity: count('counters', now.capacity), source: cardsWord(now.source),
    before: count('points', bookPoints(first.book)), after: count('points', bookPoints(now.book)),
  };
  const [name, i] = move || [];
  if (name === 'cast') {
    const tier = castTier(judge(before.book[i]).kind, before.book[i].length);
    if (tier.draw) vars.draw = cardsWord(tier.draw);
    if (tier.discard) vars.discard = tier.discard;
  }
  if (name === 'empower') {
    vars.pts = count('points', spellPoints(now.book[i]));
    const tier = castTier(judge(now.book[i]).kind, now.book[i].length);
    if (tier.kind === 'trade') vars.nextDiscard = cardsWord(tier.discard);
  }
  if (name === 'nextTurn') {
    const tier = castTier(judge(now.book[0]).kind, now.book[0].length);
    if (tier.draw) vars.draw = cardsWord(tier.draw);
    if (tier.parts) vars.bothEffect = 'draw ' + tier.parts[0].draw + ', then discard ' + tier.parts[1].discard + ' and take ' + tier.parts[1].take;
  }
  if (name === 'score') {
    vars.spellBefore = spellPoints(first.book[1]);
    vars.spellAfter = count('points', spellPoints(now.book[1]));
  }
  return vars;
}
const fillIn = (text, vars) => text.replace(/\{(\w+)\}/g, (m, key) => (key in vars ? vars[key] : fail('caption needs {' + key + '}')));

/** Run a play. Returns one table per step, each with its phase, heading and caption. */
export function buildPlay(id) {
  const play = PLAYS.find((p) => p.id === id) || fail('no play called ' + id);
  const words = E.plays[id];
  const book = play.start.book.map((x) => sorted(cards(x)));
  let table = {
    ...play.start, array: cards(play.start.array), hand: cards(play.start.hand), book, rival: (play.start.rival || []).map((x) => sorted(cards(x))),
    reserveTop: play.start.reserveTop ? card(play.start.reserveTop) : null, released: null, capacity: capacityOf(book), on: [], spent: 0,
  };
  const first = table;
  if (words.steps.length !== play.steps.length) fail(id + ': steps and captions do not line up');
  return play.steps.map(([phase, move], n) => {
    const before = table;
    if (move && ['learn', 'empower', 'unlearn'].includes(move[0]) && before.on.length) fail(id + ': recall before learning');
    const changes = move ? MOVES[move[0]](before, ...move.slice(1)) : {};
    table = { ...before, glow: [], glowSpell: null, scored: false, ...changes };
    audit(table, id + ' step ' + (n + 1));
    const [heading, say] = words.steps[n];
    return {
      ...table, phase, heading, say: fillIn(say, captionVars(first, before, table, move)),
      free: table.capacity - table.on.length - table.spent,
      pending: Math.max(0, capacityOf(table.book) - table.capacity),
    };
  });
}
