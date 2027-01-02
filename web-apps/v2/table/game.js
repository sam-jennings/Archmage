// SHARED CARD TABLE — what is on the table. Pure: no DOM, no network, no words.
//
// A game is a list of moves. Every phone replays the same list and gets the same table, so
// only moves travel between phones. Shuffles use the seed in the `start` move.
//
// The table helps; it does not police. `apply` does any move that is physically possible.
// `check` lists what the rules would object to, and the page asks before going ahead.
// Every rule number comes from data/current.js.
import { RULES, deckSize, enchantmentMax, points, castTier } from '../data/current.js';

/**
 * Which way of replaying a game was dealt with; phones must agree. Raise a number whenever the same
 * moves would give a different table. Three seats, four or more (`many`) and the later expansions have their own numbers, so that
 * a page loaded before they existed asks to be reloaded instead of dealing the wrong table.
 */
const VERSIONS = { 2: '2/' + RULES.id, 3: '3/' + RULES.id, duels: '4/' + RULES.id, seals: '5/' + RULES.id, many: '6/' + RULES.id, deal5: '7/' + RULES.id, echo: '8/' + RULES.id, computers: '9/' + RULES.id, rules: '10/' + RULES.id, decks: '11/' + RULES.id };
/** Deals that can have more than three players; the others stop at three, even if more have sat down. */
const MANY = [VERSIONS.many, VERSIONS.deal5, VERSIONS.echo, VERSIONS.computers, VERSIONS.rules, VERSIONS.decks];
export const TABLE_VERSION = VERSIONS[2];
/**
 * `rules`: some rules on trial are on. `computers`: the computer plays a seat, or a seat was given up since the
 * table opened; a page from before that was possible would count the seats, or take moves back, differently.
 * `decks`: the same, with a deck that a page from before it existed would deal wrongly.
 * Numbers 7 and 8 are only in games from before each rule had its own switch.
 */
export const versionFor = (seats, game = null, { rules = [], computers = false } = {}) => (rules.some((k) => ['echo3', 'fewwilds'].includes(k)) ? VERSIONS.decks : rules.length ? VERSIONS.rules : computers ? VERSIONS.computers : seats > 3 ? VERSIONS.many : VERSIONS[game] || VERSIONS[seats]);
export const canReplay = (version) => Object.values(VERSIONS).includes(version);
export const MAX_SEATS = RULES.players.max;

// Rules on trial in the plain game, each with its own switch. Nothing here is in the rulebook. `from` and `to`: the
// player counts a rule changes anything for; `needs`: it only matters with one of these. The `start` move lists the ones that are on as `rules`.
export const SWITCHES = {
  five: { from: 3, to: MAX_SEATS }, // deal 5 cards; two players are still dealt 7
  nowild: { from: 2, to: MAX_SEATS }, // a wild in the opening Array is replaced
  endcheck: { from: 2, to: MAX_SEATS }, // a Drought round begins only if there is a card for everyone
  echo3: { from: 3, to: 3 }, // the deck of five and six players, still with one starting counter
  echo4: { from: 4, to: 4 }, // the same with four players
  fewwilds: { from: 3, to: 4, needs: ['echo3', 'echo4'] }, // that deck without its 2 extra wilds
  newtrade: { from: 2, to: MAX_SEATS }, // Transfigurations discard 1 and take 1, or take 2 with four or more cards; Perfect Transmutations too
  counter: { from: 5, to: MAX_SEATS }, // one starting counter at five and six players
};
/** The set testers are offered as "Test rules" (four-player length and fairness, 2027-01-01). */
export const TEST_RULES = ['five', 'nowild', 'endcheck'];
/** The rules that change which cards are in the deck. */
export const DECKS = ['echo3', 'echo4', 'fewwilds'];
const FIVE = 5;
const NEW_TRADE = { discard: 1, take: 1, more: 2, from: 4 };
/** Can this rule do something with this many players? */
export const worksAt = (key, seats) => seats >= SWITCHES[key].from && seats <= SWITCHES[key].to;
/** Those of these rules that do something with this many players, always in the same order. */
export const rulesFor = (list, seats) => Object.keys(SWITCHES).filter((k) => list.includes(k) && worksAt(k, seats) && (!SWITCHES[k].needs || SWITCHES[k].needs.some((x) => list.includes(x) && worksAt(x, seats))));
/** The rules a `start` move names. Older games have `variant` and `echo` instead. */
const rulesIn = (m, seats) => rulesFor([...(Array.isArray(m.rules) ? m.rules : []), ...(m.variant === 'deal5' ? TEST_RULES : []), ...(m.echo ? ['echo4'] : [])], seats);
/** Is this rule on trial on at this table? */
export const hasRule = (s, key) => !!s.rules?.includes(key);
/** How many cards each player is dealt, before one goes to the Arcane Reserve. */
export const handSizeFor = (seats, rules = []) => (rules.includes('five') ? FIVE : RULES.setup.handSize);

// The Schism v0.1, Tier 1 (expansion/the-schism/). What happens in its Drought is still open, so
// the `start` move says which version this game tries: 'rift' keeps splitting, 'draw' drops it.
export const SCHISM = { reveal: 4, droughtReveal: 3, droughtDraw: 2, endings: ['rift', 'draw'] };

// The Schools v0.2 and The Last Rites v0.2 (expansion/schools-and-last-rites/).
export const SCHOOLS = ['ashbinders', 'depthseekers', 'archivists', 'chronomancers', 'menders', 'harmonists', 'lucent', 'gravewrights'];
/** Rites. `cost`: how many cards to banish from hand, and what they must share. */
export const RITES = {
  binding: { cost: 2, same: 'energy', pts: 2, spell: true },
  pattern: { cost: 3, same: 'energy', pts: 5, needs: 6 },
  ash: { cost: 3, all: true, max: 4 },
  grave: { cost: 1 },
  transposition: { cost: 2, same: 'number' },
  sundering: { cost: 0, pts: 4, spell: true, size: 3 },
  silence: { cost: 3, same: 'energy' },
  dusk: { cost: 2 },
};
export const RITE_LIMIT = 2;

// Spell Duels, Tier 2 "Resonance Gambits" (expansion/spell-duels/). Each form and its energy.
export const FORMS = { flare: 'radiance', dampen: 'void', displace: 'flux', imprint: 'aether' };

/** The rulebook's group for this many players: five and six add Echo, two more wilds and a second starting counter. */
const rulebookGroup = (seats) => RULES.players.groups.find((g) => seats >= g.min && seats <= g.max);
const ONE_COUNTER = 4; // what up to four players start with
export function groupFor(seats, rules = []) {
  const echo = rules.includes('echo3') || rules.includes('echo4');
  const group = rulebookGroup(echo ? 5 : seats);
  return echo || rules.includes('counter') ? { ...group, startingCounters: rulebookGroup(ONE_COUNTER).startingCounters } : group;
}
export function deckFor(seats, rules = []) {
  const deck = RULES.decks[groupFor(seats, rules).deck];
  return rules.includes('fewwilds') ? { ...deck, wilds: RULES.decks[rulebookGroup(seats).deck].wilds } : deck;
}
/** The most cards an Enchantment can hold. */
export const enchMaxFor = (seats, rules = []) => enchantmentMax(groupFor(seats, rules).deck);
/** Every energy there is, in the order they are laid out; and the lowest and highest numbers, the same in both decks. */
export const ENERGIES = RULES.decks.echo.energies;
const { minValue: LOWEST, maxValue: HIGHEST } = deckFor(2);

// Rituals & Mastery Seals v0.2 (expansion/rituals-and-seals/). `outer` Seals stop when the Drought begins.
// `needs`: what each marked spell must be, in order. `also` looks at them together.
const T = 'transfiguration'; const C = 'conjuration'; const E = 'enchantment';
export const SEALS = {
  continuity: { outer: true, needs: [[T, 5]] },
  breadth: { outer: true, needs: [[T, 4]], also: ([sp], seats) => new Set(sp.cards.filter((id) => !isWild(id)).map((id) => card(id).e)).size >= deckFor(seats).energies.length - 1 },
  symmetry: { outer: true, needs: [[C, 0], [T, 0]], also: ([a, b]) => a.cards.length === b.cards.length },
  flame: { needs: [[E, 0], [E, 0], [E, 0]] },
  note: { needs: [[C, 0], [T, 0], [E, 0]] },
  magnitude: { needs: [[C, 6]] },
};
export const SEAL_LIMIT = 2;
const MIN = RULES.limits.minSpellSize;
const MAX = RULES.limits.maxSpellSize;

// ── Cards: 'void-07', 'wild-1'; 'void-08~07' is Void 7 made into an 8 by Transposition ──────────────────────────────────────────────────────
export function card(id) {
  const [e, n] = id.split('-');
  return e === 'wild' ? { id, e, v: null } : { id, e, v: parseInt(n, 10) };
}
/** The card as printed. */
export const printed = (id) => (id.includes('~') ? id.split('-')[0] + '-' + id.split('~')[1] : id);
const isWild = (id) => id.startsWith('wild');
export const fullDeck = (seats = 2, rules = []) => [
  ...deckFor(seats, rules).energies.flatMap((e) => Array.from({ length: HIGHEST - LOWEST + 1 }, (_, i) => e + '-' + String(LOWEST + i).padStart(2, '0'))),
  ...Array.from({ length: deckFor(seats, rules).wilds }, (_, i) => 'wild-' + (i + 1)),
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
 * @param enchMax  the most cards an Enchantment can hold at this table
 */
export function readings(ids, prev = null, enchMax = enchMaxFor(2)) {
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
    const from = Math.max(LOWEST, Math.max(...held) - size + 1);
    const to = Math.min(HIGHEST - size + 1, Math.min(...held));
    for (let lo = from; lo <= to; lo++) {
      const gaps = Array.from({ length: size }, (_, i) => lo + i).filter((v) => !held.includes(v));
      out.push({ kind: oneEnergy ? 'perfect' : 'transfiguration', lo, as: { ...fixed, ...Object.fromEntries(free.map((w, i) => [w, gaps[i]])) } });
    }
  }
  // A same-energy run is always a Perfect Transmutation; only two wilds leave a choice.
  if (oneEnergy && (!out.length || wilds.length >= 2)) out.push({ kind: 'conjuration', as: {}, lo: null });
  if (size <= enchMax && reals.every((c) => c.v === reals[0].v) && new Set(reals.map((c) => c.e)).size === reals.length) out.push({ kind: 'enchantment', as: {}, lo: null });
  const kept = prev && wilds.length >= 2 ? out.filter((r) => r.kind === prev.kind) : [];
  return (kept.length ? kept : out)
    .map((r) => ({ ...r, pts: points(r.kind, size) || 0 }))
    .sort((a, b) => b.pts - a.pts || (b.lo || 0) - (a.lo || 0));
}
const matches = (r, pick) => !pick || (r.kind === pick.kind && (r.lo ?? null) === (pick.lo ?? null));

/** Cards in the order you would lay them: a run by number, anything else by energy, then number. */
function ordered(ids, as = {}) {
  const at = (id) => (as[id] != null ? as[id] : isWild(id) ? 99 : card(id).v);
  const energy = (id) => (isWild(id) ? 9 : ENERGIES.indexOf(card(id).e));
  const run = Object.keys(as).length || new Set(ids.map(at)).size === ids.length;
  return ids.slice().sort((a, b) => (run ? at(a) - at(b) : energy(a) - energy(b)) || at(a) - at(b));
}
function makeSpell(id, ids, enchMax, pick, prev) {
  const r = readings(ids, prev, enchMax).find((x) => matches(x, pick)) || null;
  return { id, kind: r ? r.kind : null, as: r ? r.as : {}, lo: r ? r.lo : null, cards: ordered(ids, r ? r.as : {}) };
}
export const spellPoints = (sp) => (sp.kind ? points(sp.kind, sp.cards.length) || 0 : 0);
export const bookPoints = (book) => book.reduce((n, sp) => n + spellPoints(sp), 0);
const grant = (sp) => (sp.kind === 'enchantment' ? castTier('enchantment', sp.cards.length).counters : 0);
const grants = (book) => book.reduce((n, sp) => n + grant(sp), 0);

/** What casting this spell does: { draw, discard, take }. A School or a rule on trial can change it; `extra` is the Depthseekers' choice to draw 3. */
export function castEffect(sp, school = null, { extra = false, rules = [] } = {}) {
  const out = { draw: 0, discard: 0, take: 0 };
  if (!sp.kind) return out;
  const tier = castTier(sp.kind, sp.cards.length);
  for (const part of tier.parts || [tier]) { out.draw += part.draw || 0; out.discard += part.discard || 0; out.take += part.take || 0; }
  if (out.take && rules.includes('newtrade')) { out.discard = NEW_TRADE.discard; out.take = sp.cards.length >= NEW_TRADE.from ? NEW_TRADE.more : NEW_TRADE.take; }
  if (school === 'ashbinders' && sp.kind === 'transfiguration') out.discard = Math.min(out.discard, 1);
  if (extra && canDrawThree(sp, school)) out.draw = 3;
  return out;
}

export const canDrawThree = (sp, school) => school === 'depthseekers' && sp.kind === 'conjuration' && sp.cards.length >= 6;
/** The spell as Empower sees it: the Lucent Order may number the wilds again. */
export const asGrown = (sp, school) => (school === 'lucent' ? { ...sp, as: {} } : sp);

/** Points for a School's Lean, on the Spellbook as it stands. */
export function lean(s, p) {
  const { school, book } = s.players[p];
  const spells = book.filter((sp) => sp.kind);
  const size = (sp) => sp.cards.length;
  const largest = (q) => Math.max(0, ...q.book.filter((sp) => sp.kind).map(size));
  const cards = spells.flatMap((sp) => sp.cards);
  switch (school) {
    case 'ashbinders': return spells.filter((sp) => sp.kind === 'transfiguration').length;
    case 'depthseekers': return 2 * spells.filter((sp) => sp.kind === 'conjuration' && size(sp) >= 6).length;
    case 'archivists': return spells.length >= 4 ? 2 : 0;
    case 'chronomancers': return spells.some((sp) => size(sp) >= 5) ? 2 : 0;
    case 'menders': return Math.min(4, new Set(spells.map((sp) => sp.kind)).size);
    case 'harmonists': return new Set(cards.filter((id) => !isWild(id)).map((id) => card(id).e)).size;
    case 'lucent': return Math.min(4, 2 * cards.filter(isWild).length);
    case 'gravewrights': return s.players.every((q, i) => i === p || largest(q) < largest(s.players[p])) ? 2 : 0;
    default: return 0;
  }
}
/** Everything a player has scored so far. */
export const score = (s, p) => bookPoints(s.players[p].book) + lean(s, p) + s.players[p].ritePts;

// ── The table ───────────────────────────────────────────────────────────────────────
export function deal(m, seats = 2) {
  const { seed, first, at, game = null, ending = null } = m;
  const rules = rulesIn(m, seats);
  let deck = shuffle(fullDeck(seats, rules), seed);
  const S = RULES.setup;
  const players = Array.from({ length: seats }, () => ({ hand: deck.splice(0, handSizeFor(seats, rules)), book: [], counters: groupFor(seats, rules).startingCounters, soon: 0, bound: null, school: null, aside: null, song: null, ritePts: 0, rites: [], warded: false, seals: [] }));
  const array = deck.splice(0, S.arraySize);
  if (rules.includes('nowild') && array.some(isWild)) { // replace each from the Source, then shuffle the wilds in
    const out = array.filter(isWild);
    array.forEach((id, i) => { if (isWild(id)) array[i] = deck.splice(deck.findIndex((x) => !isWild(x)), 1)[0]; });
    deck = shuffle([...deck, ...out], seed + 202);
  }
  return {
    seed, first, startedAt: at, endedAt: null,
    phase: game === 'schools' ? 'schools' : 'binding', // 'schools' | 'binding' | 'main' | 'drought' | 'over'
    players, array, source: deck, reserve: [], released: null,
    ...(rules.length ? { rules } : {}), // rules on trial
    expansion: game, ending, // The Schism: `severance` chooses a share, `lead` plays first this round
    market: game === 'schools' ? shuffle(SCHOOLS, seed + 101).slice(0, seats + 2) : null,
    rites: game === 'rites' ? {} : null, banished: [], riteDone: false, dryTurn: false,
    offer: false, // Continuity may be used now
    duel: null, dueled: false, imprints: [], due: [], // Spell Duels: `due` lists Imprints to pay once the marked spell has finished
    peek: null, // someone must choose a card before anything else happens: { kind, p, cards, held }
    swap: null, delayed: false, recalled: false, // the Menders' offer; the Chronomancers' late Collection
    rift: null, severance: game === 'schism' ? first : null, lead: first,
    turn: game === 'schools' ? (first + seats - 1) % seats : first, round: 1, collected: false, casts: [], used: 0, trade: null, lastTurn: false,
    stats: { droughtRound: null, emptiedBy: null, spellDiscards: seats > 0 ? Array(seats).fill(0) : [], spellsCast: Array(seats).fill(0), chose: Array(seats).fill(0), tookMore: Array(seats).fill(0), dryTurns: Array(seats).fill(0), duels: [], seals: [] },
    fresh: [], log: [],
  };
}
export const inPlay = (s) => s.phase === 'main' || s.phase === 'drought';
/** Where the player is in their turn. */
export const step = (s) => (s.rift ? 'rift' : !s.collected && !(s.delayed && s.phase === 'main') ? 'collection' : s.phase === 'drought' || s.used || s.recalled ? 'learning' : 'casting');
/** Whose tap the table is waiting for. */
export const actor = (s) => (s.peek ? s.peek.p : s.turn);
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
  const most = enchMaxFor(s.players.length, s.rules);
  if (m.t === 'learn') {
    if (!holdsAll(me.hand, m.cards)) return null;
    return { cost: 1, hand: without(me.hand, m.cards), book: [...me.book, makeSpell('s' + n, m.cards, most, m.pick)] };
  }
  if (m.t === 'reshape') {
    const broken = me.book.filter((sp) => m.spells.includes(sp.id));
    let freed = broken.flatMap((sp) => sp.cards);
    let hand = me.hand;
    if (m.swap) { // Magnitude
      if (!holdsSeal(s, m.p, 'magnitude') || !freed.includes(m.swap.give) || !hand.includes(m.swap.take)) return null;
      freed = [...without(freed, [m.swap.give]), m.swap.take];
      hand = [...without(hand, [m.swap.take]), m.swap.give];
    }
    const used = m.groups.flatMap((g) => g.cards);
    if (!broken.length || broken.length !== m.spells.length || used.length !== freed.length || !holdsAll(freed, used)) return null;
    return { cost: broken.length, hand, book: [...me.book.filter((sp) => !broken.includes(sp)), ...m.groups.map((g, i) => makeSpell('s' + n + '-' + i, g.cards, most, g.pick))] };
  }
  const sp = me.book.find((x) => x.id === m.spell);
  if (!sp) return null;
  const swap = (next) => me.book.flatMap((x) => (x === sp ? (next ? [next] : []) : [x]));
  if (m.t === 'empower') {
    if (!holdsAll(me.hand, m.cards)) return null;
    if (m.back && (!holdsSeal(s, m.p, 'note') || !sp.cards.includes(m.back))) return null;
    const stay = m.back ? without(sp.cards, [m.back]) : sp.cards;
    return { cost: 1, hand: [...without(me.hand, m.cards), ...(m.back ? [m.back] : [])], book: swap(makeSpell(sp.id, [...stay, ...m.cards], most, m.pick, asGrown(sp, me.school))) };
  }
  if (m.t === 'unlearn') {
    if (!holdsAll(sp.cards, m.cards)) return null;
    const stay = without(sp.cards, m.cards);
    const all = !readings(stay, sp, most).length; // what would stay is not a spell, so all of it returns
    const back = (all ? sp.cards : m.cards).map(printed); // a transposed card gets its own number back
    return { cost: 1, all, back, hand: [...me.hand, ...back], book: swap(all ? null : makeSpell(sp.id, stay, most, m.pick, sp)) };
  }
  return null;
}
// ── Rituals & Mastery Seals ─────────────────────────────────────────────────────────
const earns = (sp, [kind, size]) => !!sp && sp.kind === kind && sp.cards.length >= size;
const meets = (key, spells, seats) => SEALS[key].needs.every((need, i) => earns(spells[i], need)) && (!SEALS[key].also || SEALS[key].also(spells, seats));
/** Every set of spells in this Spellbook that meets a Ritual, as lists of spell ids. */
export function ritualFits(key, book, seats = 2) {
  const { needs } = SEALS[key];
  const grow = (chosen) => {
    if (chosen.length === needs.length) return meets(key, chosen, seats) ? [chosen.map((sp) => sp.id)] : [];
    const last = chosen.length && needs[chosen.length][0] === needs[chosen.length - 1][0] ? book.indexOf(chosen.at(-1)) : -1; // no set twice
    return book.filter((sp, i) => i > last && !chosen.includes(sp) && earns(sp, needs[chosen.length])).flatMap((sp) => grow([...chosen, sp]));
  };
  return grow([]);
}
/** The Rituals a player could set Seals from now: [{ key, sets }]. */
export const sealChoices = (s, p) => Object.keys(SEALS).filter((key) => s.phase === 'main' || !SEALS[key].outer).map((key) => ({ key, sets: ritualFits(key, s.players[p].book, s.players.length) })).filter((x) => x.sets.length);
export const holdsSeal = (s, p, key) => s.players[p].seals.some((x) => x.key === key);
/** One spell, one Seal. */
export const sealsClash = (list) => { const ids = list.flatMap((x) => x.spells); return new Set(ids).size !== ids.length; };
/** The Seals that still work with this Spellbook. One moves to other spells if those still meet its Ritual. */
function keepSeals(seals, book, seats) {
  const stay = seals.filter((x) => meets(x.key, x.spells.map((id) => book.find((sp) => sp.id === id)), seats));
  for (const x of seals) {
    if (stay.some((y) => y.key === x.key)) continue;
    const spells = ritualFits(x.key, book, seats).find((set) => !sealsClash([...stay, { spells: set }]));
    if (spells) stay.push({ key: x.key, spells });
  }
  return seals.map((x) => stay.find((y) => y.key === x.key)).filter(Boolean);
}
/** Seals this move would stop. */
export function sealsLost(s, m) {
  const { seals } = s.players[m.p];
  const r = seals.length && rebuilt(s, m, 0);
  if (!r) return [];
  const kept = keepSeals(seals, r.book, s.players.length);
  return seals.filter((x) => !kept.some((y) => y.key === x.key)).map((x) => x.key);
}
const noteSeal = (s, p, key, k) => { s.stats.seals.push({ p, key, k, round: s.round, dry: s.phase === 'drought' }); };
function dropSeals(s, p, kept, k) {
  const me = s.players[p];
  const gone = me.seals.filter((x) => !kept.some((y) => y.key === x.key)).map((x) => x.key);
  me.seals = kept;
  gone.forEach((key) => noteSeal(s, p, key, k));
  if (gone.length) s.log.push({ p, k: k === 'drought' ? 'sealsDry' : 'sealsLost', seals: gone });
}
/** At the end of a turn: the Seals this player chose, if their Spellbook meets them. */
function setSeals(s, p, list) {
  const me = s.players[p];
  const can = sealChoices(s, p);
  const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
  const good = (Array.isArray(list) ? list : []).filter((x) => x && Array.isArray(x.spells) && can.some((c) => c.key === x.key && c.sets.some((set) => same(set, x.spells))));
  if (good.length > SEAL_LIMIT || sealsClash(good) || new Set(good.map((x) => x.key)).size !== good.length) return;
  for (const x of me.seals) if (!good.some((y) => y.key === x.key)) noteSeal(s, p, x.key, 'left');
  const added = good.filter((x) => !holdsSeal(s, p, x.key));
  added.forEach((x) => noteSeal(s, p, x.key, 'set'));
  me.seals = good.map((x) => ({ key: x.key, spells: x.spells.slice() }));
  if (added.length) s.log.push({ p, k: 'sealsSet', seals: me.seals.map((x) => x.key) });
}
/** Continuity follows the Collection pick, before anything else. */
export const canContinue = (s, p) => !!s.offer && s.turn === p && s.phase === 'main' && !s.peek && s.players[p].hand.length > 0;
function offerContinuity(s, p) { s.offer = holdsSeal(s, p, 'continuity') && s.phase === 'main' && s.source.length > 0; }

const LEARNING = ['learn', 'empower', 'reshape', 'unlearn'];

/**
 * What the rules would say about this move: a list of { k, ...vars }. Empty means fine.
 * Whether it is possible at all is `apply`'s business.
 */
export function check(s, m) {
  const out = objections(s, m);
  // A Seal can't pay for its own breaking.
  if (inPlay(s) && (m.back || m.swap)) {
    const r = rebuilt(s, m, 0);
    const key = m.back ? 'note' : 'magnitude';
    if (r && !keepSeals(s.players[m.p].seals, r.book, s.players.length).some((x) => x.key === key)) out.push({ k: 'sealBreaks' });
  }
  return out;
}
function objections(s, m) {
  const out = [];
  if (!inPlay(s) || s.peek) return out;
  const me = s.players[m.p];
  if (s.trade && !['discard', 'take', 'breadth', 'cap'].includes(m.t)) out.push({ k: 'tradeOpen', n: s.trade.discard });
  if (s.rift) { if (m.t === 'sever' && s.rift.tithe && !m.tithe) out.push({ k: 'noTithe' }); return out; }
  const collected = { k: s.expansion === 'schism' && !drawsInstead(s) ? 'riftOnly' : 'collected' };
  if (m.t === 'draw' && s.collected) out.push(collected);
  if (m.t === 'take') {
    if (s.trade) { if (s.trade.discard) out.push({ k: 'discardFirst', n: s.trade.discard }); } else if (s.collected) out.push(collected);
  }
  if (m.t === 'breadth' && s.trade?.discard) out.push({ k: 'discardFirst', n: s.trade.discard });
  if (m.t === 'discard' && (!s.trade || m.cards.length > s.trade.discard)) out.push({ k: 'discardExtra' });
  if (m.t === 'cast') {
    const sp = me.book.find((x) => x.id === m.spell);
    if (!sp) return out;
    const fx = castEffect(sp, me.school, { extra: m.extra, rules: s.rules });
    if (!s.collected && !s.delayed) out.push({ k: 'collectFirst' });
    if (s.used || s.recalled) out.push({ k: s.dueled && !s.used ? 'castAfterDuel' : 'castAfterLearning' });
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
    if ([m.spell, ...(m.spells || [])].some((id) => me.book.some((sp) => sp.id === id && sp.sealed))) out.push({ k: 'sealed' });
    if (r.book.some((sp) => !sp.kind && !me.book.some((old) => old.id === sp.id && !old.kind))) out.push({ k: 'notASpell' });
  }
  if (m.t === 'end' && !s.collected) out.push({ k: 'noCollection' });
  if (m.t === 'end' && me.hand.some((id) => id.includes('~'))) out.push({ k: 'shiftUnused' });
  if (m.t === 'rite') out.push(...riteProblems(s, m));
  if (m.t === 'duel') {
    if (!s.collected) out.push({ k: 'collectFirst' });
    if (s.dueled) out.push({ k: 'duelTwice' });
    if (s.used) out.push({ k: 'duelLate' });
    if (s.players[m.target]?.warded) out.push({ k: 'warded' });
    if (!neighbours(s, m.p).includes(m.target)) out.push({ k: 'notBeside' });
  }
  return out;
}

// ── The Last Rites ──────────────────────────────────────────────────────────────────
/** Do these cards pay for this Rite? A wild stands for any one card. */
export function paysFor(rite, cards, hand) {
  const R = RITES[rite];
  if (R.all) return cards.length === hand.length && cards.length >= R.cost;
  if (cards.length !== R.cost) return false;
  const reals = cards.filter((id) => !isWild(id)).map(card);
  return !R.same || new Set(reals.map((c) => (R.same === 'energy' ? c.e : c.v))).size <= 1;
}
/** Why this player can't perform any Rite now: a warning key, or null. */
export function riteBlock(s, p) {
  if (!s.dryTurn || s.turn !== p) return 'riteEarly';
  if (!s.collected) return 'collectFirst';
  if (s.riteDone) return 'riteTurn';
  return s.players[p].rites.length >= RITE_LIMIT ? 'riteLimit' : null;
}
/** Can this spell be the one a Rite asks for? */
export const riteSpell = (rite, sp) => !sp.sealed && !!sp.kind && (!RITES[rite].size || sp.cards.length === RITES[rite].size);
function riteProblems(s, m) {
  const out = [];
  const me = s.players[m.p];
  const R = RITES[m.rite];
  const block = riteBlock(s, m.p);
  if (block) out.push({ k: block });
  if (!paysFor(m.rite, m.cards, me.hand)) out.push({ k: 'riteCost' });
  if (R.needs && !me.book.some((sp) => sp.kind && sp.cards.length >= R.needs)) out.push({ k: 'riteNeeds', n: R.needs });
  const sp = me.book.find((x) => x.id === m.spell);
  if (R.spell && sp && !riteSpell(m.rite, sp)) out.push({ k: 'riteSpell' });
  if (m.rite === 'sundering' && sp) {
    const { loss } = change(me, grants(me.book), grants(me.book.filter((x) => x !== sp)));
    if (loss > me.counters - s.used) out.push({ k: 'riteLoss', loss, free: Math.max(0, me.counters - s.used) });
  }
  if (m.rite === 'dusk' && s.lastTurn) out.push({ k: 'duskLast' });
  return out;
}
export const canShift = (id, by) => !isWild(id) && !id.includes('~') && card(id).v + by >= LOWEST && card(id).v + by <= HIGHEST;
const shifted = (id, by) => { const c = card(id); return c.e + '-' + String(c.v + by).padStart(2, '0') + '~' + id.split('-')[1]; };

function perform(s, m, n) {
  const me = s.players[m.p];
  const R = Object.hasOwn(RITES, m.rite) ? RITES[m.rite] : null;
  if (!R || !s.rites || s.phase !== 'drought' || s.rites[m.rite] || !Array.isArray(m.cards)) return false;
  if (m.cards.length && !holdsAll(me.hand, m.cards)) return false;
  const sp = me.book.find((x) => x.id === m.spell);
  if (R.spell && !sp) return false;
  if (m.rite === 'silence' && (!Object.hasOwn(RITES, m.target) || m.target === 'silence' || s.rites[m.target])) return false;
  if (m.rite === 'transposition' && (!me.hand.includes(m.card) || m.cards.includes(m.card) || Math.abs(m.by) !== 1 || !canShift(m.card, m.by))) return false;
  me.hand = without(me.hand, m.cards);
  s.banished.push(...m.cards.map(printed));
  let pts = R.pts || 0;
  if (m.rite === 'ash') pts = Math.min(R.max, Math.floor(m.cards.length / 2));
  if (m.rite === 'binding') sp.sealed = true;
  if (m.rite === 'grave') me.song = 'soon';
  if (m.rite === 'transposition') me.hand = me.hand.map((id) => (id === m.card ? shifted(id, m.by) : id));
  if (m.rite === 'silence') s.rites[m.target] = { p: m.p, silenced: true };
  if (m.rite === 'sundering') {
    pts += spellPoints(sp);
    const book = me.book.filter((x) => x !== sp);
    const c = change(me, grants(me.book), grants(book));
    me.book = book; me.counters = Math.max(0, me.counters - c.loss); me.soon += c.soon;
    s.banished.push(...sp.cards.map(printed));
  }
  s.rites[m.rite] = { p: m.p };
  s.riteDone = true; me.ritePts += pts; me.rites.push({ rite: m.rite, pts });
  s.log.push({ p: m.p, k: pts ? 'ritePts' : 'rite', rite: m.rite, target: m.target, pts });
  if (m.rite === 'dusk') {
    const order = s.players.map((_, i) => (m.p + i) % s.players.length);
    s.peek = { kind: 'dusk', p: order[0], left: order, cards: [], held: [] };
  }
  return true;
}

// ── Spell Duels ─────────────────────────────────────────────────────────────────────
/** A spell an Imprint can go on: one that gets cast. */
export const canImprint = (sp) => !!sp.kind && sp.kind !== 'enchantment';
/** What a card is worth in a duel. A wild is one below the highest card. */
export const duelValue = (id) => (isWild(id) ? HIGHEST - 1 : card(id).v);
/** Echo has no form of its own, so it can take any (the draft's rule for five and six players). */
export const fitsForm = (id, form) => isWild(id) || card(id).e === 'echo' || card(id).e === FORMS[form];
/** The players sitting on either side: with two or three, that's everyone. */
export const neighbours = (s, p) => { const n = s.players.length; return [...new Set([(p + 1) % n, (p + n - 1) % n])]; };
/** Could this player start a duel now, within the rules? */
export const canDuel = (s, p) => s.expansion === 'duels' && s.phase === 'main' && s.turn === p && !s.peek && !s.trade && s.players[p].hand.length > 0
  && s.players.some((q, i) => i !== p && !check(s, { t: 'duel', p, target: i }).length);

function startDuel(s, m) {
  const me = s.players[m.p];
  const them = s.players[m.target];
  if (s.expansion !== 'duels' || s.phase !== 'main' || !them || m.target === m.p || !Object.hasOwn(FORMS, m.form) || !me.hand.includes(m.card)) return false;
  if (m.form === 'imprint' && !them.book.some((sp) => sp.id === m.spell && canImprint(sp))) return false;
  me.hand = without(me.hand, [m.card]);
  s.trade = null; s.dueled = true; s.recalled = true; // Casting is over
  s.duel = { a: m.p, d: m.target, form: m.form, spell: m.form === 'imprint' ? m.spell : null, strike: m.card, guard: null, result: null, done: false };
  s.peek = { kind: 'guard', p: m.target, cards: [], held: [m.card] };
  s.log.push({ p: m.p, k: 'duel', q: m.target, form: m.form });
  return true;
}
const duelWinner = (D) => (D.result === 'parry' ? D.d : D.a);
/** Both cards are on the table: who won? 'fizzle' is an unanswered card that didn't match its form. */
function reveal(s, guard) {
  const D = s.duel;
  D.guard = guard;
  const fits = fitsForm(D.strike, D.form);
  if (guard) D.result = fits && duelValue(D.strike) > duelValue(guard) ? 'strike' : 'parry';
  else D.result = fits ? 'yield' : 'fizzle';
  s.stats.duels.push({ a: D.a, d: D.d, form: D.form, result: D.result });
  const w = duelWinner(D);
  s.log.push(guard ? { p: w, k: fits ? 'duelWon' : 'duelBluff', card: w === D.a ? D.strike : guard, give: w === D.a ? guard : D.strike } : { p: D.d, k: fits ? 'duelYield' : 'duelFizzle', card: D.strike });
  // With two players nobody takes the other's card.
  if (guard && s.players.length > 2) { s.peek = { kind: 'spoils', p: w, cards: [D.strike, guard], held: [D.strike, guard] }; return; }
  s.reserve.unshift(...[D.strike, guard].filter(Boolean));
  duelEffect(s);
}
/** What the form does. It may leave someone a choice; if not, the duel is over. */
function duelEffect(s) {
  const D = s.duel;
  const w = duelWinner(D);
  const loser = w === D.a ? D.d : D.a;
  const ask = (kind, p, more = {}) => { s.peek = { kind, p, cards: [], held: [], ...more }; };
  if (D.result === 'fizzle') { /* nothing happens */ } else if (D.form === 'flare') {
    if (toHand(s, w, s.source, 1)) { D.drew = w; s.log.push({ p: w, k: 'drew', n: 1 }); }
    if (D.result === 'yield') ask('toss', w);
  } else if (D.form === 'dampen') { if (s.players[loser].hand.length) ask('toss', loser); } else if (D.form === 'displace') {
    if (s.players[w].hand.length) ask('displace', w, { left: D.result === 'yield' ? 1 : 2 });
  } else if (D.result === 'parry') { if (s.players[w].book.some(canImprint)) ask('mark', w); } else imprint(s, w, D.d, D.spell);
  if (!s.peek) endDuel(s);
}
function endDuel(s) { s.duel.done = true; s.players[s.duel.d].warded = true; }
/** Each player has one Imprint at most, so a new one replaces the old. */
function imprint(s, p, q, spell) {
  s.imprints = [...s.imprints.filter((x) => x.p !== p), { p, q, spell }];
  s.log.push({ p, k: 'imprinted', q });
}
/** The marked spell has finished: its Imprint's owner draws 1, then discards 1. */
function payImprints(s) {
  while (s.due.length && !s.peek && !s.trade) {
    const p = s.due.shift();
    if (s.phase !== 'main' || !toHand(s, p, s.source, 1)) continue;
    s.log.push({ p, k: 'imprintPaid' });
    s.peek = { kind: 'toss', p, by: p, cards: [], held: [], imprint: true };
  }
}
/** Imprints go when their spell does, and all of them when the Drought begins. */
function dropImprints(s) {
  if (s.imprints.length) s.imprints = s.phase === 'main' ? s.imprints.filter((x) => s.players[x.q].book.some((sp) => sp.id === x.spell)) : [];
}
const DUEL_ASKS = ['guard', 'spoils', 'toss', 'displace', 'mark'];
function answerDuel(s, m, n) {
  const k = s.peek;
  const D = s.duel;
  const me = s.players[m.p];
  const has = m.card && me.hand.includes(m.card);
  if (k.kind === 'guard') {
    if (m.card && !has) return false;
    s.peek = null;
    if (m.card) me.hand = without(me.hand, [m.card]);
    reveal(s, m.card || null);
  } else if (k.kind === 'spoils') {
    if (!k.cards.includes(m.card)) return false;
    s.peek = null;
    me.hand.push(m.card); s.fresh.push(m.card);
    s.reserve.unshift(...without(k.cards, [m.card]));
    s.log.push({ p: m.p, k: 'spoils', card: m.card });
    duelEffect(s);
  } else if (k.kind === 'toss') {
    if (!has) return false;
    s.peek = null;
    me.hand = without(me.hand, [m.card]); s.reserve.unshift(m.card);
    s.log.push({ p: m.p, k: 'discarded', cards: [m.card] });
    if (!k.imprint) endDuel(s);
  } else if (k.kind === 'displace') {
    if (m.give) {
      const i = s.array.indexOf(m.take);
      if (!me.hand.includes(m.give) || !m.take || i < 0) return false;
      me.hand = [...without(me.hand, [m.give]), m.take]; s.fresh.push(m.take); s.array[i] = m.give;
      s.log.push({ p: m.p, k: 'swapped', give: m.give, card: m.take });
      k.left -= 1;
    } else k.left = 0;
    if (!k.left) { s.peek = null; endDuel(s); }
  } else {
    if (m.spell && !me.book.some((sp) => sp.id === m.spell && canImprint(sp))) return false;
    s.peek = null;
    if (m.spell) imprint(s, m.p, m.p, m.spell);
    endDuel(s);
  }
  payImprints(s);
  settle(s, k.by ?? D?.drew ?? s.turn, n);
  dropImprints(s);
  return true;
}

/** Someone was shown cards, or asked for one. This is their answer. */
function choose(s, m, n) {
  const k = s.peek;
  if (m.t !== 'choose' || m.p !== k.p) return false;
  if (DUEL_ASKS.includes(k.kind)) return answerDuel(s, m, n);
  const me = s.players[m.p];
  const log = (key, vars) => s.log.push({ p: m.p, k: key, ...vars });
  if (k.kind === 'dusk') {
    if (m.card) {
      if (!me.hand.includes(m.card)) return false;
      me.hand = without(me.hand, [m.card]); k.held.push(printed(m.card));
    }
    log(m.card ? 'duskAdded' : 'duskPassed');
    k.left.shift();
    if (k.left.length) { k.p = k.left[0]; return true; }
    s.released = shuffle([...s.released, ...k.held], s.seed + n * 7919);
    s.peek = null;
    return true;
  }
  if (!k.cards.includes(m.card)) return false;
  let rest = without(k.cards, [m.card]);
  s.peek = null;
  if (k.kind === 'flame') {
    const from = s.released || s.source;
    if (m.bottom) { from.push(m.card); log('flameUnder'); } else from.unshift(m.card);
    toHand(s, m.p, from, 1);
    noteSeal(s, m.p, 'flame', m.bottom ? 'used' : 'looked');
    log(s.released ? 'drewReleased' : 'drew', { n: 1 });
    offerContinuity(s, m.p);
  }
  if (k.kind === 'refill') { s.array[k.slot] = m.card; s.source.unshift(...rest); log('refilled', { card: m.card }); }
  if (k.kind === 'archive' || k.kind === 'song') { me.hand.push(m.card); s.fresh.push(m.card); }
  if (k.kind === 'archive') { if (m.bottom) s.source.push(...rest); else s.source.unshift(...rest); log(m.bottom ? 'keptBottom' : 'keptTop'); }
  if (k.kind === 'song') {
    if (Array.isArray(m.rest) && m.rest.length === rest.length && (!rest.length || holdsAll(rest, m.rest))) rest = m.rest;
    s.released.unshift(...rest); log('songTook');
  }
  if (k.kind === 'aside') {
    me.aside = m.card; s.reserve = without(s.reserve, [m.card]); log('setAside');
    beginDrought(s, k.by, n);
  }
  settle(s, k.by ?? m.p, n);
  if (k.end) endTurn(s, k.by, k.end);
  return true;
}

function toHand(s, p, pile, n) {
  const got = pile.splice(0, n);
  s.players[p].hand.push(...got);
  s.fresh.push(...got);
  return got.length;
}
function settle(s, p, n) {
  if (s.phase === 'main' && !s.source.length && !s.trade && !s.rift && !s.peek) {
    // The Gravewrights take a card out of the Arcane Reserve before it is shuffled.
    const digger = s.players.findIndex((x) => x.school === 'gravewrights');
    if (digger >= 0 && s.reserve.length) { s.peek = { kind: 'aside', p: digger, by: p, cards: s.reserve.slice(), held: [] }; return; }
    beginDrought(s, p, n);
  }
  if (s.phase === 'drought' && !s.released.length && !s.peek) s.lastTurn = true;
}
function beginDrought(s, p, n) {
  s.released = shuffle([...s.array.filter(Boolean), ...s.reserve], s.seed + n * 7919);
  s.array = []; s.reserve = []; s.casts = []; s.phase = 'drought'; s.offer = false;
  s.collected = s.collected || !s.delayed; // a delayed Collection is now taken from the Released Reserve
  s.stats.droughtRound = s.round; s.stats.emptiedBy = p; // a seat, or 'rift'
  s.log.push({ p: s.turn, k: 'drought', n: s.released.length });
  s.players.forEach((q, i) => dropSeals(s, i, q.seals.filter((x) => !SEALS[x.key].outer), 'drought'));
}
function endTurn(s, p, at) {
  const schism = s.expansion === 'schism';
  // An Imprint on your own spell lasts until the end of your next turn.
  s.imprints = s.imprints.filter((x) => x.p !== p || x.q !== p);
  const roundOver = schism ? s.turn !== s.lead : (s.turn + 1) % s.players.length === s.first;
  // A Rift hands both players the last cards, so both get their Learning phase.
  if (s.lastTurn && (roundOver || !schism || s.ending === 'draw')) { s.phase = 'over'; s.endedAt = at; s.log.push({ p, k: 'ended' }); return; }
  if (hasRule(s, 'endcheck') && roundOver && s.phase === 'drought' && s.released.length < s.players.length) { s.phase = 'over'; s.endedAt = at; s.log.push({ p, k: 'ended', left: s.released.length }); return; }
  if (roundOver) s.round += 1;
  if (schism && roundOver) openRound(s); else startTurn(s, (s.turn + 1) % s.players.length);
}

/** The Schism, in the Drought, when this game draws cards there instead of opening Rifts. */
export const drawsInstead = (s) => s.expansion === 'schism' && s.phase === 'drought' && s.ending === 'draw';
/** How many cards one Collection draws. */
export const drawSize = (s) => (s.released && s.players[s.turn].aside) ? 1 : Math.min(drawsInstead(s) ? SCHISM.droughtDraw : 1, (s.released || s.source).length);

/** With the end check: will the game end after this round, because the next one would be a card short for someone? */
export function finalRound(s) {
  if (!hasRule(s, 'endcheck') || s.phase !== 'drought') return false;
  const n = s.players.length;
  const toDraw = n - 1 - ((s.turn - s.first + n) % n) + (s.collected ? 0 : 1);
  return s.released.length - toDraw < n;
}

/**
 * The seats still to play in the Drought, this turn first: [2, 0, 1] is three more turns. It counts on everyone
 * collecting, as they must. Empty outside the Drought, and in The Schism, which plays the Drought in its own way.
 */
export function turnsLeft(s) {
  if (s.phase !== 'drought' || s.expansion === 'schism') return [];
  const n = s.players.length;
  const aside = s.players.map((x) => !!x.aside); // collected instead of a card from the pile
  let left = s.released.length;
  const turns = [];
  for (let p = s.turn; ; p = (p + 1) % n) {
    if (turns.length || !s.collected) { if (aside[p]) aside[p] = false; else left -= 1; }
    turns.push(p);
    if (left <= 0 || (hasRule(s, 'endcheck') && (p + 1) % n === s.first && left < n)) return turns;
  }
}
/**
 * How near the Drought is for player `p`: 'now' (collecting this turn starts it), 'sure' (it starts before their next
 * turn even if nobody casts), 'maybe' (it does if the spells on the table are cast), or null.
 */
export function droughtNear(s, p) {
  if (s.phase !== 'main' || s.expansion === 'schism' || s.rift || s.peek) return null;
  const n = s.players.length;
  const now = s.turn === p;
  const cards = s.source.length;
  if (now && !s.collected && !s.delayed && cards <= 1) return 'now';
  const seats = Array.from({ length: now ? n : (p - s.turn + n) % n }, (_, i) => (s.turn + i) % n);
  const collect = seats.filter((q) => q !== s.turn || !s.collected).length;
  if (cards <= collect) return 'sure';
  const casts = seats.reduce((sum, q) => {
    const x = s.players[q];
    const mine = q === s.turn;
    if (mine && step(s) === 'learning') return sum;
    const uses = x.book.filter((sp) => sp.kind && sp.kind !== 'enchantment' && !(mine && s.casts.includes(sp.id)))
      .map((sp) => { const fx = castEffect(sp, x.school, { rules: s.rules }); return (fx.draw || 0) + (fx.take || 0); }).sort((a, b) => b - a);
    return sum + uses.slice(0, mine ? countersLeft(s, q) : x.counters + x.soon).reduce((a, b) => a + b, 0);
  }, 0);
  return cards <= collect + casts ? 'maybe' : null;
}
/**
 * What happened since player `p`'s last turn ended, read from replay().steps: the other turns in order, which spells
 * are new or changed, and whether the Drought is news. It stays the same through the whole of `p`'s own turn.
 */
export function sinceTurn(steps, p) {
  const s = steps.at(-1).s;
  const { log } = s;
  const opens = (e) => e.k === 'turn' || e.k === 'rift';
  const mine = log.flatMap((e, i) => (e.k === 'turn' && e.p === p ? [i] : []));
  const now = mine.length > 0 && !log.slice(mine.at(-1) + 1).some(opens);
  const last = now ? mine.at(-2) : mine.at(-1);
  let from = log.findIndex((e, i) => (last == null ? ['begins', 'severance'].includes(e.k) : i > last && opens(e)));
  if (from < 0) from = log.length;
  const turns = [];
  for (const e of log.slice(from, now ? mine.at(-1) : log.length)) {
    if (opens(e)) turns.push({ p: e.p, moves: [] });
    else if (turns.length) turns.at(-1).moves.push(e);
  }
  const base = steps.find((x) => x.s.log.length > from)?.s || s;
  const spells = {};
  s.players.forEach((x, q) => {
    if (q === p) return;
    for (const sp of x.book) {
      const old = base.players[q].book.find((y) => y.id === sp.id);
      if (!old) spells[sp.id] = 'new';
      else if (old.cards.length !== sp.cards.length || !old.cards.every((c) => sp.cards.includes(c))) spells[sp.id] = 'changed';
    }
  });
  const dry = log.findIndex((e) => e.k === 'drought');
  return { at: now ? mine.at(-1) : -1, now, turns, spells, drought: dry >= 0 && dry > (now ? from : last ?? -1) };
}

function startTurn(s, p) {
  s.turn = p; s.casts = []; s.used = 0;
  s.delayed = false; s.recalled = false; s.riteDone = false; s.dryTurn = s.phase === 'drought';
  if (s.dryTurn) s.stats.dryTurns[p] += 1;
  // The Rift stands in for Collection. Drawing in the Drought starts the round after it begins,
  // because both players already had a share in the round that emptied the Source.
  s.collected = s.expansion === 'schism' && !(drawsInstead(s) && s.round > s.stats.droughtRound);
  const me = s.players[p];
  me.counters += me.soon; me.soon = 0;
  me.warded = false; s.duel = null; s.dueled = false; s.due = []; s.offer = false;
  s.imprints = s.imprints.filter((x) => x.p !== p || x.q === p);
  if (me.song) me.song = 'now';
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
  if (m.t === 'school') {
    if (s.phase !== 'schools' || s.turn !== m.p || me.school || !s.market.includes(m.school)) return before;
    me.school = m.school; s.market = without(s.market, [m.school]); log('school', { school: m.school });
    s.turn = (s.turn + s.players.length - 1) % s.players.length; // reverse turn order
    if (s.players.every((p) => p.school)) { s.phase = 'binding'; s.turn = s.first; }
    return s;
  }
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
  if (!inPlay(s)) return before;
  if (m.t === 'assist') {
    const from = s.log.findLastIndex((e) => e.k === 'turn' || e.k === 'begins');
    const already = s.log.slice(from + 1).some((e) => e.k === 'assist' && e.p === m.p);
    if (s.expansion || s.phase !== 'main' || s.turn !== m.p || step(s) !== 'collection' || s.peek || s.rift || s.trade || already) return before;
    if (m.card != null && !s.array.includes(m.card)) return before;
    log('assist', { card: m.card || null });
    return s;
  }
  if (s.peek) return choose(s, m, n) ? s : before;
  if (s.turn !== m.p) return before;
  if (s.rift) return riftMove(s, m, n) ? s : before;
  s.fresh = without(s.fresh, me.hand); // the other player's new cards stay marked until they move
  const pile = s.phase === 'drought' ? s.released : s.source;
  const offer = s.swap;
  const mayContinue = s.offer;
  s.swap = null; s.offer = false;

  if (m.t === 'draw') {
    if (s.released && me.aside) {
      me.hand.push(me.aside); s.fresh.push(me.aside); me.aside = null; s.collected = true;
      log('tookAside');
      settle(s, m.p, n);
      return s;
    }
    if (!pile.length) return before;
    const filter = !s.released && me.school === 'archivists' && !s.collected ? 2 : s.released && me.song === 'now' ? 3 : 0;
    if (filter && pile.length > 1) {
      const cards = pile.splice(0, filter);
      s.peek = { kind: s.released ? 'song' : 'archive', p: m.p, cards, held: cards };
      s.collected = true; s.recalled = s.delayed;
      return s;
    }
    s.recalled = s.delayed;
    if (!s.collected && pile.length > 1 && holdsSeal(s, m.p, 'flame')) {
      const cards = pile.splice(0, 1);
      s.peek = { kind: 'flame', p: m.p, cards, held: cards }; s.collected = true;
      return s;
    }
    const first = !s.collected;
    const got = toHand(s, m.p, pile, drawSize(s)); s.collected = true;
    log(s.phase === 'drought' ? 'drewReleased' : 'drew', { n: got });
    if (first) offerContinuity(s, m.p);
  } else if (m.t === 'take') {
    const i = s.array.indexOf(m.card);
    if (i < 0) return before;
    me.hand.push(m.card); s.fresh.push(m.card);
    if (me.school === 'harmonists' && s.source.length > 1) {
      const cards = s.source.splice(0, 2);
      s.array[i] = null; s.peek = { kind: 'refill', slot: i, p: m.p, cards, held: cards };
    } else s.array[i] = s.source.shift() || null;
    if (!s.trade) s.recalled = s.delayed;
    if (!s.trade && !s.collected) offerContinuity(s, m.p);
    if (s.trade) { s.trade.take -= 1; if (s.trade.take <= 0 && s.trade.discard <= 0) s.trade = null; } else s.collected = true;
    log('took', { card: m.card });
  } else if (m.t === 'discard') {
    if (!holdsAll(me.hand, m.cards)) return before;
    me.hand = without(me.hand, m.cards);
    if (s.phase === 'drought') s.released.push(...m.cards.map(printed)); else s.reserve.unshift(...m.cards.map(printed));
    if (s.trade) {
      s.stats.spellDiscards[m.p] += Math.min(m.cards.length, s.trade.discard);
      s.trade.discard = Math.max(0, s.trade.discard - m.cards.length);
      if (s.trade.take <= 0 && s.trade.discard <= 0) s.trade = null;
    }
    log('discarded', { cards: m.cards });
  } else if (m.t === 'cast') {
    const sp = me.book.find((x) => x.id === m.spell);
    if (!sp || s.phase !== 'main' || !sp.kind || sp.kind === 'enchantment') return before;
    const fx = castEffect(sp, me.school, { extra: m.extra, rules: s.rules });
    const slot = m.from ? s.array.indexOf(m.from) : -1; // Symmetry
    if (m.from && (slot < 0 || sp.kind !== 'conjuration' || !holdsSeal(s, m.p, 'symmetry'))) return before;
    s.casts.push(sp.id); s.stats.spellsCast[m.p] += 1;
    log('cast', { kind: sp.kind, size: sp.cards.length, drew: Math.min(fx.draw, s.source.length) });
    if (m.from) {
      me.hand.push(m.from); s.fresh.push(m.from); s.array[slot] = s.source.shift() || null;
      noteSeal(s, m.p, 'symmetry', 'used'); log('took', { card: m.from });
    }
    toHand(s, m.p, s.source, fx.draw - (m.from ? 1 : 0));
    if (fx.take && s.array.some(Boolean)) s.trade = { discard: fx.discard, take: fx.take, ...(sp.kind === 'transfiguration' && s.reserve.length && holdsSeal(s, m.p, 'breadth') ? { look: s.reserve.slice(0, 3) } : {}) };
    s.due.push(...s.imprints.filter((x) => x.spell === sp.id && x.q === m.p).map((x) => x.p));
    s.imprints = s.imprints.filter((x) => x.spell !== sp.id || x.q !== m.p);
  } else if (LEARNING.includes(m.t)) {
    const r = rebuilt(s, m, n);
    if (!r) return before;
    const made = r.book.filter((sp) => !me.book.some((old) => old.id === sp.id && old.cards.length === sp.cards.length));
    const c = change(me, grants(me.book), grants(r.book));
    const was = (me.book.find((x) => x.id === m.spell) || {}).kind;
    me.book = r.book; me.hand = r.hand;
    if (r.back) s.fresh = r.back.slice();
    if (m.back) noteSeal(s, m.p, 'note', 'used');
    if (m.swap) noteSeal(s, m.p, 'magnitude', 'used');
    s.used += r.cost; me.counters = Math.max(0, me.counters - c.loss); me.soon += c.soon;
    s.trade = null;
    if (r.back && me.school === 'menders' && s.phase === 'main') s.swap = r.back.slice();
    log(m.t, { made: made.map((sp) => ({ kind: sp.kind, size: sp.cards.length })), was, back: r.back && r.back.length, broke: m.spells && m.spells.length, soon: c.soon, loss: c.loss });
    if (me.seals.length) dropSeals(s, m.p, keepSeals(me.seals, me.book, s.players.length), 'lost');
  } else if (m.t === 'continuity') {
    if (!mayContinue || !me.hand.includes(m.card) || s.phase !== 'main') return before;
    me.hand = without(me.hand, [m.card]); s.source.push(m.card);
    toHand(s, m.p, s.source, 1);
    noteSeal(s, m.p, 'continuity', 'used'); log('continued');
  } else if (m.t === 'breadth') {
    const i = s.array.indexOf(m.out);
    if (!s.trade?.look?.includes(m.card) || !m.out || i < 0) return before;
    me.hand.push(m.card); s.fresh.push(m.card);
    s.reserve = [m.out, ...without(s.reserve, [m.card])];
    s.array[i] = s.source.shift() || null;
    s.trade.take -= 1; if (s.trade.take <= 0 && s.trade.discard <= 0) s.trade = null;
    noteSeal(s, m.p, 'breadth', 'used'); log('breadth', { card: m.card, give: m.out });
  } else if (m.t === 'swap') {
    const i = s.array.indexOf(m.take);
    if (!offer || !offer.includes(m.give) || !me.hand.includes(m.give) || i < 0) return before;
    me.hand = [...without(me.hand, [m.give]), m.take]; s.fresh = [m.take]; s.array[i] = m.give;
    log('swapped', { give: m.give, card: m.take });
  } else if (m.t === 'delay') {
    if (me.school !== 'chronomancers' || s.collected || s.delayed || s.phase !== 'main') return before;
    s.delayed = true; log('delayed');
  } else if (m.t === 'rite') {
    if (!perform(s, m, n)) return before;
  } else if (m.t === 'duel') {
    if (!startDuel(s, m)) return before;
  } else if (m.t === 'end') {
    s.trade = null; me.hand = me.hand.map(printed);
    if (s.expansion === 'seals') setSeals(s, m.p, m.seals);
    settle(s, m.p, n);
    if (s.peek) s.peek.end = m.at || 1; else endTurn(s, m.p, m.at);
    return s;
  } else return before;
  payImprints(s);
  settle(s, m.p, n);
  dropImprints(s);
  return s;
}

/** Who the next deal is for. A computer player sent away keeps its place in the list until then, for the scores of the last game. */
export const staying = (seats) => seats.filter((x) => !x.gone);
/** Someone new can sit down between games, while there's a free seat. */
export const canSit = (seats, table) => staying(seats).length < MAX_SEATS && (!table || table.phase === 'over');
export const NOTE_MAX = 500;
/** The questions after a game: the answers to tap, or null for a line of text. */
export const QUESTIONS = { fun: ['1', '2', '3', '4', '5'], choices: ['1', '2', '3', '4', '5'], length: ['short', 'right', 'long'], expansion: ['better', 'same', 'worse'], best: null, confusing: null };
/** Keep only answers to questions we ask. */
function cleanAnswers(given) {
  const a = given && typeof given === 'object' ? given : {};
  return Object.fromEntries(Object.entries(QUESTIONS).flatMap(([q, options]) => {
    const v = typeof a[q] === 'string' ? a[q].trim().slice(0, NOTE_MAX) : '';
    return v && (!options || options.includes(v)) ? [[q, v]] : [];
  }));
}
/** The answers to "Did the result feel fair?" after the Trials. */
export const FAIR = ['yes', 'partly', 'no'];
/**
 * What the Trials companion sent back about one play of the Trials: the result, and this seat's
 * guess and opinion. Every device may send the result; it is the same one, so the last stands.
 */
function withTrials(list, m, seats) {
  const seat = (p) => Number.isInteger(p) && p >= 0 && p < seats;
  const text = (x) => (typeof x === 'string' ? x.slice(0, 120) : '');
  if (!text(m.id)) return list;
  const old = list.find((x) => x.id === m.id) || { id: m.id, run: null, guess: {}, fair: {} };
  const r = m.run;
  const run = r && text(r.pack) && Array.isArray(r.pts) && r.pts.length === seats && r.pts.every(Number.isFinite) && Array.isArray(r.win) && r.win.length && r.win.every(seat) && Array.isArray(r.trials)
    ? {
      pack: text(r.pack), pts: r.pts, win: r.win,
      ...(Array.isArray(r.left) && r.left.length === seats ? { left: r.left.map(text) } : {}),
      trials: r.trials.slice(0, 12).map((x) => ({
        name: text(x?.name), win: Array.isArray(x?.win) ? x.win.filter(seat) : [],
        ...(Array.isArray(x?.put) ? { put: x.put.filter((e) => seat(e?.p)).slice(0, seats).map((e) => ({ p: e.p, n: Number.isFinite(e.n) ? e.n : null, of: text(e.of) })) } : {}), // results sent before 27 December's update have none
      })),
    } : old.run;
  const next = { id: old.id, run, guess: seat(m.guess) ? { ...old.guess, [m.p]: m.guess } : old.guess, fair: FAIR.includes(m.fair) ? { ...old.fair, [m.p]: m.fair } : old.fair };
  return list.includes(old) ? list.map((x) => (x === old ? next : x)) : [...list, next];
}
/** Moves that say something about a game and can arrive after the next deal. */
const AFTER = ['note', 'unnote', 'answer', 'trials'];
/** Replay a room's moves: seats (who sits where), the current table, every step on the way to it, and what Undo would undo. */
export function replay(moves) {
  const seats = [];
  let trials = []; // Ascension Trials played with this game's Spellbooks: [{ id, run, guess, fair }]
  let answers = {}; // the questions after the game: { seat: { question: answer } }
  let notes = []; // thoughts typed during this game; Undo leaves them alone
  let stack = [];
  let version = TABLE_VERSION;
  let level = null; // how well this game's computer players play
  let fixed = null; // the rules chosen for every deal at this table (a list, perhaps empty), or null if whoever deals chooses
  const deals = [];
  let reseated = false; // a computer player has left: see versionFor
  moves.forEach((m, n) => {
    if (m.t === 'sit') { const seat = seats.findIndex((x) => x.id === m.id); if (seat >= 0) seats[seat].name = m.name; else if (canSit(seats, stack.at(-1)?.s)) seats.push({ id: m.id, name: m.name, ...(m.bot ? { bot: true } : {}) }); return; }
    if (m.t === 'leave') { // only a seat the computer plays can be given up, and only between games
      const seat = seats.find((x) => x.id === m.id && x.bot && !x.gone);
      if (!seat || (stack.length && stack.at(-1).s.phase !== 'over')) return;
      reseated = true;
      if (stack.length) seat.gone = true; else seats.splice(seats.indexOf(seat), 1);
      return;
    }
    if (m.t === 'rules') { fixed = Array.isArray(m.rules) ? Object.keys(SWITCHES).filter((k) => m.rules.includes(k)) : null; return; }
    if (m.t === 'start') {
      const next = staying(seats);
      const players = m.v === VERSIONS[2] ? 2 : Math.min(next.length, MANY.includes(m.v) ? MAX_SEATS : 3);
      if (next.length < 2 || (m.echo && players !== SWITCHES.echo4.from) || (m.game && rulesIn(m, players).length) || (m.game === 'schism' && players !== 2)) return;
      seats.splice(0, seats.length, ...next);
      version = m.v; level = m.level || null; notes = []; answers = {}; trials = []; stack = [{ n, s: deal(m, players) }]; deals.push({ n, v: m.v });
      return;
    }
    if (!stack.length) return;
    const top = stack.at(-1);
    if (AFTER.includes(m.t) && m.g != null && m.g !== top.s.startedAt) return; // about an earlier game: see pastGames
    if (m.t === 'note') { if (seats[m.p] && typeof m.text === 'string' && m.text.trim()) notes.push({ n, p: m.p, text: m.text.trim().slice(0, NOTE_MAX), round: top.s.round, phase: top.s.phase }); return; }
    if (m.t === 'unnote') { notes = notes.filter((x) => x.n !== m.n || x.p !== m.p); return; }
    if (m.t === 'answer') { if (seats[m.p] && top.s.phase === 'over') { const { [m.p]: old, ...rest } = answers; const a = cleanAnswers(m.a); answers = Object.keys(a).length ? { ...rest, [m.p]: a } : rest; } return; }
    if (m.t === 'trials') { if (top.s.phase === 'over' && m.g === top.s.startedAt && m.p in top.s.players) trials = withTrials(trials, m, top.s.players.length); return; }
    if (m.t === 'undo') {
      if (stack.length < 2 || top.n !== m.n) return;
      const back = Number.isInteger(m.to) && m.to > stack[0].n && m.to < m.n ? m.to : m.n; // with the computer playing, back to a person's move in one go
      while (stack.length > 1 && stack.at(-1).n >= back) stack.pop();
      trials = []; // other Spellbooks from here on
      return;
    }
    const s = apply(top.s, m, n);
    if (s !== top.s) stack.push({ n, s, p: m.p, t: m.t, at: m.at });
  });
  const top = stack.at(-1) || null;
  return { seats, notes, answers, trials, steps: stack, table: top && top.s, undo: stack.length > 1 ? { n: top.n, p: top.p } : null, version, level, deals, reseated, fixed };
}
/**
 * The finished games before the one on the table, oldest first, each as replay() gives it. What was
 * said about one after the next deal (a note, an answer, a Trials result) still counts: it names its game.
 */
export function pastGames(moves) {
  const { deals } = replay(moves);
  return deals.slice(0, -1).filter((d) => canReplay(d.v)).flatMap((d) => {
    const end = deals[deals.indexOf(d) + 1].n;
    const game = replay(moves.slice(0, end));
    if (game.table.phase !== 'over') return [];
    const later = moves.slice(end).filter((m) => AFTER.includes(m.t) && m.g === game.table.startedAt);
    return [later.length ? replay([...moves.slice(0, end), ...later]) : game];
  });
}

/** The numbers worth keeping after a game. */
export function summary(s) {
  const drought = s.stats.droughtRound;
  return {
    minutes: s.endedAt ? Math.max(1, Math.round((s.endedAt - s.startedAt) / 60000)) : null,
    first: s.first, rounds: drought || s.round, droughtRounds: drought ? s.round - drought : 0, emptiedBy: s.stats.emptiedBy, duels: s.stats.duels, seals: s.stats.seals,
    players: s.players.map((p, i) => ({
      seat: i, total: score(s, i), school: p.school, lean: lean(s, i), ritePts: p.ritePts, rites: p.rites, dryTurns: s.stats.dryTurns[i], cards: p.book.reduce((n, sp) => n + sp.cards.length, 0),
      spells: p.book.map((sp) => ({ kind: sp.kind, size: sp.cards.length, pts: spellPoints(sp), cards: sp.cards })).sort((a, b) => b.pts - a.pts),
      cast: s.stats.spellsCast[i], discards: s.stats.spellDiscards[i],
      duelsStarted: s.stats.duels.filter((x) => x.a === i).length, duelsWon: s.stats.duels.filter((x) => (x.result === 'strike' ? x.a : x.result === 'parry' ? x.d : -1) === i).length,
      chose: s.stats.chose[i], tookMore: s.stats.tookMore[i],
    })),
  };
}
/** Did this step use the player's School power? */
function usedSchool(before, { s, p, t }, fresh) {
  const { school, book } = before.players[p];
  const cast = t === 'cast' && fresh.find((e) => e.k === 'cast');
  switch (school) {
    case 'ashbinders': return !!cast && cast.kind === 'transfiguration' && castEffect({ kind: cast.kind, cards: Array(cast.size) }).discard > 1;
    case 'depthseekers': return !!cast && cast.kind === 'conjuration' && cast.size >= 6 && cast.drew === 3;
    case 'archivists': return s.peek?.kind === 'archive' && before.peek?.kind !== 'archive';
    case 'chronomancers': return t === 'delay';
    case 'menders': return t === 'swap';
    case 'harmonists': return s.peek?.kind === 'refill' && before.peek?.kind !== 'refill';
    case 'lucent': return t === 'empower' && book.some((sp) => { const now = s.players[p].book.find((x) => x.id === sp.id); return now && Object.keys(sp.as).some((w) => now.as[w] != null && now.as[w] !== sp.as[w]); });
    case 'gravewrights': return fresh.some((e) => e.k === 'setAside');
    default: return false;
  }
}
/**
 * How the game went, read back from its steps (replay().steps). Nothing here is kept in the
 * table itself, so games already played have it too, and moves taken back don't count.
 */
export function story(steps) {
  const end = steps.at(-1).s;
  const seats = end.players.map((x, p) => ({
    learn: 0, empower: 0, reshape: 0, unlearn: 0, casts: {}, drawn: 0, source: 0, array: 0, school: 0,
    counters: [{ n: steps[0].s.players[p].counters, round: 1 }], lastTurn: 0, hand: x.hand.length,
  }));
  const rounds = [];
  let droughtAt = null;
  // Turn by turn. `cur` is the turn (or, in The Schism, the Rift) being read.
  const turns = [];
  let cur = null;
  const open = (e, s) => { cur = { p: e.p, round: s.round, rift: e.k === 'rift', dry: s.phase === 'drought', from: score(s, e.p), counters: s.players[e.p].counters, casts: 0, entries: [] }; };
  const close = (before, s) => {
    if (!cur) return;
    const { counters, casts, ...turn } = cur;
    turns.push(turn.rift ? turn : { ...turn, to: score(s, cur.p), hand: s.players[cur.p].hand.length, spareCast: cur.dry ? null : Math.max(0, counters - casts), spareLearn: Math.max(0, before.players[cur.p].counters - before.used) });
    cur = null;
  };
  steps.forEach((step, i) => {
    const { s, p, t, at } = step;
    if (inPlay(s) || s.phase === 'over') rounds[s.round - 1] = s.players.map((_, q) => score(s, q));
    if (!i) return;
    const before = steps[i - 1].s;
    const fresh = s.log.slice(before.log.length);
    const me = seats[p];
    for (const e of fresh) {
      if (['begins', 'turn', 'rift'].includes(e.k)) { close(before, s); open(e, s); } else if (cur) cur.entries.push(e);
      if (e.k === 'ended' || e.k === 'finish') close(before, s);
    }
    if (cur && s.turn === cur.p) cur.casts = Math.max(cur.casts, s.casts.length);
    if (LEARNING.includes(t)) me[t] += 1;
    for (const e of fresh) {
      if (e.k === 'cast') { me.casts[e.kind] = (me.casts[e.kind] || 0) + 1; me.drawn += e.drew; }
      if (e.k === 'turn') seats[e.p].from = score(s, e.p);
    }
    if (before.phase === 'main' && !before.collected && !before.trade && (t === 'draw' || t === 'take')) me[t === 'draw' ? 'source' : 'array'] += 1;
    if (usedSchool(before, step, fresh)) me.school += 1;
    s.players.forEach((x, q) => { if (x.counters !== seats[q].counters.at(-1).n) seats[q].counters.push({ n: x.counters, round: s.round }); });
    if (s.phase === 'drought' && droughtAt == null && at) droughtAt = Math.max(1, Math.round((at - s.startedAt) / 60000));
  });
  seats.forEach((x, p) => { x.lastTurn = score(end, p) - (x.from || 0); delete x.from; });
  // Who was ahead after each round; a tie leaves the lead where it was.
  let ahead = null; let leads = 0;
  for (const points of rounds) {
    const best = points.filter((n) => n === Math.max(...points)).length === 1 ? points.indexOf(Math.max(...points)) : null;
    if (best != null && best !== ahead) { if (ahead != null) leads += 1; ahead = best; }
  }
  return { rounds, turns, droughtRound: end.stats.droughtRound, droughtAt, leads, players: seats };
}
/** Winner's seat, or null for a true tie. Tiebreakers: most spells, then the largest single spell. */
export function winner(s) {
  const rank = summary(s).players.map((p, i) => ({ i, by: [p.total, p.spells.length, Math.max(0, ...p.spells.map((x) => x.size))] }));
  rank.sort((a, b) => b.by[0] - a.by[0] || b.by[1] - a.by[1] || b.by[2] - a.by[2]);
  return rank[0].by.every((x, i) => x === rank[1].by[i]) ? null : rank[0].i;
}
export const totalCards = (s) => s.players.reduce((n, p) => n + p.hand.length + (s.phase === 'binding' && p.bound ? 1 : 0) + p.book.reduce((k, sp) => k + sp.cards.length, 0), 0) + s.source.length + s.array.filter(Boolean).length + s.reserve.length + (s.released || []).length + (s.rift ? s.rift.cards.length : 0) + (s.peek ? s.peek.held.length : 0) + s.players.filter((p) => p.aside).length + s.banished.length;
export const DECK_SIZE = deckSize(deckFor(2));
