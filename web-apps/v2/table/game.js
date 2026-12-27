// SHARED CARD TABLE — what is on the table. Pure: no DOM, no network, no words.
//
// A game is a list of moves. Every phone replays the same list and gets the same table, so
// only moves travel between phones. Shuffles use the seed in the `start` move.
//
// The table helps; it does not police. `apply` does any move that is physically possible.
// `check` lists what the rules would object to, and the page asks before going ahead.
// Every rule number comes from data/current.js.
import { RULES, groupById, deckSize, enchantmentMax, points, castTier } from '../data/current.js';

/** Raise the number whenever the same moves would give a different table. Phones must agree. */
export const TABLE_VERSION = '2/' + RULES.id;

// The Schism v0.1, Tier 1 (expansion/the-schism/). What happens in its Drought is still open, so
// the `start` move says which version this game tries: 'rift' keeps splitting, 'draw' drops it.
export const SCHISM = { reveal: 4, droughtReveal: 3, droughtDraw: 2, endings: ['rift', 'draw'] };

const GROUP = groupById('2-4');
export const DECK = RULES.decks[GROUP.deck];
const MIN = RULES.limits.minSpellSize;
const MAX = RULES.limits.maxSpellSize;
const ENCH_MAX = enchantmentMax(GROUP.deck);

// ── Cards: 'void-07', 'wild-1' ──────────────────────────────────────────────────────
export function card(id) {
  const [e, n] = id.split('-');
  return e === 'wild' ? { id, e, v: null } : { id, e, v: Number(n) };
}
const isWild = (id) => id.startsWith('wild');
export const fullDeck = () => [
  ...DECK.energies.flatMap((e) => Array.from({ length: DECK.maxValue - DECK.minValue + 1 }, (_, i) => e + '-' + String(DECK.minValue + i).padStart(2, '0'))),
  ...Array.from({ length: DECK.wilds }, (_, i) => 'wild-' + (i + 1)),
];

function shuffle(list, seed) {
  let a = seed >>> 0;
  const random = () => { a = (a + 0x6d2b79f5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

// ── Reading a set of cards ──────────────────────────────────────────────────────────
/**
 * Every way these cards make one spell, best score first: [{ kind, as, lo, pts }].
 * `as` holds the number each wild stands for (runs only).
 * @param prev  the spell most of them came from: its wilds keep their numbers, and a spell
 *              with two or more wilds stays the kind it was named, while it still can.
 */
export function readings(ids, prev = null) {
  const size = ids.length;
  if (size < MIN || size > MAX) return [];
  const reals = ids.filter((id) => !isWild(id)).map(card);
  const wilds = ids.filter(isWild);
  if (!reals.length) return [];
  const oneEnergy = reals.every((c) => c.e === reals[0].e);
  const out = [];
  const fixed = Object.fromEntries(wilds.filter((w) => prev && prev.as && prev.as[w] != null).map((w) => [w, prev.as[w]]));
  const free = wilds.filter((w) => fixed[w] == null);
  const held = [...reals.map((c) => c.v), ...Object.values(fixed)];
  if (new Set(held).size === held.length) {
    const from = Math.max(DECK.minValue, Math.max(...held) - size + 1);
    const to = Math.min(DECK.maxValue - size + 1, Math.min(...held));
    for (let lo = from; lo <= to; lo++) {
      const gaps = Array.from({ length: size }, (_, i) => lo + i).filter((v) => !held.includes(v));
      out.push({ kind: oneEnergy ? 'perfect' : 'transfiguration', lo, as: { ...fixed, ...Object.fromEntries(free.map((w, i) => [w, gaps[i]])) } });
    }
  }
  // A same-energy run is always a Perfect Transmutation; only two wilds leave a choice.
  if (oneEnergy && (!out.length || wilds.length >= 2)) out.push({ kind: 'conjuration', as: {}, lo: null });
  if (size <= ENCH_MAX && reals.every((c) => c.v === reals[0].v) && new Set(reals.map((c) => c.e)).size === reals.length) out.push({ kind: 'enchantment', as: {}, lo: null });
  const kept = prev && wilds.length >= 2 ? out.filter((r) => r.kind === prev.kind) : [];
  return (kept.length ? kept : out)
    .map((r) => ({ ...r, pts: points(r.kind, size) || 0 }))
    .sort((a, b) => b.pts - a.pts || (b.lo || 0) - (a.lo || 0));
}
const matches = (r, pick) => !pick || (r.kind === pick.kind && (r.lo ?? null) === (pick.lo ?? null));

/** Cards in the order you would lay them: a run by number, anything else by energy, then number. */
function ordered(ids, as = {}) {
  const at = (id) => (as[id] != null ? as[id] : isWild(id) ? 99 : card(id).v);
  const energy = (id) => (isWild(id) ? 9 : DECK.energies.indexOf(card(id).e));
  const run = Object.keys(as).length || new Set(ids.map(at)).size === ids.length;
  return ids.slice().sort((a, b) => (run ? at(a) - at(b) : energy(a) - energy(b)) || at(a) - at(b));
}
function makeSpell(id, ids, pick, prev) {
  const r = readings(ids, prev).find((x) => matches(x, pick)) || null;
  return { id, kind: r ? r.kind : null, as: r ? r.as : {}, lo: r ? r.lo : null, cards: ordered(ids, r ? r.as : {}) };
}
export const spellPoints = (sp) => (sp.kind ? points(sp.kind, sp.cards.length) || 0 : 0);
export const bookPoints = (book) => book.reduce((n, sp) => n + spellPoints(sp), 0);
const grant = (sp) => (sp.kind === 'enchantment' ? castTier('enchantment', sp.cards.length).counters : 0);
const grants = (book) => book.reduce((n, sp) => n + grant(sp), 0);

/** What casting this spell does: { draw, discard, take }. */
export function castEffect(sp) {
  const out = { draw: 0, discard: 0, take: 0 };
  if (!sp.kind) return out;
  const tier = castTier(sp.kind, sp.cards.length);
  for (const part of tier.parts || [tier]) { out.draw += part.draw || 0; out.discard += part.discard || 0; out.take += part.take || 0; }
  return out;
}

// ── The table ───────────────────────────────────────────────────────────────────────
export function deal({ seed, first, at, game = null, ending = null }, seats = 2) {
  const deck = shuffle(fullDeck(), seed);
  const S = RULES.setup;
  const players = Array.from({ length: seats }, () => ({ hand: deck.splice(0, S.handSize), book: [], counters: GROUP.startingCounters, soon: 0, bound: null }));
  return {
    seed, first, startedAt: at, endedAt: null,
    phase: 'binding', // 'binding' | 'main' | 'drought' | 'over'
    players, array: deck.splice(0, S.arraySize), source: deck, reserve: [], released: null,
    expansion: game, ending, // The Schism: `severance` chooses a share, `lead` plays first this round
    rift: null, severance: game === 'schism' ? first : null, lead: first,
    turn: first, round: 1, collected: false, casts: [], used: 0, trade: null, lastTurn: false,
    stats: { droughtRound: null, emptiedBy: null, spellDiscards: seats > 0 ? Array(seats).fill(0) : [], spellsCast: Array(seats).fill(0), chose: Array(seats).fill(0), tookMore: Array(seats).fill(0) },
    fresh: [], log: [],
  };
}
export const inPlay = (s) => s.phase === 'main' || s.phase === 'drought';
/** Where the player is in their turn. */
export const step = (s) => (s.rift ? 'rift' : !s.collected ? 'collection' : s.phase === 'drought' || s.used ? 'learning' : 'casting');
/** Counters still free: during Casting those not on a spell, after Recall those not spent. */
export const countersLeft = (s, p) => s.players[p].counters - (s.turn === p && inPlay(s) ? (step(s) === 'learning' ? s.used : s.casts.length) : 0);
const clone = ({ log, ...rest }) => ({ ...JSON.parse(JSON.stringify(rest)), log: log.slice() }); // log entries never change
const without = (list, gone) => list.filter((x) => !gone.includes(x));
const holdsAll = (list, ids) => ids.length > 0 && new Set(ids).size === ids.length && ids.every((id) => list.includes(id));

/** How a learning move changes this player's Enchantment capacity, before the move is made. */
function change(player, before, after) {
  const net = after - before;
  if (net >= 0) return { soon: net, loss: 0 };
  const cancelled = Math.min(player.soon, -net);
  return { soon: -cancelled, loss: -net - cancelled };
}
/** The Spellbook after a learning move, and what the move costs; null if it cannot be done. */
function rebuilt(s, m, n) {
  const me = s.players[m.p];
  if (m.t === 'learn') {
    if (!holdsAll(me.hand, m.cards)) return null;
    return { cost: 1, hand: without(me.hand, m.cards), book: [...me.book, makeSpell('s' + n, m.cards, m.pick)] };
  }
  if (m.t === 'reshape') {
    const broken = me.book.filter((sp) => m.spells.includes(sp.id));
    const freed = broken.flatMap((sp) => sp.cards);
    const used = m.groups.flatMap((g) => g.cards);
    if (!broken.length || broken.length !== m.spells.length || used.length !== freed.length || !holdsAll(freed, used)) return null;
    return { cost: broken.length, hand: me.hand, book: [...me.book.filter((sp) => !broken.includes(sp)), ...m.groups.map((g, i) => makeSpell('s' + n + '-' + i, g.cards, g.pick))] };
  }
  const sp = me.book.find((x) => x.id === m.spell);
  if (!sp) return null;
  const swap = (next) => me.book.flatMap((x) => (x === sp ? (next ? [next] : []) : [x]));
  if (m.t === 'empower') {
    if (!holdsAll(me.hand, m.cards)) return null;
    return { cost: 1, hand: without(me.hand, m.cards), book: swap(makeSpell(sp.id, [...sp.cards, ...m.cards], m.pick, sp)) };
  }
  if (m.t === 'unlearn') {
    if (!holdsAll(sp.cards, m.cards)) return null;
    const stay = without(sp.cards, m.cards);
    const all = !readings(stay, sp).length; // what would stay is not a spell, so all of it returns
    return { cost: 1, all, back: all ? sp.cards : m.cards, hand: [...me.hand, ...(all ? sp.cards : m.cards)], book: swap(all ? null : makeSpell(sp.id, stay, m.pick, sp)) };
  }
  return null;
}
const LEARNING = ['learn', 'empower', 'reshape', 'unlearn'];

/**
 * What the rules would say about this move: a list of { k, ...vars }. Empty means fine.
 * Whether it is possible at all is `apply`'s business.
 */
export function check(s, m) {
  const out = [];
  if (!inPlay(s)) return out;
  const me = s.players[m.p];
  if (s.trade && !['discard', 'take', 'cap'].includes(m.t)) out.push({ k: 'tradeOpen', n: s.trade.discard });
  if (s.rift) { if (m.t === 'sever' && s.rift.tithe && !m.tithe) out.push({ k: 'noTithe' }); return out; }
  const collected = { k: s.expansion === 'schism' && !drawsInstead(s) ? 'riftOnly' : 'collected' };
  if (m.t === 'draw' && s.collected) out.push(collected);
  if (m.t === 'take') {
    if (s.trade) { if (s.trade.discard) out.push({ k: 'discardFirst', n: s.trade.discard }); } else if (s.collected) out.push(collected);
  }
  if (m.t === 'discard' && (!s.trade || m.cards.length > s.trade.discard)) out.push({ k: 'discardExtra' });
  if (m.t === 'cast') {
    const sp = me.book.find((x) => x.id === m.spell);
    if (!sp) return out;
    const fx = castEffect(sp);
    if (!s.collected) out.push({ k: 'collectFirst' });
    if (s.used) out.push({ k: 'castAfterLearning' });
    if (s.casts.includes(sp.id)) out.push({ k: 'castTwice' });
    if (s.casts.length >= me.counters) out.push({ k: 'noCounters', n: me.counters });
    if (fx.draw + fx.take > s.source.length && !(fx.take && !fx.draw)) out.push({ k: 'sourceShort', n: s.source.length });
    if (me.hand.length + fx.draw < fx.discard) out.push({ k: 'handShort', n: fx.discard });
  }
  if (LEARNING.includes(m.t)) {
    if (!s.collected) out.push({ k: 'collectFirst' });
    const r = rebuilt(s, m, 0);
    if (!r) return out;
    const { loss } = change(me, grants(me.book), grants(r.book));
    const free = me.counters - s.used;
    if (free < r.cost) out.push({ k: 'noCounters', n: me.counters });
    else if (loss && free < r.cost + loss) out.push({ k: 'lossTooBig', cost: r.cost, loss, free });
    if (r.book.some((sp) => !sp.kind && !me.book.some((old) => old.id === sp.id && !old.kind))) out.push({ k: 'notASpell' });
  }
  if (m.t === 'end' && !s.collected) out.push({ k: 'noCollection' });
  return out;
}

function toHand(s, p, pile, n) {
  const got = pile.splice(0, n);
  s.players[p].hand.push(...got);
  s.fresh.push(...got);
  return got.length;
}
function settle(s, p, n) {
  if (s.phase === 'main' && !s.source.length && !s.trade && !s.rift) {
    s.released = shuffle([...s.array.filter(Boolean), ...s.reserve], s.seed + n * 7919);
    s.array = []; s.reserve = []; s.casts = []; s.phase = 'drought'; s.collected = true;
    s.stats.droughtRound = s.round; s.stats.emptiedBy = p; // a seat, or 'rift'
    s.log.push({ p: s.turn, k: 'drought', n: s.released.length });
  }
  if (s.phase === 'drought' && !s.released.length) s.lastTurn = true;
}

/** The Schism, in the Drought, when this game draws cards there instead of opening Rifts. */
export const drawsInstead = (s) => s.expansion === 'schism' && s.phase === 'drought' && s.ending === 'draw';
/** How many cards one Collection draws. */
export const drawSize = (s) => Math.min(drawsInstead(s) ? SCHISM.droughtDraw : 1, (s.released || s.source).length);

function startTurn(s, p) {
  s.turn = p; s.casts = []; s.used = 0;
  // The Rift stands in for Collection. Drawing in the Drought starts the round after it begins,
  // because both players already had a share in the round that emptied the Source.
  s.collected = s.expansion === 'schism' && !(drawsInstead(s) && s.round > s.stats.droughtRound);
  const me = s.players[p];
  me.counters += me.soon; me.soon = 0;
  s.log.push({ p, k: 'turn', round: s.round });
}
/** The Schism: the player without the Severance splits a new Rift. */
function openRound(s) {
  s.lead = s.severance;
  if (drawsInstead(s)) { startTurn(s, s.severance); return; }
  const dry = s.phase === 'drought';
  const cards = (dry ? s.released : s.source).splice(0, dry ? SCHISM.droughtReveal : SCHISM.reveal);
  s.turn = 1 - s.severance; s.casts = []; s.used = 0;
  s.rift = { cards, tithe: !dry && cards.length > 1, shares: null };
  s.log.push({ p: s.turn, k: 'rift', round: s.round, n: cards.length });
}
function riftMove(s, m, n) {
  const r = s.rift;
  if (m.t === 'sever') {
    if (r.shares || !Array.isArray(m.shares) || m.shares.length !== 2) return false;
    const all = [...(m.tithe ? [m.tithe] : []), ...m.shares.flat()];
    if (all.length !== r.cards.length || !holdsAll(r.cards, all)) return false;
    if (m.tithe) s.reserve.unshift(m.tithe);
    r.cards = m.shares.flat(); r.shares = m.shares.map((x) => x.slice());
    s.turn = s.severance;
    s.log.push({ p: m.p, k: m.tithe ? 'severed' : 'severedOnly', card: m.tithe, split: r.shares.map((x) => x.length) });
    return true;
  }
  if (m.t !== 'claim' || !r.shares || !r.shares[m.share]) return false;
  const other = 1 - m.p;
  const [mine, theirs] = [r.shares[m.share], r.shares[1 - m.share]];
  s.players[m.p].hand.push(...mine); s.players[other].hand.push(...theirs);
  s.fresh = r.cards; s.rift = null;
  s.stats.chose[m.p] += 1;
  if (mine.length !== theirs.length) {
    s.severance = mine.length < theirs.length ? m.p : other;
    s.stats.tookMore[1 - s.severance] += 1;
  }
  s.lead = s.severance;
  s.log.push({ p: m.p, k: 'claimed', cards: mine }, { p: other, k: 'given', cards: theirs });
  settle(s, 'rift', n);
  startTurn(s, s.lead);
  return true;
}

/** The table after a move, or the same object if the move cannot be done. `n` is its number. */
export function apply(before, m, n) {
  const s = clone(before);
  const me = s.players[m.p];
  if (!me) return before;
  const log = (k, vars) => s.log.push({ p: m.p, k, ...vars });
  if (m.t === 'finish') {
    if (s.phase === 'over') return before;
    s.phase = 'over'; s.endedAt = m.at; log('finish');
    return s;
  }
  if (m.t === 'cap') { if (me.counters + m.d < 0) return before; me.counters += m.d; log('cap', { n: me.counters }); return s; }
  if (m.t === 'bind') {
    if (s.phase !== 'binding' || me.bound || !me.hand.includes(m.card)) return before;
    me.bound = m.card; me.hand = without(me.hand, [m.card]);
    if (s.players.every((p) => p.bound)) {
      s.reserve = s.players.map((p) => p.bound).reverse();
      s.players.forEach((p, i) => s.log.push({ p: i, k: 'bound', card: p.bound }));
      s.phase = 'main';
      s.log.push({ p: s.first, k: s.expansion === 'schism' ? 'severance' : 'begins' });
      if (s.expansion === 'schism') openRound(s);
    }
    return s;
  }
  if (!inPlay(s) || s.turn !== m.p) return before;
  if (s.rift) return riftMove(s, m, n) ? s : before;
  s.fresh = without(s.fresh, me.hand); // the other player's new cards stay marked until they move
  const pile = s.phase === 'drought' ? s.released : s.source;

  if (m.t === 'draw') {
    if (!pile.length) return before;
    const got = toHand(s, m.p, pile, drawSize(s)); s.collected = true;
    log(s.phase === 'drought' ? 'drewReleased' : 'drew', { n: got });
  } else if (m.t === 'take') {
    const i = s.array.indexOf(m.card);
    if (i < 0) return before;
    me.hand.push(m.card); s.fresh.push(m.card);
    s.array[i] = s.source.shift() || null;
    if (s.trade) { s.trade.take -= 1; if (s.trade.take <= 0 && s.trade.discard <= 0) s.trade = null; } else s.collected = true;
    log('took', { card: m.card });
  } else if (m.t === 'discard') {
    if (!holdsAll(me.hand, m.cards)) return before;
    me.hand = without(me.hand, m.cards);
    if (s.phase === 'drought') s.released.push(...m.cards); else s.reserve.unshift(...m.cards);
    if (s.trade) {
      s.stats.spellDiscards[m.p] += Math.min(m.cards.length, s.trade.discard);
      s.trade.discard = Math.max(0, s.trade.discard - m.cards.length);
      if (s.trade.take <= 0 && s.trade.discard <= 0) s.trade = null;
    }
    log('discarded', { cards: m.cards });
  } else if (m.t === 'cast') {
    const sp = me.book.find((x) => x.id === m.spell);
    if (!sp || s.phase !== 'main' || !sp.kind || sp.kind === 'enchantment') return before;
    const fx = castEffect(sp);
    s.casts.push(sp.id); s.stats.spellsCast[m.p] += 1;
    log('cast', { kind: sp.kind, size: sp.cards.length, drew: Math.min(fx.draw, s.source.length) });
    toHand(s, m.p, s.source, fx.draw);
    if (fx.take && s.array.some(Boolean)) s.trade = { discard: fx.discard, take: fx.take };
  } else if (LEARNING.includes(m.t)) {
    const r = rebuilt(s, m, n);
    if (!r) return before;
    const made = r.book.filter((sp) => !me.book.some((old) => old.id === sp.id && old.cards.length === sp.cards.length));
    const c = change(me, grants(me.book), grants(r.book));
    const was = (me.book.find((x) => x.id === m.spell) || {}).kind;
    me.book = r.book; me.hand = r.hand;
    if (r.back) s.fresh = r.back.slice();
    s.used += r.cost; me.counters = Math.max(0, me.counters - c.loss); me.soon += c.soon;
    s.trade = null;
    log(m.t, { made: made.map((sp) => ({ kind: sp.kind, size: sp.cards.length })), was, back: r.back && r.back.length, broke: m.spells && m.spells.length, soon: c.soon, loss: c.loss });
  } else if (m.t === 'end') {
    s.trade = null;
    settle(s, m.p, n);
    const schism = s.expansion === 'schism';
    const roundOver = schism ? s.turn !== s.lead : (s.turn + 1) % s.players.length === s.first;
    // A Rift hands both players the last cards, so both get their Learning phase.
    if (s.lastTurn && (roundOver || !schism || s.ending === 'draw')) { s.phase = 'over'; s.endedAt = m.at; log('ended'); return s; }
    if (roundOver) s.round += 1;
    if (schism && roundOver) openRound(s); else startTurn(s, (s.turn + 1) % s.players.length);
    return s;
  } else return before;
  settle(s, m.p, n);
  return s;
}

/** Replay a room's moves: seats (who sits where), the current table, and what Undo would undo. */
export function replay(moves) {
  const seats = [];
  let stack = [];
  let version = TABLE_VERSION;
  moves.forEach((m, n) => {
    if (m.t === 'sit') { const seat = seats.findIndex((x) => x.id === m.id); if (seat >= 0) seats[seat].name = m.name; else if (seats.length < 2) seats.push({ id: m.id, name: m.name }); return; }
    if (m.t === 'start') { if (seats.length < 2) return; version = m.v; stack = [{ n, s: deal(m, seats.length) }]; return; }
    if (!stack.length) return;
    const top = stack.at(-1);
    if (m.t === 'undo') { if (stack.length > 1 && top.n === m.n) stack.pop(); return; }
    const s = apply(top.s, m, n);
    if (s !== top.s) stack.push({ n, s, p: m.p });
  });
  const top = stack.at(-1) || null;
  return { seats, table: top && top.s, undo: stack.length > 1 ? { n: top.n, p: top.p } : null, version };
}

/** The numbers worth keeping after a game. */
export function summary(s) {
  const drought = s.stats.droughtRound;
  return {
    minutes: s.endedAt ? Math.max(1, Math.round((s.endedAt - s.startedAt) / 60000)) : null,
    first: s.first, rounds: drought || s.round, droughtRounds: drought ? s.round - drought : 0, emptiedBy: s.stats.emptiedBy,
    players: s.players.map((p, i) => ({
      total: bookPoints(p.book), cards: p.book.reduce((n, sp) => n + sp.cards.length, 0),
      spells: p.book.map((sp) => ({ kind: sp.kind, size: sp.cards.length, pts: spellPoints(sp) })).sort((a, b) => b.pts - a.pts),
      cast: s.stats.spellsCast[i], discards: s.stats.spellDiscards[i],
      chose: s.stats.chose[i], tookMore: s.stats.tookMore[i],
    })),
  };
}
/** Winner's seat, or null for a true tie. Tiebreakers: most spells, then the largest single spell. */
export function winner(s) {
  const rank = summary(s).players.map((p, i) => ({ i, by: [p.total, p.spells.length, Math.max(0, ...p.spells.map((x) => x.size))] }));
  rank.sort((a, b) => b.by[0] - a.by[0] || b.by[1] - a.by[1] || b.by[2] - a.by[2]);
  return rank[0].by.every((x, i) => x === rank[1].by[i]) ? null : rank[0].i;
}
export const totalCards = (s) => s.players.reduce((n, p) => n + p.hand.length + (s.phase === 'binding' && p.bound ? 1 : 0) + p.book.reduce((k, sp) => k + sp.cards.length, 0), 0) + s.source.length + s.array.filter(Boolean).length + s.reserve.length + (s.released || []).length + (s.rift ? s.rift.cards.length : 0);
export const DECK_SIZE = deckSize(DECK);
