// SHARED CARD TABLE — the page. Draws the table that game.js replays, and turns taps into moves.
// Nothing here decides a rule: game.js says what a move does and what the rules object to.
import '../assets/js/app.js';
import { h, put, clear, store, symbolUrl, cardName, url, playUrl, t, RULES, SITE } from '../assets/js/ui.js';
import { S } from './strings.en.js';
import { TABLE_VERSION, DECK, card, readings, castEffect, spellPoints, bookPoints, countersLeft, step, inPlay, check, apply, replay, summary, winner } from './game.js';
import { openRoom, newCode, newId, newSeed, cleanCode } from './net.js';

const main = document.getElementById('main');
const fill = (text, vars = {}) => (Array.isArray(text) ? text[vars.n === 1 ? 0 : 1] : text).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
const art = (id) => url('assets/art/table/' + (id.startsWith('wild') ? 'wild' : id) + '.webp');
const nameOf = (id) => cardName(card(id));
const btn = (text, onclick, kind = '', extra = {}) => h('button', { type: 'button', class: 'ax-btn' + (kind ? ' ax-btn-' + kind : ''), onclick, ...extra }, text);

const me = store.get('table:me', null) || newId();
store.set('table:me', me);
let code = cleanCode(location.hash);
let room = null;
let game = { seats: [], table: null, undo: null };
let loaded = false;
let online = false;
let busy = false;
let error = null;
let lookBack = false; // after the game: look at the table instead of the scores
let sel = { hand: [], pile: null, spell: null, part: [] };
const none = () => ({ hand: [], pile: null, spell: null, part: [] });
const seat = () => game.seats.findIndex((x) => x.id === me);
const who = (p) => (p === seat() ? S.you : (game.seats[p] || { name: '?' }).name);

// ── Moves ───────────────────────────────────────────────────────────────────────────
async function send(move, still) {
  if (busy) return false;
  busy = true; error = null;
  try { return await room.push({ ...move, at: Date.now() }, still); } catch { error = S.failed; return false; } finally { busy = false; paint(); }
}
/** Make a move: ask first if the rules object, then send it. */
async function act(move) {
  const m = { ...move, p: seat() };
  const problems = check(game.table, m);
  if (problems.length && !(await confirmBox(S.ask.title, problems.map((x) => fill(S.warn[x.k], x)), S.ask.go))) return;
  const still = () => apply(game.table, m, 0) !== game.table;
  if (await send(m, still)) { sel = none(); paint(); }
}
async function undo() {
  const last = game.undo;
  if (!last) return;
  const mine = last.p === seat();
  if (!(await confirmBox(S.do.undo, [mine ? S.undoMine : fill(S.undoAsk, { name: who(last.p) })], S.ask.yes))) return;
  if (await send({ t: 'undo', n: last.n, p: seat() }, () => game.undo && game.undo.n === last.n)) { sel = none(); paint(); }
}

// ── Dialogs ─────────────────────────────────────────────────────────────────────────
function dialog(title, body, className = '') {
  const box = h('dialog', { class: 'ct-dialog ' + className, 'aria-label': title });
  put(box, h('h2', null, title), body);
  box.addEventListener('close', () => box.remove());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(''); });
  document.body.append(box);
  box.showModal();
  return box;
}
const answer = (box) => new Promise((done) => box.addEventListener('close', () => done(box.returnValue)));
function confirmBox(title, lines, go) {
  const box = dialog(title, [lines.map((x) => h('p', null, x)), h('div', { class: 'ct-buttons' }, btn(S.ask.back, () => box.close('')), btn(go, () => box.close('go'), 'primary'))]);
  return answer(box).then((v) => v === 'go');
}
const spellName = (r, size) => (r && r.kind ? RULES.spells[r.kind].name + ', ' + t('cards', { n: size }) : S.notSpell);
const spellShort = (r, size) => spellName(r, size) + ', ' + t('pts', { n: r.pts });
/** One reading: that one. Several: ask. None: undefined (laid down as "not a spell"). */
async function choose(list, size) {
  if (list.length < 2) return list[0];
  const label = (r) => (r.lo != null ? fill(S.pick.run, { spell: RULES.spells[r.kind].name, lo: r.lo, hi: r.lo + size - 1 }) : RULES.spells[r.kind].name) + ' · ' + t('pts', { n: r.pts });
  const box = dialog(S.pick.title, [h('div', { class: 'ct-choices' }, list.map((r, i) => btn(label(r), () => box.close(String(i))))), btn(S.ask.back, () => box.close(''), 'quiet')]);
  const v = await answer(box);
  return v === '' ? null : list[Number(v)];
}
const pickOf = (r) => (r ? { kind: r.kind, lo: r.lo } : null);
async function lay(move, list, size) {
  const r = await choose(list, size);
  if (r === null) return;
  act({ ...move, pick: pickOf(r) });
}

function logLine(e) {
  const v = { ...e, who: who(e.p), card: e.card && nameOf(e.card), cards: e.cards && e.cards.map(nameOf).join(', ') };
  const list = (made) => made.map((x) => (x.kind ? RULES.spells[x.kind].name + ' (' + x.size + ')' : S.notSpellLog)).join(', ');
  if (e.k === 'cast') { v.spell = list([e]); return fill(e.drew ? S.log.castDrew : S.log.cast, v); }
  if (e.made) {
    v.spell = list(e.made); v.was = e.was ? RULES.spells[e.was].name : S.notSpell; v.broke = fill(S.spells, { n: e.broke });
    if (e.k === 'unlearn') v.back = t('cards', { n: e.back });
    return fill(e.k === 'unlearn' && !e.made.length ? S.log.unlearnAll : S.log[e.k], v) + (e.soon > 0 ? fill(S.log.soon, { n: e.soon }) : '') + (e.loss ? fill(S.log.loss, { n: e.loss }) : '');
  }
  return fill(S.log[e.k], v);
}
/** The latest move; or, when a turn has just begun, everything the other player did in theirs. */
function latest(log) {
  const last = log.at(-1);
  if (!last || last.k !== 'turn') return last ? logLine(last) : '';
  const before = log.slice(0, -1);
  const from = before.findLastIndex((e) => e.k === 'turn' || e.k === 'begins');
  return before.slice(from + 1).map(logLine).join('. ') || logLine(last);
}
function showLog() {
  const lines = game.table.log.slice().reverse();
  const box = dialog(S.logTitle, [lines.length ? h('ol', { class: 'ct-log' }, lines.map((e) => h('li', { dataset: { k: e.k } }, logLine(e)))) : h('p', null, S.logEmpty), btn(S.close, () => box.close(''))]);
}
function showMore() {
  const s = game.table;
  const p = seat();
  const cap = (d) => { box.close(''); act({ t: 'cap', d }); };
  const box = dialog(S.more.title, [
    h('p', null, fill(S.more.code, { code })), h('div', { class: 'ct-buttons' }, shareButtons()),
    s.phase !== 'over' ? [
      h('h3', null, S.more.counters), h('p', { class: 'ax-note' }, S.more.countersNote),
      h('div', { class: 'ct-stepper' }, btn('−', () => cap(-1), '', { 'aria-label': S.more.less }), h('b', null, s.players[p].counters), btn('+', () => cap(1), '', { 'aria-label': S.more.plus })),
      btn(S.more.finish, async () => { box.close(''); if (await confirmBox(S.ask.titleSoft, [S.more.finishAsk], S.ask.yes)) act({ t: 'finish' }); }),
    ] : null,
    btn(S.close, () => box.close(''), 'primary'),
  ]);
}
async function showReshape(startWith) {
  const book = game.table.players[seat()].book;
  let broken = [startWith];
  let groups = null;
  let picked = [];
  const body = h('div', { class: 'ct-stack' });
  const box = dialog(S.reshape.title, body);
  const draw = () => {
    clear(body);
    if (!groups) {
      put(body, h('p', null, S.reshape.pick), book.map((sp) => h('button', { type: 'button', class: 'ct-pickspell', 'aria-pressed': String(broken.includes(sp.id)), onclick: () => { broken = broken.includes(sp.id) ? broken.filter((x) => x !== sp.id) : [...broken, sp.id]; draw(); } }, spellView(sp))),
        h('div', { class: 'ct-buttons' }, btn(S.ask.back, () => box.close('')), btn(S.reshape.next, () => { groups = []; draw(); }, 'primary', { disabled: !broken.length })));
      return;
    }
    const left = book.filter((sp) => broken.includes(sp.id)).flatMap((sp) => sp.cards).filter((id) => !groups.some((g) => g.cards.includes(id)));
    const list = readings(picked);
    put(body, h('p', null, S.reshape.sort),
      groups.map((g, i) => h('div', { class: 'ct-group' }, spellView({ ...g, id: 'g' + i }), btn(S.reshape.drop, () => { groups.splice(i, 1); draw(); }, 'quiet'))),
      left.length ? [h('p', { class: 'ax-label' }, fill(S.reshape.left, { n: left.length })), h('div', { class: 'ct-hand' }, sorted(left).map((id) => face(id, { on: picked.includes(id), onclick: () => { picked = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]; draw(); } })))] : null,
      h('div', { class: 'ct-buttons' }, btn(S.ask.back, () => { if (groups.length || picked.length) { groups = []; picked = []; } else groups = null; draw(); }),
        left.length
          ? btn(list.length ? fill(S.reshape.make, { spell: spellShort(list[0], picked.length) }) : S.reshape.makeNone, async () => { const r = await choose(list, picked.length); if (!r) return; groups.push({ cards: picked, kind: r.kind, as: r.as, lo: r.lo, pick: pickOf(r) }); picked = []; draw(); }, 'primary', { disabled: !list.length })
          : btn(S.reshape.done, () => { box.close(''); act({ t: 'reshape', spells: broken, groups: groups.map((g) => ({ cards: g.cards, pick: g.pick })) }); }, 'primary')));
  };
  draw();
}

// ── Drawing: cards and zones ────────────────────────────────────────────────────────
/** A card. Covered cards show number + symbol; fully visible ones show number + emblem. Never both. */
function face(id, { covered, on, fresh, onclick, as, fk } = {}) {
  const c = card(id);
  const label = nameOf(id) + (as != null ? ' ' + fill(S.wildAs, { v: as }) : '');
  return h(onclick ? 'button' : 'span', { type: onclick ? 'button' : null, class: 'ct-card', role: onclick ? null : 'img', 'aria-label': label, 'aria-pressed': onclick ? String(!!on) : null, onclick, dataset: { e: c.e, fresh: fresh ? '' : null, fk: onclick ? fk || id : null } },
    covered ? null : h('img', { class: 'ct-emblem', src: art(id), alt: '', width: 240, height: 341, decoding: 'async' }),
    h('span', { class: 'ct-corner' }, h('b', null, as != null ? as : c.v), covered ? h('img', { src: symbolUrl(c.e), alt: '', width: 16, height: 16 }) : null));
}
const spellView = (sp, extra, brief) => [
  h('span', { class: 'ct-fan', dataset: { long: sp.cards.length > 10 ? '' : null } }, sp.cards.map((id, i) => face(id, { covered: i < sp.cards.length - 1, as: sp.as[id] })), extra),
  h('span', { class: 'ct-spell-name' }, h('span', null, sp.kind ? RULES.spells[sp.kind][brief ? 'short' : 'name'] : S.notSpell), h('b', null, t('pts', { n: spellPoints(sp) }))),
];
const token = (kind) => h('img', { class: 'ct-token', src: url('assets/art/table/counter.webp'), alt: '', width: 96, height: 96, dataset: { kind } });
const label = (text, ...extra) => h('div', { class: 'ct-label' }, h('span', null, text), extra);
let sortBy = store.get('table:sort', 'energy');
function sorted(ids) {
  const e = (id) => (card(id).e === 'wild' ? 9 : DECK.energies.indexOf(card(id).e));
  const v = (id) => card(id).v ?? 99;
  return ids.slice().sort((a, b) => (sortBy === 'energy' ? e(a) - e(b) || v(a) - v(b) : v(a) - v(b) || e(a) - e(b)));
}
const toggle = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

function pile(key, name, count, top, tappable) {
  const inner = count ? (top ? face(top) : h('span', { class: 'ct-card ct-back' }, h('img', { src: url('assets/art/table/back.webp'), alt: '', width: 240, height: 341 }))) : h('span', { class: 'ct-card ct-none' });
  const text = [h('span', { class: 'ct-pile-name' }, name), h('span', { class: 'ct-stack', dataset: { deep: count > 1 ? '' : null } }, inner), h('span', { class: 'ct-pile-n' }, count ? t('cards', { n: count }) : S.empty)];
  const say = name + ': ' + (count ? t('cards', { n: count }) : S.empty) + (top ? ', ' + nameOf(top) : '');
  return tappable
    ? h('button', { type: 'button', class: 'ct-pile', 'aria-label': say, 'aria-pressed': String(sel.pile === key), dataset: { fk: 'pile-' + key }, onclick: () => { sel = { ...none(), pile: sel.pile === key ? null : key }; paint(); } }, text)
    : h('div', { class: 'ct-pile', role: 'img', 'aria-label': say }, text);
}
function shared(s, mine) {
  if (s.released) return h('section', { class: 'ct-shared ct-shared-dry', 'aria-label': S.released }, pile('source', S.released, s.released.length, null, mine));
  const slot = (id) => (id
    ? face(id, { fk: 'array-' + id, on: sel.pile === id, onclick: mine ? () => { sel = { ...none(), pile: sel.pile === id ? null : id }; paint(); } : null })
    : h('span', { class: 'ct-card ct-none' }));
  return h('section', { class: 'ct-shared', 'aria-label': S.array },
    pile('source', S.source, s.source.length, null, mine),
    h('div', { class: 'ct-array' }, h('span', { class: 'ct-pile-name' }, S.array), h('div', { class: 'ct-array-cards' }, s.array.map(slot))),
    pile('reserve', S.reserve, s.reserve.length, s.reserve[0], false));
}
function rival(s, p) {
  const r = s.players[p];
  const on = s.turn === p ? s.casts : [];
  return h('section', { class: 'ct-rival' },
    label(who(p), h('span', null, fill(S.theirHand, { n: r.hand.length })), h('span', null, t('counters', { n: r.counters }) + (r.soon ? ' (' + fill(S.soon, { n: r.soon }) + ')' : '')), h('b', null, t('pts', { n: bookPoints(r.book) }))),
    h('div', { class: 'ct-book' }, r.book.length ? r.book.map((sp) => h('div', { class: 'ct-spell' }, spellView(sp, on.includes(sp.id) ? token('on') : null, true))) : h('p', { class: 'ct-empty' }, S.theirBook)));
}
function mine(s, p) {
  const m = s.players[p];
  const live = inPlay(s);
  const on = s.turn === p ? s.casts : [];
  const free = countersLeft(s, p);
  const tapHand = (id) => { sel = s.phase === 'binding' ? { ...none(), hand: sel.hand.includes(id) ? [] : [id] } : { ...sel, pile: null, part: [], hand: toggle(sel.hand, id) }; paint(); };
  const canTap = live || (s.phase === 'binding' && !m.bound);
  return [
    h('section', { class: 'ct-mine' },
      label(S.book, h('b', null, t('pts', { n: bookPoints(m.book) }))),
      h('div', { class: 'ct-book' }, m.book.length ? m.book.map((sp) => h(live ? 'button' : 'div', {
        type: live ? 'button' : null, class: 'ct-spell', 'aria-pressed': live ? String(sel.spell === sp.id) : null, dataset: { fk: sp.id },
        'aria-label': live ? spellName(sp, sp.cards.length) + ', ' + t('pts', { n: spellPoints(sp) }) + (on.includes(sp.id) ? ', ' + S.counterOn : '') : null,
        onclick: live ? () => { sel = { ...sel, pile: null, part: [], spell: sel.spell === sp.id ? null : sp.id }; paint(); } : null,
      }, spellView(sp, on.includes(sp.id) ? token('on') : null))) : h('p', { class: 'ct-empty' }, S.bookEmpty))),
    h('section', { class: 'ct-seat' },
      label(S.hand,
        btn(S.sort[sortBy], () => { sortBy = sortBy === 'energy' ? 'value' : 'energy'; store.set('table:sort', sortBy); paint(); }, 'quiet ct-sort', { 'aria-label': S.sortLabel + ': ' + S.sort[sortBy], 'data-fk': 'sort' }),
        h('span', { class: 'ct-pool', role: 'img', 'aria-label': fill(S.counters, { free, all: m.counters }) + (m.soon ? ', ' + fill(S.soon, { n: m.soon }) : '') },
          Array.from({ length: Math.max(0, free) }, () => token('free')), Array.from({ length: Math.max(0, m.counters - Math.max(0, free)) }, () => token('used')), m.soon ? h('span', { class: 'ct-soon' }, fill(S.soon, { n: m.soon })) : null)),
      m.hand.length ? h('div', { class: 'ct-hand' }, sorted(m.hand).map((id) => face(id, { on: sel.hand.includes(id), fresh: s.turn === p && s.fresh.includes(id), onclick: canTap ? () => tapHand(id) : null }))) : h('p', { class: 'ct-empty' }, S.handEmpty)),
  ];
}

// ── The bar at the bottom: what you can do with what you have picked ─────────────────
function bar(s, p) {
  const m = s.players[p];
  const other = who(1 - p);
  const out = (say, ...buttons) => h('div', { class: 'ct-bar' }, h('p', { class: 'ct-say', role: 'status' }, say), buttons.flat(Infinity).filter(Boolean).length ? h('div', { class: 'ct-buttons' }, buttons) : null);
  if (error) return out(error, btn(S.do.clear, () => { error = null; paint(); }));
  if (s.phase === 'over') return out('', btn(S.over.result, () => { lookBack = false; paint(); }, 'primary'));
  if (s.phase === 'binding') {
    if (m.bound) return out(fill(S.bind.done, { name: other }));
    const [id] = sel.hand;
    return out((s.players[1 - p].bound ? fill(S.bind.theirs, { name: other }) + ' ' : '') + S.bind.say, id ? btn(fill(S.bind.go, { card: nameOf(id) }), () => act({ t: 'bind', card: id }), 'primary') : null);
  }
  const myTurn = s.turn === p;
  const n = sel.hand.length;
  const spell = m.book.find((x) => x.id === sel.spell) || null;
  const clearBtn = btn(S.do.clear, () => { sel = none(); paint(); }, 'quiet');
  if (sel.pile && myTurn) return out(sel.pile === 'source' ? (s.released ? S.released : S.source) : S.array, sel.pile === 'source' ? btn(S.do.draw, () => act({ t: 'draw' }), 'primary') : btn(fill(S.do.take, { card: nameOf(sel.pile) }), () => act({ t: 'take', card: sel.pile }), 'primary'), clearBtn);

  if (n || spell) {
    const all = spell ? [...spell.cards, ...sel.hand] : sel.hand;
    const list = n ? readings(all, spell) : [];
    const made = n ? (list[0] ? spellShort(list[0], all.length) : S.notSpell + ', ' + fill(S.noneMade, { n })) : spellShort({ ...spell, pts: spellPoints(spell) }, spell.cards.length);
    if (!myTurn) return out(made, clearBtn);
    const buttons = [];
    const owed = s.trade && s.trade.discard > 0;
    if (n && !spell) {
      if (owed) buttons.push(btn(fill(S.do.discard, { n }), () => act({ t: 'discard', cards: sel.hand }), 'primary'));
      if (list.length) buttons.push(btn(fill(S.do.learn, { spell: RULES.spells[list[0].kind].name }), () => lay({ t: 'learn', cards: sel.hand }, list, all.length), owed ? '' : 'primary'));
      else if (n >= RULES.limits.minSpellSize && !owed) buttons.push(btn(S.do.layAnyway, () => act({ t: 'learn', cards: sel.hand, pick: null })));
      if (!owed) buttons.push(btn(fill(S.do.discard, { n }), () => act({ t: 'discard', cards: sel.hand })));
    } else if (n) {
      buttons.push(list.length ? btn(fill(S.do.empower, { spell: RULES.spells[list[0].kind].name }), () => lay({ t: 'empower', spell: spell.id, cards: sel.hand }, list, all.length), 'primary') : btn(S.do.empowerAnyway, () => act({ t: 'empower', spell: spell.id, cards: sel.hand, pick: null })));
    } else {
      const back = async () => {
        const cards = sel.part.length ? sel.part : spell.cards;
        const stay = spell.cards.filter((id) => !cards.includes(id));
        const left = stay.length ? readings(stay, spell) : [];
        if (stay.length && !left.length && !(await confirmBox(S.ask.titleSoft, [S.warn.allBack], S.ask.yes))) return;
        if (left.length) lay({ t: 'unlearn', spell: spell.id, cards }, left, stay.length); else act({ t: 'unlearn', spell: spell.id, cards });
      };
      const fx = castEffect(spell);
      if (s.phase === 'main' && spell.kind && spell.kind !== 'enchantment' && !s.used && !sel.part.length) buttons.push(btn(fill(S.do.cast, { effect: fill(fx.draw && fx.take ? S.effect.both : fx.draw ? S.effect.draw : S.effect.trade, { n: fx.draw, d: fx.discard }) }), () => act({ t: 'cast', spell: spell.id }), 'primary'));
      buttons.push(btn(sel.part.length ? fill(S.do.unlearnSome, { n: sel.part.length }) : S.do.unlearn, back, sel.part.length ? 'primary' : ''));
      buttons.push(btn(S.do.reshape, () => showReshape(spell.id)));
      const tray = h('div', { class: 'ct-tray' }, h('p', { class: 'ct-say' }, S.tray), h('div', { class: 'ct-tray-cards' }, spell.cards.map((id) => face(id, { fk: 'tray-' + id, as: spell.as[id], on: sel.part.includes(id), onclick: () => { sel = { ...sel, part: toggle(sel.part, id) }; paint(); } }))));
      return h('div', { class: 'ct-bar' }, h('p', { class: 'ct-say', role: 'status' }, made), tray, h('div', { class: 'ct-buttons' }, buttons, clearBtn));
    }
    return out(made, buttons, clearBtn);
  }

  if (!myTurn) return out(fill(S.theirTurn, { name: other }) + '. ' + S.say.waiting);
  const now = step(s);
  const free = countersLeft(s, p);
  const canCast = m.book.some((sp) => sp.kind && sp.kind !== 'enchantment' && !s.casts.includes(sp.id)) && free > 0;
  const say = s.trade ? (s.trade.discard ? fill(S.say.trade, { d: t('cards', { n: s.trade.discard }) }) : S.say.tradeTake)
    : now === 'collection' ? (s.released ? S.say.collectionDrought : S.say.collection)
      : s.lastTurn ? S.say.lastTurn
        : now === 'casting' ? (canCast ? S.say.casting : S.say.castingNone) : free > 0 ? S.say.learning : S.say.spent;
  return out(say, btn(S.do.end, () => act({ t: 'end' }), now !== 'collection' && !s.trade ? 'primary' : ''));
}

// ── Screens ─────────────────────────────────────────────────────────────────────────
const link = () => location.origin + location.pathname + '#' + code;
function shareButtons() {
  const copy = btn(S.copy, async () => { try { await navigator.clipboard.writeText(link()); copy.textContent = S.copied; } catch { prompt(S.copy, link()); } });
  return [navigator.share ? btn(S.share, () => navigator.share({ title: SITE.title, text: S.shareText, url: link() }).catch(() => {}), 'primary') : null, copy];
}
const panel = (...children) => h('div', { class: 'ct-panel' }, children);
function nameForm(go, action) {
  const input = h('input', { class: 'ct-input', id: 'ct-name', maxlength: 16, autocomplete: 'given-name', value: store.get('table:name', ''), 'data-fk': 'name' });
  return h('form', { class: 'ct-stack', onsubmit: (e) => { e.preventDefault(); document.activeElement.blur(); const name = input.value.trim(); if (!name) { input.focus(); return; } store.set('table:name', name); go(name); } },
    h('label', { class: 'ax-label', for: 'ct-name' }, S.name), input, h('button', { type: 'submit', class: 'ax-btn ax-btn-primary', disabled: busy }, action));
}
function lobby() {
  const codeInput = h('input', { class: 'ct-input ct-code', id: 'ct-code', maxlength: 6, autocapitalize: 'characters', autocomplete: 'off', 'data-fk': 'code' });
  const last = store.get('table:last', null);
  return panel(h('h1', null, S.title), h('p', null, fill(S.intro, { title: SITE.title })),
    error ? h('p', { class: 'ct-error' }, error) : null,
    last ? btn(fill(S.rejoin, { code: last }), () => { location.hash = last; }) : null,
    nameForm(async (name) => {
      busy = true; error = null; paint();
      code = newCode();
      try {
        await enter();
        busy = false;
        await send({ t: 'sit', id: me, name });
        history.replaceState(null, '', '#' + code);
      } catch { busy = false; error = S.failed; code = ''; paint(); }
    }, busy ? S.creating : S.create),
    h('form', { class: 'ct-stack', onsubmit: (e) => { e.preventDefault(); document.activeElement.blur(); const c = cleanCode(codeInput.value); if (c.length === 6) location.hash = c; else codeInput.focus(); } },
      h('label', { class: 'ax-label', for: 'ct-code' }, S.haveCode), h('div', { class: 'ct-buttons' }, codeInput, h('button', { type: 'submit', class: 'ax-btn' }, S.join))));
}
function waiting() {
  if (!loaded) return panel(h('p', { role: 'status' }, error || S.connecting));
  const { seats } = game;
  if (!seats.length) return panel(h('p', null, S.noTable), h('a', { class: 'ax-btn ax-btn-primary', href: '#' }, S.create));
  if (seat() < 0 && seats.length < 2) return panel(h('h1', null, fill(S.sitTitle, { name: seats[0].name })), h('p', null, fill(S.intro, { title: SITE.title })), nameForm((name) => send({ t: 'sit', id: me, name }), S.sit));
  if (seat() < 0) {
    return panel(h('h1', null, S.who), h('p', null, S.whoNote), h('div', { class: 'ct-choices' }, seats.map((x) => btn(fill(S.am, { name: x.name }), () => { store.set('table:me', x.id); location.reload(); }))));
  }
  if (seats.length < 2) return panel(h('h1', null, S.wait), h('p', { class: 'ct-bigcode' }, code), h('div', { class: 'ct-buttons' }, shareButtons()), h('p', { class: 'ax-note' }, S.waitNote));
  return panel(h('h1', null, seats.map((x) => x.name).join(' & ')), h('p', null, S.startNote), error ? h('p', { class: 'ct-error' }, error) : null, btn(S.start, start, 'primary'));
}
const start = () => { const before = game.table && game.table.seed; const seed = newSeed(); send({ t: 'start', v: TABLE_VERSION, seed, first: seed % 2 }, () => (game.table ? game.table.seed : undefined) === (before ?? undefined)); lookBack = false; sel = none(); };

function resultText(s) {
  const r = summary(s);
  const names = game.seats.map((x) => x.name);
  const O = S.over;
  return [
    SITE.title + ' · rules v' + RULES.version + ' · ' + new Date(s.startedAt).toISOString().slice(0, 10),
    names.map((n, i) => n + ' ' + r.players[i].total).join(', '),
    r.minutes ? O.time + ': ' + fill(O.minutes, { n: r.minutes }) : null,
    O.first + ': ' + names[r.first], O.rounds + ': ' + r.rounds, O.droughtRounds + ': ' + r.droughtRounds,
    r.emptiedBy != null ? O.emptied + ': ' + names[r.emptiedBy] : null,
    ...r.players.flatMap((p, i) => ['', names[i] + ': ' + p.total, ...p.spells.map((x) => '- ' + (x.kind ? RULES.spells[x.kind].name : S.notSpell) + ', ' + t('cards', { n: x.size }) + ': ' + x.pts), O.cast + ': ' + p.cast, O.discards + ': ' + p.discards, O.cards + ': ' + p.cards]),
  ].filter((x) => x != null).join('\n');
}
function results(s) {
  const r = summary(s);
  const O = S.over;
  const w = winner(s);
  const copy = btn(O.copy, async () => { try { await navigator.clipboard.writeText(resultText(s)); copy.textContent = S.copied; } catch { dialog(O.copy, h('textarea', { class: 'ct-input', rows: 14, readonly: true }, resultText(s))); } }, 'primary');
  const row = (name, value) => [h('dt', null, name), h('dd', null, value)];
  return h('div', { class: 'ct-panel ct-over' },
    h('h1', null, w == null ? O.tie : w === seat() ? O.youWin : fill(O.win, { name: who(w) })),
    h('div', { class: 'ct-scores' }, r.players.map((p, i) => h('section', null, h('h2', null, who(i), ' ', h('b', null, p.total)),
      h('ul', null, p.spells.length ? p.spells.map((x) => h('li', null, h('span', null, spellName(x, x.size)), h('b', null, x.pts))) : h('li', null, O.none)),
      h('dl', null, row(O.cards, p.cards), row(O.cast, p.cast), row(O.discards, p.discards))))),
    h('h2', null, O.facts),
    h('dl', null, r.minutes ? row(O.time, fill(O.minutes, { n: r.minutes })) : null, row(O.first, who(r.first)), row(O.rounds, r.rounds), row(O.droughtRounds, r.droughtRounds), r.emptiedBy != null ? row(O.emptied, who(r.emptiedBy)) : null),
    h('div', { class: 'ct-buttons' }, copy, btn(O.look, () => { lookBack = true; paint(); }), btn(O.again, start), btn(S.do.undo, undo, 'quiet')));
}

function table(s) {
  const p = seat();
  const now = step(s);
  const live = inPlay(s);
  const track = (s.phase === 'drought' ? ['collection', 'learning'] : ['collection', 'casting', 'learning']);
  return h('div', { class: 'ct-page', dataset: { turn: live && s.turn === p ? 'mine' : null } },
    h('header', { class: 'ct-status' },
      h('div', { class: 'ct-turn' },
        h('h1', null, !live ? S.title : s.turn === p ? S.yourTurn : fill(S.theirTurn, { name: who(s.turn) })),
        live ? h('span', null, fill(S.round, { n: s.round }) + (s.phase === 'drought' ? ' · ' + S.drought : '') + (s.lastTurn ? ' · ' + S.last : '')) : null,
        live ? h('ol', { class: 'ct-track' }, track.map((k) => h('li', { 'aria-current': k === now ? 'step' : null }, S.steps[k]))) : null),
      h('p', { class: 'ct-last', 'aria-live': 'polite' }, online ? latest(s.log) : h('strong', null, S.offline)),
      h('div', { class: 'ct-tools' }, btn(S.do.undo, undo, 'quiet', { disabled: !game.undo || busy }), btn(S.do.log, showLog, 'quiet'), h('a', { class: 'ax-btn ax-btn-quiet', href: playUrl('spells'), target: '_blank', rel: 'noopener' }, S.do.spells), btn(S.do.more, showMore, 'quiet'))),
    h('div', { class: 'ct-table' }, rival(s, 1 - p), s.phase === 'binding' || live || lookBack ? shared(s, live && s.turn === p) : null, mine(s, p)),
    bar(s, p));
}

function paint() {
  const s = game.table;
  const playing = !!s && seat() >= 0;
  const at = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fk : null;
  if (!playing && at && document.activeElement.tagName === 'INPUT' && document.activeElement.value) return; // never wipe what is being typed
  if (playing) {
    const m = s.players[seat()];
    sel.hand = sel.hand.filter((id) => m.hand.includes(id));
    const sp = m.book.find((x) => x.id === sel.spell);
    if (!sp) sel.spell = null;
    sel.part = sp ? sel.part.filter((id) => sp.cards.includes(id)) : [];
    if (sel.pile && sel.pile !== 'source' && !s.array.includes(sel.pile)) sel.pile = null;
  }
  const board = playing && !(s.phase === 'over' && !lookBack);
  document.body.classList.toggle('ct-playing', board);
  put(clear(main), !code ? lobby()
    : game.version && game.version !== TABLE_VERSION ? panel(h('p', null, S.update), btn(S.reload, () => location.reload(), 'primary'))
      : !playing ? waiting() : board ? table(s) : results(s));
  if (at) { const again = main.querySelector(`[data-fk="${CSS.escape(at)}"]`); if (again) again.focus({ preventScroll: true }); }
  document.title = (playing && inPlay(s) && s.turn === seat() ? '● ' : '') + S.title + ' · ' + SITE.title;
}

/** Connect to the room in `code`. */
async function enter() {
  if (room) room.close();
  loaded = false; game = { seats: [], table: null, undo: null };
  room = await openRoom(code, {
    onMoves(moves) {
      const old = game.table;
      game = replay(moves); loaded = true;
      if (seat() >= 0) store.set('table:last', code);
      if (old && game.table && old.seed !== game.table.seed) { sel = none(); lookBack = false; }
      paint();
    },
    onOnline(yes) { if (online !== yes) { online = yes; if (loaded) paint(); } },
  });
}
async function route() {
  code = cleanCode(location.hash); error = null; sel = none();
  if (!code) { if (room) room.close(); room = null; paint(); return; }
  paint();
  try { await enter(); } catch { error = S.failed; paint(); }
}
addEventListener('hashchange', route);
route();
