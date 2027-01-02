// SHARED CARD TABLE — the computer player. It sits in a seat and makes ordinary moves, so the log,
// undo and the scores work as they do for anyone else. Base game only.
//
// The thinking is done by computer.wasm, built from tools/computer-player/ (the simulated players
// used to test rules). This file tells it what its seat can see, and turns its answer into moves.
// It never gets another player's hand or the order of the Source: only what has been seen openly.
import { ENERGIES, actor, apply, asGrown, card, check, countersLeft, enchMaxFor, hasRule, inPlay, readings, step } from './game.js';

export const LEVELS = ['gentle', 'steady', 'strong'];
/** Rules on trial that change how to play, in player.cpp's order: 10 more on the level for the first, then 20, 40 and so on. The others only change the deal. */
export const TOLD = ['endcheck', 'echo4', 'newtrade', 'counter', 'echo3', 'fewwilds'];
/** The levels' own numbers in player.cpp. */
const PHASE = { collect: 0, cast: 1, discard: 2, take: 3, learn: 4, bind: 9 };
const KINDS = ['conjuration', 'transfiguration', 'perfect', 'enchantment'];
const WILD = 75;
const isWild = (id) => id.startsWith('wild');
const codeOf = (id) => (isWild(id) ? WILD : ENERGIES.indexOf(card(id).e) * 15 + card(id).v - 1);
const idOf = (code) => ENERGIES[Math.floor(code / 15)] + '-' + String((code % 15) + 1).padStart(2, '0');

/** Cards in this player's hand that everyone saw them pick up: from the Array, or back from a spell. */
export function known(steps, p) {
  let seen = [];
  for (let i = 1; i < steps.length; i++) {
    const [was, now] = [steps[i - 1].s, steps[i].s];
    const { hand } = now.players[p];
    const open = [...was.array.filter(Boolean), ...was.players[p].book.flatMap((sp) => sp.cards)];
    seen = hand.filter((id) => seen.includes(id) || (open.includes(id) && !was.players[p].hand.includes(id)));
  }
  return seen;
}

/** Counters free for learning: casting leaves them all free again, because Recall picks them up. */
const learning = (s, p) => (step(s) === 'casting' ? s.players[p].counters : countersLeft(s, p));

/** What seat `p` can see, as the list of numbers player.cpp reads. */
export function describe(steps, p, phase, level, seed) {
  const { s } = steps.at(-1);
  const n = s.players.length;
  const me = s.players[p];
  const list = (ids) => [ids.length, ...ids.map(codeOf)];
  const dry = s.phase === 'drought';
  const odd = s.players.flatMap((q) => q.book.filter((sp) => !sp.kind).flatMap((sp) => sp.cards)); // laid down, but not a spell: worth nothing
  const book = (q) => q.book.filter((sp) => sp.kind);
  const spell = (sp) => [KINDS.indexOf(sp.kind), sp.kind === 'conjuration' ? ENERGIES.indexOf(card(sp.cards.find((id) => !isWild(id))).e) : sp.kind === 'enchantment' ? card(sp.cards.find((id) => !isWild(id))).v - 1 : sp.lo - 1, ...list(sp.cards)];
  return [
    LEVELS.indexOf(level) + TOLD.reduce((n, key, i) => n + (hasRule(s, key) ? 10 << i : 0), 0), ...seed, n, PHASE[phase], (p - s.first + n) % n, s.round - 1, dry ? 1 : 0,
    phase === 'learn' ? learning(s, p) : countersLeft(s, p), countersLeft(s, p), book(me).reduce((mask, sp, i) => mask | (s.casts.includes(sp.id) ? 1 << i : 0), 0), s.trade?.discard || 0, s.trade?.take || 0,
    s.source.length, dry ? s.released.length : 0, ...list(s.array.filter(Boolean)), ...list([...s.reserve, ...odd]),
    ...s.players.flatMap((_, i) => {
      const at = (s.first + i) % n;
      const q = s.players[at];
      const open = at === p ? q.hand : known(steps, at);
      return [...list(open), q.hand.length - open.length, book(q).length, ...book(q).flatMap(spell)];
    }),
  ];
}

/** Every way to take `n` of these. */
const combos = (ids, n) => (n === 0 ? [[]] : ids.flatMap((id, i) => combos(ids.slice(i + 1), n - 1).map((rest) => [id, ...rest])));

const assistedThisTurn = (s, p) => {
  const from = s.log.findLastIndex((e) => e.k === 'turn' || e.k === 'begins');
  return s.log.slice(from + 1).some((e) => e.k === 'assist' && e.p === p);
};
/** Whether asking for a Collection recommendation is relevant now. */
export function canAskComputer(s, p) {
  if (s.expansion || s.phase !== 'main' || actor(s) !== p || step(s) !== 'collection' || s.peek || s.rift || s.trade || assistedThisTurn(s, p)) return false;
  return s.array.some((id) => id && apply(s, { t: 'take', p, card: id }, 0) !== s);
}
/** A short fact about how the recommended card relates to this player's visible cards. */
export function collectionReason(s, p, id) {
  const me = s.players[p];
  const max = enchMaxFor(s.players.length, s.rules);
  const rank = (list) => list.sort((a, b) => b.pts - a.pts || a.size - b.size)[0];
  const grown = rank(me.book.flatMap((sp) => readings([...sp.cards, id], asGrown(sp, me.school), max).map((r) => ({ ...r, size: sp.cards.length + 1 }))));
  if (grown) return { k: 'grow', kind: grown.kind, n: grown.size };
  // shortcut: explain immediate 3- or 4-card spells; the Strong model still makes the recommendation.
  const made = rank([2, 3].flatMap((n) => combos(me.hand, n).flatMap((held) => readings([...held, id], null, max).map((r) => ({ ...r, size: n + 1 })))));
  if (made) return { k: 'make', kind: made.kind, n: made.size };
  const picked = card(id);
  if (picked.e !== 'wild') {
    const energy = me.hand.filter((x) => card(x).e === picked.e).length + 1;
    if (energy >= 3) return { k: 'energy', energy: picked.e, n: energy };
    const number = me.hand.filter((x) => card(x).v === picked.v && card(x).e !== 'wild').length + 1;
    if (number >= 3) return { k: 'number', v: picked.v, n: number };
  }
  return { k: 'model' };
}
/** Ask the Strong player for one Array card. Null means the state is not eligible; a null card means it prefers the Source. */
export async function collectionAdvice(next, steps, p) {
  const { s } = steps.at(-1);
  if (!canAskComputer(s, p)) return null;
  const move = await next(steps, p, 'strong');
  if (move?.t !== 'take' || !s.array.includes(move.card) || apply(s, move, 0) === s) return { card: null, reason: { k: 'source' } };
  return { card: move.card, reason: collectionReason(s, p, move.card) };
}

const plain = (ids) => ids.filter((id) => !isWild(id)).map(codeOf).sort((a, b) => a - b);
const sign = (kind, lo, codes) => [kind, lo ?? '', codes.slice().sort((a, b) => a - b).join(',')].join('/');
const signOf = (sp) => sign(sp.kind, sp.lo, sp.cards.map(codeOf));

/** The steps of a learning phase, from the numbers that came back: each is the Spellbook after it. */
export function readPath(out) {
  let i = 1;
  const cards = () => { const n = out[i++]; const list = out.slice(i, i + n); i += n; return list; };
  return Array.from({ length: out[0] }, () => {
    const spells = Array.from({ length: out[i++] }, () => { const kind = KINDS[out[i++]]; const key = out[i++]; const codes = cards(); const lo = kind === 'perfect' || kind === 'transfiguration' ? key + 1 : null; return { kind, lo, codes, sign: sign(kind, lo, codes) }; });
    cards(); // the hand follows from the Spellbook
    return spells;
  });
}

/** The one move that turns this Spellbook into `want`; null if no single move within the rules does. */
export function moveTo(s, p, want) {
  const me = s.players[p];
  const [have, goal] = [me.book.map(signOf), want.map((x) => x.sign)];
  const gone = me.book.filter((_, i) => !goal.includes(have[i]));
  const made = want.filter((_, i) => !have.includes(goal[i]));
  const pick = (x) => ({ kind: x.kind, lo: x.lo });
  const wildsIn = (codes) => codes.filter((c) => c === WILD).length;
  const reals = (codes) => codes.filter((c) => c !== WILD);
  const tries = [];
  const wilds = me.hand.filter(isWild);
  if (!gone.length && made.length === 1) {
    for (const w of combos(wilds, wildsIn(made[0].codes))) tries.push({ t: 'learn', cards: [...reals(made[0].codes).map(idOf), ...w], pick: pick(made[0]) });
  } else if (gone.length === 1 && !made.length) tries.push({ t: 'unlearn', spell: gone[0].id, cards: gone[0].cards });
  else if (gone.length === 1 && made.length === 1 && made[0].codes.length > gone[0].cards.length) {
    const old = plain(gone[0].cards);
    const more = reals(made[0].codes).filter((c) => !old.includes(c)).map(idOf);
    for (const w of combos(wilds, made[0].codes.length - gone[0].cards.length - more.length)) tries.push({ t: 'empower', spell: gone[0].id, cards: [...more, ...w], pick: pick(made[0]) });
  } else if (gone.length === 1 && made.length === 1 && made[0].codes.length < gone[0].cards.length) {
    const back = plain(gone[0].cards).filter((c) => !made[0].codes.includes(c)).map(idOf);
    for (const w of combos(gone[0].cards.filter(isWild), gone[0].cards.length - made[0].codes.length - back.length)) tries.push({ t: 'unlearn', spell: gone[0].id, cards: [...back, ...w], pick: pick(made[0]) });
  } else if (gone.length && made.length) {
    const free = gone.flatMap((sp) => sp.cards).filter(isWild);
    tries.push({ t: 'reshape', spells: gone.map((sp) => sp.id), groups: made.map((x) => ({ cards: [...reals(x.codes).map(idOf), ...free.splice(0, wildsIn(x.codes))], pick: pick(x) })) });
  }
  const key = (list) => list.slice().sort().join(' ');
  return tries.find((m) => {
    if (check(s, { ...m, p }).length) return false;
    const next = apply(s, { ...m, p }, 0);
    return next !== s && key(next.players[p].book.map(signOf)) === key(goal);
  }) || null;
}

/**
 * @param ask     sends the numbers to player.cpp and resolves to its answer
 * @param random  a whole number below 2^31
 * @param lost    told when a planned step could not be made; the computer then ends its turn
 */
export function createComputer(ask, random = () => Math.floor(Math.random() * 2 ** 31), lost = () => {}) {
  let path = null; // the rest of a learning phase already decided: { key, steps, list }
  /** This seat's next move, or null when it isn't waited for. `steps` as replay() gives them. */
  return async function next(steps, p, level) {
    const { s } = steps.at(-1);
    const me = s.players[p];
    const think = async (phase) => {
      const out = await ask(describe(steps, p, phase, level, [random(), random()]));
      if (!out.length) throw new Error('the computer could not read the table');
      return out;
    };
    const held = (code) => (code === WILD ? me.hand.find(isWild) : idOf(code));
    if (s.phase === 'binding') return me.bound ? null : { t: 'bind', p, card: held((await think('bind'))[0]) };
    if (!inPlay(s) || s.expansion || actor(s) !== p) return null;
    if (s.trade) {
      if (s.trade.discard) {
        const hand = me.hand.slice();
        const cards = (await think('discard')).filter((c) => c >= 0).map((c) => hand.splice(hand.findIndex((id) => codeOf(id) === c), 1)[0]);
        return { t: 'discard', p, cards };
      }
      const [code] = await think('take');
      return { t: 'take', p, card: s.array.find((id) => id && codeOf(id) === code) };
    }
    if (!s.collected) {
      const code = s.phase === 'drought' ? -1 : (await think('collect'))[0];
      return code < 0 ? { t: 'draw', p } : { t: 'take', p, card: s.array.find((id) => id && codeOf(id) === code) };
    }
    if (step(s) === 'casting' && countersLeft(s, p) > 0) {
      const [i] = await think('cast');
      if (i >= 0) return { t: 'cast', p, spell: me.book.filter((sp) => sp.kind)[i].id };
    }
    const key = [s.seed, s.startedAt, s.round, p].join();
    if (path?.key !== key || path.steps !== steps.length) path = { key, list: learning(s, p) > 0 ? readPath(await think('learn')) : [] };
    const want = path.list.shift();
    const move = want ? moveTo(s, p, want) : null;
    if (want && !move) lost(s, want);
    if (!move) { path = null; return { t: 'end', p }; }
    path.steps = steps.length + 1;
    return { ...move, p };
  };
}

/** Start player.cpp from its compiled bytes. The page does this in computer-worker.js, tests directly. */
export async function loadPlayer(bytes) {
  let memory = null;
  // It prints nothing and opens nothing; these are here because the compiler expects them.
  const wasi = { environ_sizes_get: (a, b) => { const v = new DataView(memory.buffer); v.setUint32(a, 0, true); v.setUint32(b, 0, true); return 0; }, environ_get: () => 0, fd_write: () => 8, fd_close: () => 8, fd_seek: () => 8, proc_exit: () => { throw new Error('the computer stopped'); } };
  const { instance } = await WebAssembly.instantiate(bytes, { wasi_snapshot_preview1: wasi });
  ({ memory } = instance.exports);
  instance.exports._initialize();
  return (numbers) => {
    const at = instance.exports.io() / 4;
    new Int32Array(memory.buffer).set(numbers, at);
    const n = instance.exports.decide();
    return [...new Int32Array(memory.buffer).slice(at, at + n)];
  };
}
