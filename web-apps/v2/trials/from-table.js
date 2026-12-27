// From the shared card table (../table/) to the Trials: a finished game's players and their
// Spellbooks, carried in the address after the '#', so they are never sent to a server on the
// way. Pure: both pages import this file, and tests run it without a browser.
//
// A game played on several devices opens one room: everyone who follows the link from their
// own scores screen works out the same room code from `from`, and whoever arrives first fills
// the room. A game played on one device opens pass-and-play.

import { makeSpell, TYPE_OF_KIND } from './book.js';
import { newSession } from './state.js';
import { APP } from './net/room.js';

const MARK = '#table=';
const NEEDS_ENERGY = ['conjuration', 'perfect'];
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // the letters room codes use
const card = (text) => { const [e, v] = text.split(':'); return { e, v: v ? Number(v) : null }; };

/**
 * @param from     what makes this game unique: its table code and when it started
 * @param me       this device's player id, or null when one device plays every seat
 * @param players  [{ id, name, spells: [{ kind, cards: [{ e, v }] }] }]; kinds as the hand checker names them
 */
export function toHash({ from, me, players }) {
  const pack = players.map((p) => [p.id, p.name, p.spells.filter((sp) => TYPE_OF_KIND[sp.kind]).map((sp) => [sp.kind, sp.cards.map((c) => (c.v == null ? c.e : c.e + ':' + c.v)).join(' ')])]);
  return MARK + encodeURIComponent(JSON.stringify({ from, me: me || null, players: pack }));
}

/** The game in an address, with Spellbooks as the companion keeps them; null when there is none or it can't be read. */
export function fromHash(hash) {
  if (!String(hash || '').startsWith(MARK)) return null;
  try {
    const { from, me, players } = JSON.parse(decodeURIComponent(hash.slice(MARK.length)));
    let n = 1;
    const list = players.map(([id, name, spells]) => ({
      id: String(id), name: String(name).slice(0, 24),
      spells: spells.map(([kind, text]) => {
        const cards = text.split(' ').map(card);
        if (!TYPE_OF_KIND[kind]) throw new Error('unknown spell');
        const real = cards.find((c) => c.v != null);
        return makeSpell('s' + n++, { type: TYPE_OF_KIND[kind], size: cards.length, energy_domain: NEEDS_ENERGY.includes(kind) ? real.e : null }, cards);
      }),
    }));
    if (!from || list.length < 2 || (me && !list.some((p) => p.id === me))) return null;
    return { from: String(from), me: me || null, players: list };
  } catch { return null; }
}

/** One device for everyone: a pass-and-play session with the Spellbooks already entered. */
export function tableSession(game, { rulesetId = null, options = {} } = {}) {
  return {
    ...newSession({ rulesetId, options }), from: game.from, phase: 'books',
    players: game.players.map(({ id, name }) => ({ id, name })),
    books: Object.fromEntries(game.players.map((p) => [p.id, p.spells])),
    nextId: game.players.reduce((n, p) => n + p.spells.length, 1),
  };
}

/** Are these still the Spellbooks that came from the table? Only then does the result belong in its log. */
export function sameBooks(game, session) {
  const key = (spells) => JSON.stringify((spells || []).map((sp) => [sp.type, sp.size, sp.energy_domain || null, (sp.cards || []).map((c) => c.e + ':' + (c.v ?? ''))]));
  return session.players.length === game.players.length && game.players.every((p) => session.players.some((q) => q.id === p.id) && key(session.books[p.id]) === key(p.spells));
}

/**
 * A finished Trials saved on this device, played with these same Spellbooks but not opened from
 * this table (from a link with the Spellbooks filled in, say): the same result, now this table's.
 * The order of the spells and of their cards doesn't matter. Null when it isn't the same game.
 */
export function adoptResult(game, saved) {
  if (!saved || saved.v !== 1 || saved.mode !== 'pass' || saved.phase !== 'results' || !saved.rulesetId || saved.players.length !== game.players.length) return null;
  const key = (spells) => JSON.stringify((spells || []).map((sp) => [sp.type, sp.size, sp.energy_domain || null, (sp.cards || []).map((c) => c.e + ':' + (c.v ?? '')).sort().join(' ')].join('/')).sort());
  const was = game.players.map((p) => saved.players.find((q) => key(saved.books[q.id]) === key(p.spells)));
  if (was.some((q) => !q) || new Set(was).size !== was.length) return null;
  const bySeat = (kept) => Object.fromEntries(game.players.map((p, i) => [p.id, (kept || {})[was[i].id]]).filter(([, v]) => v !== undefined));
  return { ...tableSession(game, saved), phase: 'results', run: saved.run || 'p', allocations: bySeat(saved.allocations), locked: bySeat(saved.locked), seats: was.map((q) => saved.players.indexOf(q)) };
}

/**
 * A finished Trials for the table's playtest log. Players go by their seats at the table.
 * `put` is what each player put on a trial, strongest first and entries that didn't count last;
 * `left` is what each player kept unspent. `parts(entry)` and `name(domain)` put power into words.
 */
export function tableRun(game, result, { pack, trials, parts, name }) {
  const seat = (id) => game.players.findIndex((p) => p.id === id);
  return {
    pack, pts: game.players.map((p) => result.player_results[p.id].recognition_points), win: result.final_groups[0].map(seat),
    left: game.players.map((p) => [...Object.entries(result.conservation[p.id]).map(([d, v]) => [d, v.residue]), ['wild', result.residue[p.id].wild]].filter(([, n]) => n > 0).map(([d, n]) => name(d) + ' ' + n).join(', ')),
    trials: trials.map(({ id, name: called }) => {
      const tr = result.trial_results.find((x) => x.trial_id === id);
      const order = [...tr.placements.flat(), ...Object.keys(tr.illegal_entries).sort()];
      return {
        name: called, win: result.award_trace.filter((x) => x.trial_id === id && x.place === 'first').map((x) => seat(x.player_id)),
        put: order.map((pid) => ({ p: seat(pid), n: tr.entries[pid].legal ? tr.entries[pid].total_power : null, of: parts(tr.entries[pid]) })),
      };
    }),
  };
}

/** The table's code and when its game started, from the `from` the table wrote. */
export const tableOf = (from) => { const [code, at] = from.split('-'); return { code, at: Number(at) }; };

/** Did a card table write this `from`? A link made by hand has no table to report back to. */
export const isTable = (from) => { const { code, at } = tableOf(from); return /^[A-Z]{6}$/.test(code) && at > 0; };

/** The room code for this game: the same on every device. `attempt` moves on when another game holds the code. */
export function tableRoomCode(from, attempt = 0) {
  let x = 2166136261;
  for (const ch of from + '/' + attempt) x = Math.imul(x ^ ch.charCodeAt(0), 16777619) >>> 0;
  return Array.from({ length: 4 }, () => { const c = LETTERS[x % LETTERS.length]; x = Math.floor(x / LETTERS.length); return c; }).join('');
}

/** The whole room as it starts: everyone seated in table order, Spellbooks entered, the first seat as host. */
export function tableRoom(game, { rulesetId = null, options = {} } = {}, at = Date.now()) {
  return {
    meta: { app: APP, from: game.from, round: 1, phase: 'books', host: game.players[0].id, rulesetId, options, created: at },
    players: Object.fromEntries(game.players.map((p, i) => [p.id, { name: p.name, joined: i + 1, spells: p.spells, done: true }])),
  };
}
