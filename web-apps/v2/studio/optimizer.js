// SPELLBOOK OPTIMIZER — pure logic for web-apps/spellbook-optimizer.html. No DOM, no rule
// numbers: scores, deck limits and capacity come from the rules data (the `rules` argument:
// { deck, points(kind, size), capacity(size) }), so a rules change is a data change.
//
// Question it answers: it is the last turn. With this hand, this Spellbook and this many
// counters, which learning actions leave the most Recognition Points?
//   • Learn, Empower and Unlearn cost 1 counter; Reshape costs 1 per spell broken down.
//   • An action that shrinks an Enchantment also takes the capacity it loses, at once.
//   • Capacity gained now arrives next turn, so it never helps here.
// Equal points are ranked by most spells (the tiebreaker), then by fewest counters used.
//
// The search looks at plans in this order: Unlearn any spells, then at most one Reshape
// (which may first be fed from the hand by one Learn or Empower), then Learn and Empower.
// Other orders are legal, but checked against every legal turn on small positions
// (tests/optimizer.test.mjs) none has scored more.
//
// A spell needs at least one card that is not a wild: the rules don't settle wilds alone.
import { validateHand, WILD } from '../assets/js/hand-checker.js';

export const MAX_HAND = 25;
export const MAX_CARDS = 60;
const LETTERS = { radiance: 'R', void: 'V', flux: 'F', aether: 'A', echo: 'E' };
export const cardLabel = (card) => (card.e === WILD ? 'W' + (card.as || '') : LETTERS[card.e] + card.v);

// ── Reading what the player typed ───────────────────────────────────────────────────
function parseCards(text) {
  return text.toUpperCase().split(/[\s,;]+/).filter(Boolean).map((token) => {
    const number = /^\d{1,2}$/.test(token.slice(1)) ? Number(token.slice(1)) : null;
    if (token[0] === 'W' && (token.length === 1 || number)) return { e: WILD, v: null, as: number };
    const e = Object.keys(LETTERS).find((key) => LETTERS[key] === token[0]);
    if (!e || number == null) throw new Error(`“${token}” is not a card. Write an energy letter and a number, like V5, or W for a wild.`);
    return { e, v: number };
  });
}
/** Hand text and Spellbook text (one spell per line) → { hand, book }. Throws with a message for the player. */
export function parsePosition(handText, bookText, rules) {
  const { deck } = rules;
  const hand = parseCards(handText);
  hand.forEach((card) => { delete card.as; });
  const book = bookText.split('\n').map(parseCards).filter((cards) => cards.length);
  const all = [...hand, ...book.flat()];
  if (!all.length) throw new Error('Enter some cards first.');
  if (hand.length > MAX_HAND) throw new Error(`That is ${hand.length} cards in hand. The most it can take is ${MAX_HAND}.`);
  if (all.length > MAX_CARDS) throw new Error(`That is ${all.length} cards. The most it can take is ${MAX_CARDS}.`);
  const [issue] = validateHand(all, deck);
  if (issue) {
    const label = cardLabel(all[issue.index]);
    throw new Error({
      'too-many-wilds': `There are only ${deck.wilds} wilds in this deck.`,
      'energy-not-in-deck': `${label}: Echo is only used with 5–6 players.`,
      'value-out-of-range': `${label}: numbers run from ${deck.minValue} to ${deck.maxValue}.`,
      'duplicate-card': `${label} is entered twice, and the deck has only one.`,
    }[issue.code]);
  }
  const spells = book.map((cards) => {
    const name = cards.map(cardLabel).join(' ');
    const as = new Map(cards.filter((c) => c.as).map((c) => [c, c.as]));
    let options = readings(cards, { as }, rules);
    if (as.size) options = options.filter((r) => r.as.size);
    if (!options.length) throw new Error(`${name} is not a spell in these rules. Put each spell on its own line.`);
    const best = options.filter((r) => r.kind === options[0].kind);
    if (best.length > 1) throw new Error(`${name}: say which number the wild stands for, like W${[...best[0].as.values()][0]}.`);
    return spellOf(cards, best[0]);
  });
  return { hand, book: spells };
}

// ── Spells ──────────────────────────────────────────────────────────────────────────
const isWild = (card) => card.e === WILD;
const spellOf = (cards, reading) => ({ cards, ...reading });

/**
 * Every spell these cards can be, best first: [{ kind, score, as }]. `as` maps each wild in a
 * run to its number. `prev` is the spell most of them came from: its wilds keep their numbers,
 * and with two or more wilds it stays the kind it was named while it can.
 */
export function readings(cards, prev, { deck, points }) {
  const size = cards.length;
  const reals = cards.filter((c) => !isWild(c));
  const wilds = cards.filter(isWild);
  if (size < deck.minSpellSize || size > deck.maxSpellSize || !reals.length) return [];
  const oneEnergy = reals.every((c) => c.e === reals[0].e);
  const out = [];
  const fixed = new Map(wilds.filter((w) => prev?.as?.has(w)).map((w) => [w, prev.as.get(w)]));
  const held = new Set([...reals.map((c) => c.v), ...fixed.values()]);
  if (held.size === reals.length + fixed.size) {
    const from = Math.max(deck.minValue, Math.max(...held) - size + 1);
    const to = Math.min(deck.maxValue - size + 1, Math.min(...held));
    for (let lo = to; lo >= from; lo--) {
      const as = new Map(fixed);
      let v = lo;
      for (const w of wilds) if (!as.has(w)) { while (held.has(v)) v++; as.set(w, v++); }
      out.push({ kind: oneEnergy ? 'perfect' : 'transfiguration', as });
    }
  }
  // A same-energy run is always a Perfect Transmutation; only two wilds leave a choice.
  if (oneEnergy && (!out.length || wilds.length >= 2)) out.push({ kind: 'conjuration', as: new Map() });
  if (size <= deck.enchantmentMax && reals.every((c) => c.v === reals[0].v)) out.push({ kind: 'enchantment', as: new Map() });
  const kept = prev?.kind && wilds.length >= 2 ? out.filter((r) => r.kind === prev.kind) : [];
  return (kept.length ? kept : out)
    .map((r) => ({ ...r, score: points(r.kind, size) || 0 }))
    .sort((a, b) => b.score - a.score);
}

/** Every way to pick from `items`, as arrays. */
function subsets(items) {
  let out = [[]];
  for (const item of items) out = out.concat(out.map((s) => [...s, item]));
  return out;
}

/**
 * Every set of cards from `pool` that makes a spell, alone or added to `base`:
 * [{ added, spell }]. Wilds are interchangeable, so only their number is varied.
 */
function spellsFrom(pool, base, rules) {
  const { deck } = rules;
  const wilds = pool.filter(isWild);
  const reals = pool.filter((c) => !isWild(c));
  const own = base ? base.cards : [];
  const ownReals = own.filter((c) => !isWild(c));
  const out = [];
  const add = (picked, w) => {
    if (!picked.length && !w) return;
    const added = w ? [...picked, ...wilds.slice(0, w)] : picked;
    const [reading] = readings(own.concat(added), base, rules);
    if (reading) out.push({ added, spell: spellOf(own.concat(added), reading) });
  };
  const isRun = (cards) => { const vs = cards.map((c) => c.v).sort((a, b) => a - b); return vs.every((v, i) => !i || v !== vs[i - 1]); };
  const oneEnergy = ownReals.every((c) => c.e === ownReals[0].e);
  const oneValue = ownReals.every((c) => c.v === ownReals[0].v);
  // Same energy (a Conjuration, or a Perfect Transmutation when the numbers run)
  if (oneEnergy) {
    for (const e of ownReals.length ? [ownReals[0].e] : deck.energies) {
      for (const picked of subsets(reals.filter((c) => c.e === e))) {
        for (let w = 0; w <= wilds.length && (picked.length || own.length); w++) add(picked, w);
      }
    }
  }
  // Same number
  if (oneValue && own.length < deck.enchantmentMax) {
    for (let v = deck.minValue; v <= deck.maxValue; v++) {
      if (ownReals.length && ownReals[0].v !== v) continue;
      const same = reals.filter((c) => c.v === v);
      for (const picked of subsets(same)) {
        if (own.length && oneEnergy && picked.every((c) => c.e === ownReals[0]?.e)) continue; // wilds alone: done above
        for (let w = 0; w <= wilds.length && own.length + picked.length + w <= deck.enchantmentMax; w++) if (picked.length || own.length) add(picked, w);
      }
    }
  }
  // Runs of mixed energies
  if (isRun(ownReals)) {
    const byValue = [];
    for (const c of reals) (byValue[c.v] ||= []).push(c);
    const taken = new Set([...ownReals.map((c) => c.v), ...(base?.as?.values() || [])]);
    const loose = own.length - taken.size; // wilds in `base` with no number yet
    const least = taken.size ? Math.min(...taken) : deck.maxValue;
    const most = taken.size ? Math.max(...taken) : 0;
    const grow = (v, hi, picked, w, energies) => {
      if (v > hi) {
        const mixed = energies.size > 1;
        if (mixed && w >= loose) add(picked, w - loose);
        return;
      }
      if (taken.has(v)) return grow(v + 1, hi, picked, w, energies);
      for (const c of byValue[v] || []) grow(v + 1, hi, [...picked, c], w, energies.has(c.e) ? energies : new Set([...energies, c.e]));
      if (w < wilds.length + loose) grow(v + 1, hi, picked, w + 1, energies);
    };
    const start = new Set(ownReals.map((c) => c.e));
    // With wilds the same cards can be read from two starting numbers, so repeats are dropped.
    const before = out.length;
    for (let lo = deck.minValue; lo <= Math.min(least, deck.maxValue); lo++) {
      for (let hi = Math.max(most, lo + deck.minSpellSize - 1); hi <= deck.maxValue && hi - lo < deck.maxSpellSize; hi++) grow(lo, hi, [], 0, start);
    }
    if (wilds.length || loose) {
      const seen = new Set();
      const kept = out.splice(before).filter((x) => { const key = x.added.map(cardLabel).sort().join(); return !seen.has(key) && seen.add(key); });
      out.push(...kept);
    }
  }
  return out;
}

/** The most one spell made from these cards could score: quick, and never too low. */
function ceiling(cards, { deck, points }) {
  const byEnergy = {};
  const counts = [];
  let any = 0;
  let wilds = 0;
  for (const c of cards) {
    if (isWild(c)) { wilds++; continue; }
    const at = (byEnergy[c.e] ||= { n: 0, values: 0 });
    at.n++; at.values |= 1 << c.v; any |= 1 << c.v; counts[c.v] = (counts[c.v] || 0) + 1;
  }
  const longest = (values) => {
    let best = 0;
    for (let lo = deck.minValue; lo <= deck.maxValue; lo++) {
      let spare = wilds;
      let v = lo;
      while (v <= deck.maxValue && (values & (1 << v) || spare-- > 0)) v++;
      best = Math.max(best, v - lo);
    }
    return best;
  };
  const worth = (kind, size, most) => points(kind, Math.min(size, most)) || 0;
  let best = 0;
  if (any) best = worth('transfiguration', longest(any), deck.maxSpellSize);
  for (const e in byEnergy) best = Math.max(best, worth('conjuration', byEnergy[e].n + wilds, deck.maxSpellSize), worth('perfect', longest(byEnergy[e].values), deck.maxSpellSize));
  for (const n of counts) if (n) best = Math.max(best, worth('enchantment', n + wilds, deck.enchantmentMax));
  return best;
}

// ── The search ──────────────────────────────────────────────────────────────────────
// One number that sorts by points, then by number of spells.
const KEY = 64;
const total = (book) => book.reduce((n, sp) => n + sp.score * KEY + 1, 0);
const without = (list, gone) => list.filter((x) => !gone.includes(x));

/**
 * @param counters counters free for learning, or Infinity (only with an empty Spellbook)
 * @param budget   milliseconds before it settles for the best plan found so far
 * @returns { start, plans: [{ score, book, unused, steps, used }], complete }
 *   steps: { t: 'learn'|'empower'|'reshape'|'unlearn', cards, from, to, cost, loss }
 */
export function plan({ hand, book }, rules, { counters = Infinity, top = 3, budget = 8000, now = () => Date.now() } = {}) {
  const stopAt = now() + budget;
  const limit = Math.min(counters, Math.floor((hand.length + book.reduce((n, s) => n + s.cards.length, 0)) / rules.deck.minSpellSize) * 4);
  const grants = (spells) => spells.reduce((n, sp) => n + (sp.kind === 'enchantment' ? rules.capacity(sp.cards.length) : 0), 0);
  let complete = true;
  let ticks = 0;
  const late = () => { if (complete && (ticks++ & 63) === 0 && now() > stopAt) complete = false; return !complete; };

  // The best few, never two with the same Spellbook.
  const kept = [];
  const sign = (spells) => spells.map((sp) => sp.kind[0] + sp.cards.map(cardLabel).sort().join()).sort().join('|');
  const bar = () => (kept.length < top ? -1 : kept[top - 1].key);
  function offer(key, state, extra) {
    const used = state.used + extra.length;
    if (key < bar() || (key === bar() && used >= kept[top - 1].used)) return;
    const end = extra.reduce((s, x) => ({ book: x.base ? s.book.map((sp) => (sp === x.base ? x.spell : sp)) : [...s.book, x.spell] }), state).book;
    const sig = sign(end);
    const same = kept.findIndex((k) => k.sig === sig);
    if (same >= 0) { if (kept[same].used <= used) return; kept.splice(same, 1); }
    const gone = extra.flatMap((x) => x.added);
    kept.push({
      key, sig, used, book: end, unused: without(state.hand, gone),
      steps: [...state.steps, ...extra.map((x) => (x.base ? { t: 'empower', cards: x.added, from: [x.base], to: [x.spell], cost: 1, loss: 0 } : { t: 'learn', cards: x.added, from: [], to: [x.spell], cost: 1, loss: 0 }))],
    });
    kept.sort((a, b) => b.key - a.key || a.used - b.used);
    kept.length = Math.min(kept.length, top);
  }

  const gainOf = (x) => x.spell.score * KEY + 1 - (x.base ? x.base.score * KEY + 1 : 0);
  // Learn and Empower share no cards, so finishing a plan is choosing the best few that fit together.
  function finish(state) {
    const start = total(state.book);
    offer(start, state, []);
    const left = Math.min(state.left, state.hand.length);
    if (!left || late()) return;
    const learn = ceiling(state.hand, rules) * KEY + 1;
    const grow = state.book.map((sp) => (ceiling(sp.cards.concat(state.hand), rules) - sp.score) * KEY);
    const each = [...grow, ...Array(Math.min(left, Math.floor(state.hand.length / rules.deck.minSpellSize))).fill(learn)].filter((g) => g > 0).sort((a, b) => b - a);
    if (start + each.slice(0, left).reduce((a, b) => a + b, 0) <= bar()) return;

    const index = new Map(state.hand.filter((c) => !isWild(c)).map((c, i) => [c, i]));
    const spare = state.hand.length - index.size;
    const moves = [...spellsFrom(state.hand, null, rules).map((x) => ({ ...x, base: null })), ...state.book.flatMap((base) => spellsFrom(state.hand, base, rules).map((x) => ({ ...x, base })))]
      .map((x) => ({ ...x, gain: gainOf(x), wilds: x.added.filter(isWild).length, mask: x.added.reduce((m, c) => (isWild(c) ? m : m | (1 << index.get(c))), 0) }))
      .filter((x) => x.gain > 0)
      .sort((a, b) => b.gain - a.gain);
    const chosen = [];
    (function pick(from, key, mask, wilds, n) {
      if (chosen.length) offer(key, state, chosen);
      if (!n) return;
      for (let i = from; i < moves.length; i++) {
        const x = moves[i];
        if (key + x.gain * n <= bar() || late()) return;
        if (x.mask & mask || x.wilds > wilds || (x.base && chosen.some((y) => y.base === x.base))) continue;
        chosen.push(x);
        pick(i + 1, key + x.gain, mask | x.mask, wilds - x.wilds, n - 1);
        chosen.pop();
      }
    })(0, start, 0, spare, left);
  }

  /** After an action, or null if its cost and lost capacity can't be paid. */
  function act(state, step, nextHand, nextBook) {
    const loss = Math.max(0, grants(state.book) - grants(nextBook) - state.soon);
    const soon = Math.max(0, state.soon + grants(nextBook) - grants(state.book));
    const left = state.left - step.cost - loss;
    if (left < 0) return null;
    return { hand: nextHand, book: nextBook, left, soon, used: state.used + step.cost + loss, steps: [...state.steps, { ...step, loss }] };
  }

  function unlearns(state, sp) {
    const out = [];
    let whole = false;
    for (const cards of subsets(sp.cards)) {
      if (!cards.length) continue;
      const stay = without(sp.cards, cards);
      const options = readings(stay, sp, rules);
      if (!options.length && whole) continue; // nothing valid stays: the whole spell returns, once
      if (!options.length) whole = true;
      const back = options.length ? cards : sp.cards;
      for (const next of options.length ? options.map((o) => [spellOf(stay, o)]) : [[]]) {
        const book = state.book.flatMap((x) => (x === sp ? next : [x]));
        const after = act(state, { t: 'unlearn', cards: back, from: [sp], to: next, cost: 1 }, [...state.hand, ...back], book);
        if (after) out.push(after);
      }
    }
    return out;
  }

  // Break these spells down and rebuild from exactly the same cards.
  function reshape(state, broken, then) {
    const pool = broken.flatMap((sp) => sp.cards);
    if (state.left < broken.length) return;
    const stay = without(state.book, broken);
    const options = spellsFrom(pool, null, rules).sort((a, b) => b.spell.score - a.spell.score);
    const holding = new Map(pool.filter((c) => !isWild(c)).map((c) => [c, options.filter((x) => x.added.includes(c))]));
    const wilds = pool.filter(isWild);
    const made = [];
    (function cover(open, spare) {
      if (late()) return;
      if (!open.length) {
        if (spare) return;
        const wild = wilds.slice();
        const to = made.map((x) => { // hand out the actual wilds
          const cards = x.added.map((c) => (isWild(c) ? wild.shift() : c));
          return cards;
        });
        // A wild in a rebuilt run may have a choice of numbers, which matters if the run then grows.
        const ways = to.reduce((all, cards) => all.flatMap((way) => readings(cards, null, rules).map((o) => [...way, spellOf(cards, o)])), [[]]);
        for (const way of ways) {
          const after = act(state, { t: 'reshape', cards: [], from: broken, to: way, cost: broken.length }, state.hand, [...stay, ...way]);
          if (after) then(after);
        }
        return;
      }
      for (const x of holding.get(open[0])) {
        const w = x.added.filter(isWild).length;
        if (w > spare || x.added.some((c) => !isWild(c) && !open.includes(c))) continue;
        made.push(x);
        cover(open.filter((c) => !x.added.includes(c)), spare - w);
        made.pop();
      }
    })(pool.filter((c) => !isWild(c)), wilds.length);
  }
  function reshapes(state, then, must = null) {
    for (const broken of subsets(state.book).sort((a, b) => a.length - b.length)) {
      if (broken.length && broken.length <= state.left && (!must || broken.includes(must))) reshape(state, broken, then);
    }
  }
  // One Learn or Empower first, so that hand cards can join the Reshape.
  function fedReshapes(state, then) {
    if (state.left < 2) return;
    for (const base of [null, ...state.book]) {
      if (!base && state.left < 3) continue;
      for (const x of spellsFrom(state.hand, base, rules)) {
        if (late()) return;
        const next = base ? state.book.map((sp) => (sp === base ? x.spell : sp)) : [...state.book, x.spell];
        const after = act(state, { t: base ? 'empower' : 'learn', cards: x.added, from: base ? [base] : [], to: [x.spell], cost: 1 }, without(state.hand, x.added), next);
        if (after) reshapes(after, then, x.spell);
      }
    }
  }

  const root = { hand, book, left: limit, soon: 0, used: 0, steps: [] };
  // Quickest kinds of plan first, so that a good answer is there early and rules out the rest.
  finish(root);
  let layer = [{ state: root, from: 0 }];
  const layers = [layer];
  for (let depth = 1; depth <= book.length && layer.length; depth++) {
    const next = [];
    for (const { state, from } of layer) {
      for (let i = from; i < book.length && state.left > 0; i++) {
        for (const after of unlearns(state, book[i])) { if (late()) break; next.push({ state: after, from: i + 1 }); finish(after); }
      }
    }
    layers.push(next);
    layer = next;
    if (depth <= 2) for (const { state } of layers[depth - 1]) reshapes(state, finish);
    if (depth === 1) fedReshapes(root, finish);
  }
  for (const later of layers.slice(2)) for (const { state } of later) { if (late()) break; reshapes(state, finish); }
  for (const later of layers.slice(1)) for (const { state } of later) { if (late()) break; fedReshapes(state, finish); }

  return {
    start: book.reduce((n, sp) => n + sp.score, 0),
    complete,
    plans: kept.map((k) => ({ score: k.book.reduce((n, sp) => n + sp.score, 0), book: k.book, unused: k.unused, steps: k.steps, used: k.used })),
  };
}
