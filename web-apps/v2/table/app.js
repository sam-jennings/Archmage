// SHARED CARD TABLE — the page. Draws the table that game.js replays, and turns taps into moves.
// Nothing here decides a rule: game.js says what a move does and what the rules object to.
import '../assets/js/app.js';
import { h, put, clear, store, segmented, energy, symbolUrl, cardName, url, castTier, effectRows, scoreTable, t, RULES, SITE } from '../assets/js/ui.js';
import { S } from './strings.en.js';
import { SWITCHES, TEST_RULES, rulesFor, hasRule, staying, handSizeFor, DECKS, worksAt, finalRound, turnsLeft, droughtNear, sinceTurn, pastGames, versionFor, canReplay, canSit, MAX_SEATS, NOTE_MAX, ENERGIES, groupFor, enchMaxFor, neighbours, card, readings, castEffect, spellPoints, score, lean, countersLeft, step, actor, printed, asGrown, canDrawThree, RITES, RITE_LIMIT, paysFor, riteBlock, riteSpell, canShift, inPlay, drawSize, drawsInstead, SCHISM, FORMS, fitsForm, canImprint, canDuel, duelValue, SEALS, SEAL_LIMIT, sealChoices, holdsSeal, sealsClash, sealsLost, canContinue, check, apply, replay, summary, story, QUESTIONS, winner } from './game.js';
import { LEVELS, canAskComputer, collectionAdvice, createComputer } from './computer.js';
import { toHash } from '../trials/from-table.js';
import { openRoom, newCode, newId, newSeed, cleanCode } from './net.js';
import { sendLog } from './inbox.js';

const main = document.getElementById('main');
const fill = (text, vars = {}) => (Array.isArray(text) ? text[vars.n === 1 ? 0 : 1] : text).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
const art = (id) => url('assets/art/table/' + (id.startsWith('wild') ? 'wild' : id.split('~')[0]) + '.webp');
const nameOf = (id) => cardName(card(id));
const btn = (text, onclick, kind = '', extra = {}) => h('button', { type: 'button', class: 'ax-btn' + (kind ? ' ax-btn-' + kind : ''), onclick, ...extra }, text);

const me = store.get('table:me', null) || newId();
store.set('table:me', me);
let code = cleanCode(location.hash);
/** Opened with ?designer, or after "Designer options" was pressed: this page can choose which rules on trial a table uses. The links it shares don't have it. */
let designer = new URLSearchParams(location.search).has('designer');
let room = null;
let game = { seats: [], notes: [], table: null, undo: null, fixed: null };
let moves = [];
let live = game; // the game on the table…
let viewing = null; // …while `game` may be an earlier one whose scores are open: when it started
let past = null; // the earlier games, worked out when first needed
const earlier = () => (past ||= live.deals?.length > 1 ? pastGames(moves) : []).filter((x) => mySeats().some((p) => p < x.table.players.length));
const gameAt = (g) => (live.table && live.table.startedAt === g ? live : earlier().find((x) => x.table.startedAt === g) || live);
/** Open the scores of an earlier game, or go back to the table. */
function look(g) { viewing = g; game = g == null ? live : gameAt(g); detail = false; turnsOpen = false; paint(); scrollTo(0, 0); }
const narrow = matchMedia('(max-width: 719px)'); // a phone: the hand sits just above the buttons
narrow.addEventListener('change', () => paint());
let loaded = false;
let online = false;
let busy = false;
let error = null;
let slow = false; // a move has been on its way for a moment: say so
let retry = null; // sends the move that failed again
let detail = false; // after the game: the round-by-round part is open…
let turnsOpen = false; // …and the turn-by-turn part
let draft = null; // answers being filled in, kept if the dialog is closed
let lookBack = false; // after the game: look at the table instead of the scores
const none = () => ({ hand: [], pile: null, spell: null, part: [], tithe: null, moved: [], share: null, peek: null });
let sel = none();
let setup = store.get('table:setup', { game: null, ending: SCHISM.endings[0] });
/** The seats this device plays: one, or all of them at a table opened to play alone ('id', 'id~2', 'id~3'). */
const mySeats = () => game.seats.map((x, i) => (x.id === me || x.id.startsWith(me + '~') ? i : -1)).filter((i) => i >= 0);
const solo = () => mySeats().length > 1;
/** Seats the computer plays. Any device at the table can make their moves: see drive(). */
const isBot = (p) => !!game.seats[p]?.bot;
const bots = () => game.seats.map((_, i) => i).filter(isBot);
/** One person against the computer. */
const alone = () => bots().length > 0 && game.seats.length - bots().length === 1;
/** The same, for the next deal: computer players who were sent away are still in `game.seats` until then. */
const coming = () => staying(game.seats);
const comingBots = () => coming().filter((x) => x.bot);
const aloneNext = () => comingBots().length > 0 && coming().length - comingBots().length === 1;
let view = 0; // playing alone: whose cards are showing
const seat = () => { const list = mySeats(); return list.includes(view) ? view : list[0] ?? -1; };
/** Playing alone: the seat the table is waiting for, if it's one of ours. */
function nextSeat(s) {
  const p = s.phase === 'binding' ? s.players.findIndex((x) => !x.bound) : s.phase === 'over' ? -1 : actor(s);
  return mySeats().includes(p) ? p : seat();
}
function show(p) { view = p; sel = none(); paint(); scrollTo(0, 0); }
/** The other players, in the order they play after you. */
const others = (s, p) => s.players.map((_, i) => (p + i) % s.players.length).slice(1);
/** "Ana", "Ana & Ben", or "Ana, Ben & Cy". */
const joined = (list) => (list.length > 2 ? list.slice(0, -1).join(', ') + S.and + list.at(-1) : list.join(S.and));
const names = (list) => joined(list.map(who));
const enchMax = () => enchMaxFor(game.table.players.length, game.table.rules);
const isYou = (p) => p === seat() && !solo(); // alone, everyone goes by name
const who = (p) => (isYou(p) ? S.you : (game.seats[p] || { name: '?' }).name);

// ── Moves ───────────────────────────────────────────────────────────────────────────
async function send(move, still) {
  if (busy) return false;
  busy = true; error = null;
  const wait = setTimeout(() => { slow = true; paint(); }, 500);
  try { return await room.push({ ...move, at: Date.now() }, still); } catch {
    error = S.failed; retry = async () => { if (await send(move, still)) { sel = none(); paint(); } };
    return false;
  } finally { clearTimeout(wait); slow = false; busy = false; paint(); }
}
/** Make a move: ask first if the rules object, then send it. */
async function act(move) {
  const m = { ...move, p: seat() };
  const problems = check(game.table, m);
  if (problems.length && !(await confirmBox(S.ask.title, problems.map((x) => fill(S.warn[x.k], x)), S.ask.go))) return;
  const still = () => apply(game.table, m, 0) !== game.table;
  if (await send(m, still)) { sel = none(); paint(); }
}
/** What Undo would take back to: the last move, or with the computer playing, the last one a person made. */
const undoable = () => (bots().length ? game.steps.slice(1).findLast((x) => !isBot(x.p)) : game.undo) || null;
async function undo() {
  const last = undoable();
  if (!last) return;
  if (bots().length) {
    if (!(await confirmBox(S.do.undo, [last === game.steps.at(-1) ? (isYou(last.p) ? S.undoMine : fill(S.undoAsk, { name: who(last.p) })) : isYou(last.p) ? S.computer.undo : fill(S.computer.undoTheirs, { name: who(last.p) })], S.ask.yes))) return;
    holding = true; // the computer waits, or it would move again at once
    try {
      // In one go, or another device would move for the computer in between. Again only if one of its moves was already on its way.
      const there = () => game.steps.some((x) => x.n === last.n);
      for (let tries = 0; tries < 4 && there(); tries++) { const { n } = game.undo; await send({ t: 'undo', n, ...(n > last.n ? { to: last.n } : {}), p: seat() }, () => game.undo && game.undo.n === n); if (error) break; }
    } finally { holding = false; sel = none(); paint(); drive(); }
    return;
  }
  const mine = isYou(last.p);
  if (!(await confirmBox(S.do.undo, [mine ? S.undoMine : fill(S.undoAsk, { name: who(last.p) })], S.ask.yes))) return;
  if (await send({ t: 'undo', n: last.n, p: seat() }, () => game.undo && game.undo.n === last.n)) { sel = none(); paint(); }
}

// ── The computer's moves ────────────────────────────────────────────────────────────
let holding = false; // while moves are being taken back
let driving = false;
let think = null; // asks computer-worker.js
const PACE = 900; // long enough to see each move
const STEP_IN = 2500; // how much longer each next device waits before it moves for the computer
/**
 * How many devices should move for the computer before this one. The first person at the table whose page
 * is open goes first. Nothing breaks if two devices try: only one move can have each number (see net.js).
 */
function turnToDrive() {
  const state = (id) => (id === me ? (document.visibilityState === 'visible' ? 0 : 1) : room.quiet(id) ? 2 : room.hidden(id) ? 1 : 0);
  return live.seats.filter((x) => !x.bot).map((x) => x.id).sort((a, b) => state(a) - state(b)).indexOf(me);
}
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
function startThinking() {
  const worker = new Worker(new URL('./computer-worker.js', import.meta.url), { type: 'module' });
  const asked = new Map();
  let n = 0;
  const fail = () => { for (const { no } of asked.values()) no(new Error('the computer stopped')); asked.clear(); worker.terminate(); think = null; };
  worker.onmessage = ({ data }) => { const { yes, no } = asked.get(data.id) || {}; asked.delete(data.id); if (data.error) { no?.(new Error(data.error)); fail(); } else yes?.(data.out); };
  worker.onerror = fail;
  return createComputer((numbers) => new Promise((yes, no) => { asked.set(n, { yes, no }); worker.postMessage({ id: n++, numbers }); }));
}
/** The computer seat the table is waiting for, or -1. */
function botToMove() {
  const s = live.table;
  if (!s || s.phase === 'over' || !live.seats.some((x) => x.id === me) || !canReplay(live.version)) return -1;
  const ours = (p) => !!live.seats[p]?.bot;
  return s.phase === 'binding' ? s.players.findIndex((x, p) => !x.bound && ours(p)) : ours(actor(s)) ? actor(s) : -1;
}
/** Make the computer's moves, one at a time, until it's someone else's turn. */
async function drive() {
  if (driving) return;
  driving = true;
  try {
    for (let p; !holding && room && (p = botToMove()) >= 0;) {
      const at = room;
      const { steps, level } = live;
      const top = steps.at(-1);
      const same = () => !holding && room === at && live.steps.at(-1)?.n === top.n && live.table.seed === top.s.seed;
      const ahead = turnToDrive();
      if (ahead > 0) { await pause(ahead * STEP_IN); if (!same()) continue; }
      const wait = pause(top.s.phase === 'binding' ? 0 : PACE);
      think ||= startThinking();
      const move = await think(steps, p, level || 'steady');
      await wait;
      if (!same()) continue; // something was taken back meanwhile: look again
      if (!move) break;
      await at.push({ ...move, at: Date.now() }, same);
    }
  } catch { if (room) { error = S.computer.stuck; retry = async () => { error = null; paint(); drive(); }; paint(); } } finally { driving = false; }
}

// ── Dialogs ─────────────────────────────────────────────────────────────────────────
function dialog(title, body, className = '') {
  const box = h('dialog', { class: 'ct-dialog ' + className, 'aria-label': title });
  put(box, h('h2', { tabindex: -1, autofocus: true }, title), body); // focus the title, so a long dialog opens at its top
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

/** One line of the log. `name` says how to call each seat; the copied log uses names, never "you". */
function logLine(e, name = null) {
  const call = name || who;
  const v = { ...e, who: call(e.p), card: e.card && nameOf(e.card), school: e.school && S.schools[e.school].name, rite: e.rite && S.rites[e.rite].name, target: e.target && S.rites[e.target].name, give: e.give && nameOf(e.give), seals: e.seals && e.seals.map((k) => S.seals.list[k].seal).join(', '), form: e.form && S.duels.forms[e.form].name, other: e.q != null && (!name && isYou(e.q) ? S.youObject : call(e.q)), cards: e.cards && (e.cards.map(nameOf).join(', ') || S.noCards), split: e.split && e.split.join(' + ') };
  const list = (made) => made.map((x) => (x.kind ? RULES.spells[x.kind].name + ' (' + x.size + ')' : S.notSpellLog)).join(', ');
  if (e.k === 'assist') return fill(e.card ? S.log.assist : S.log.assistSource, v);
  if (e.k === 'cast') { v.spell = list([e]); return fill(e.drew ? S.log.castDrew : S.log.cast, v); }
  if (e.made) {
    v.spell = list(e.made); v.was = e.was ? RULES.spells[e.was].name : S.notSpell; v.broke = fill(S.spells, { n: e.broke });
    if (e.k === 'unlearn') v.a = /^[AEIOU]/.test(v.was) ? 'an' : 'a';
    if (e.k === 'unlearn') v.back = t('cards', { n: e.back });
    return fill(e.k === 'unlearn' && !e.made.length ? S.log.unlearnAll : S.log[e.k], v) + (e.soon > 0 ? fill(S.log.soon, { n: e.soon }) : '') + (e.loss ? fill(S.log.loss, { n: e.loss }) : '');
  }
  return fill(e.left ? S.log.endedShort : S.log[e.k], v);
}
/** The latest move; or, when a turn has just begun, everything the other player did in theirs. */
function latest(log) {
  const last = log.at(-1);
  const marks = ['turn', 'begins', 'severance', 'rift'];
  if (!last || !['turn', 'rift'].includes(last.k)) return last ? logLine(last) : '';
  const before = log.slice(0, -1);
  const from = before.findLastIndex((e) => marks.includes(e.k));
  return before.slice(from + 1).map((e) => logLine(e)).join('. ') || logLine(last);
}
/** One player's turn as a line: "**Ben** took Void 8 · learned Conjuration (3)". */
function sinceLine({ p, moves }) {
  const name = who(p) + ' ';
  const say = moves.filter((e) => e.k !== 'drought').map((e) => { const line = logLine(e); return e.p === p && line.startsWith(name) ? line.slice(name.length) : line; });
  return h('li', null, h('b', null, who(p)), ' ' + (say.join(' · ') || S.since.nothing));
}
let recap = { at: null, open: true }; // open when your turn starts, until your first move; then a tap opens it again
/** Under the title: what the others did since your last turn, or the latest move. */
function lately(s, news) {
  if (!news || s.players.length < 2 || !news.turns.length) return h('p', { class: 'ct-last', 'aria-live': 'polite' }, latest(s.log));
  // The turn being played now has nothing to show until its first move.
  const turns = news.now || news.turns.at(-1).moves.length ? news.turns : news.turns.slice(0, -1);
  const list = turns.length ? h('ul', { class: 'ct-since' }, turns.map(sinceLine)) : null;
  if (!news.now) return h('div', { class: 'ct-last', 'aria-live': 'polite' }, list || latest(s.log));
  const moved = s.log.length > news.at + 1;
  const key = s.startedAt + ':' + news.at + ':' + moved;
  if (recap.at !== key) recap = { at: key, open: !moved };
  return h('div', { class: 'ct-last' },
    moved ? h('p', { 'aria-live': 'polite' }, latest(s.log)) : null,
    btn(S.since.title, () => { recap.open = !recap.open; paint(); }, 'quiet ct-sincebtn', { 'aria-expanded': String(recap.open), 'data-fk': 'since' }),
    recap.open ? list : null);
}
/** The Drought: a warning when it's near, a notice when it starts, then how many turns are left. */
function droughtNote(s, p, news) {
  const D = S.dry;
  const whose = isYou(p) ? D.your : fill(D.their, { name: who(p) });
  if (s.phase === 'main') { const near = droughtNear(s, p); return near ? h('p', { class: 'ct-dry', role: 'status' }, fill(D[near], { n: s.source.length, whose })) : null; }
  if (s.phase !== 'drought') return null;
  const turns = turnsLeft(s);
  const mine = turns.filter((q) => q === p).length;
  const now = s.turn === p;
  const say = [(news || sinceTurn(game.steps, p)).drought ? D.began : null];
  if (turns.length) {
    if (!solo()) say.push(!now && !mine ? D.none : now && mine === 1 ? D.lastNow : fill(now ? D.leftNow : D.left, { n: mine }));
    if (turns.length > 1 || !now || solo()) say.push(fill(D.all, { n: turns.length }));
    if (s.expansion) say.push(D.about);
  }
  return say.some(Boolean) ? h('p', { class: 'ct-dry', role: 'status', dataset: { on: say[0] ? '' : null } }, say.filter(Boolean).join(' ')) : null;
}
function showLog() {
  const lines = game.table.log.slice().reverse();
  const box = dialog(S.logTitle, [lines.length ? h('ol', { class: 'ct-log' }, lines.map((e) => h('li', { dataset: { k: e.k } }, logLine(e)))) : h('p', null, S.logEmpty), btn(S.close, () => box.close(''))]);
}
/** What a spell does, in a few words: "Draw 1", "Trade 2 for 1", "+1 counter". */
function effectOf(sp, school, words = S.effectShort) {
  if (!sp.kind) return '';
  if (sp.kind === 'enchantment') return fill(words.always, { n: castTier('enchantment', sp.cards.length).counters });
  return effectSay(castEffect(sp, school, { rules: game.table.rules }), words);
}
const effectSay = (fx, words) => fill(fx.draw && fx.take ? words.both : fx.draw ? words.draw : words.trade, { n: fx.draw, d: fx.discard, t: fx.take });
/** The effect at each size when a rule on trial changes it; otherwise the rulebook's own rows. */
function effectsNow(kind, group) {
  const { rules = [] } = game.table;
  const at = (n) => castEffect({ kind, cards: Array(n) }, null, { rules });
  const { maxSize } = RULES.spells[kind];
  if (!rules.includes('newtrade') || !at(maxSize).take) return effectRows(kind, group);
  const tiers = [];
  for (let n = RULES.limits.minSpellSize; n <= maxSize; n++) { const fx = at(n); const last = tiers.at(-1); if (last && JSON.stringify(last.fx) === JSON.stringify(fx)) last.max = n; else tiers.push({ min: n, max: n, fx }); }
  return h('dl', { class: 'ax-effect' }, tiers.map(({ fx, ...size }) => [h('dt', null, t('effect.sizes.' + (size.min === size.max ? 'exact' : size.max >= maxSize ? 'open' : 'range'), size) + ' ' + t('effect.sizeUnit')), h('dd', null, t(fx.draw ? 'effect.both' : 'effect.trade', fx))]));
}
function showSpells() {
  const group = groupFor(game.table.players.length, game.table.rules).id;
  const box = dialog(S.spellsTitle, [
    RULES.spellOrder.map((k) => {
      const spell = RULES.spells[k];
      return h('section', { class: 'ct-guide' }, h('h3', null, spell.name), h('p', null, spell.pattern + '. ', h('span', { class: 'ax-note' }, fill(S.guide[k], { n: enchMax() }))),
        h('span', { class: 'ct-share-cards', 'aria-hidden': 'true' }, spell.example.slice(0, 4).map((c) => face(c.e + '-' + String(c.v).padStart(2, '0')))), effectsNow(k, group));
    }),
    h('h3', null, S.points), scoreTable(group), btn(S.close, () => box.close(''), 'primary')]);
}
const howList = () => h('ul', null, S.how.map((x) => h('li', null, x)));
const noteWhen = (x) => (x.phase === 'over' ? S.notes.after : x.phase === 'main' || x.phase === 'drought' ? fill(S.round, { n: x.round }) + (x.phase === 'drought' ? ', ' + S.drought : '') : S.notes.before);
let noteDraft = ''; // kept if the box is closed before saving
/** Your own notes. The other player's stay out of sight until the scores. */
function showNotes() {
  const g = game.table.startedAt; // these notes belong to this game, even if the next is dealt meanwhile
  const input = h('textarea', { class: 'ct-input', id: 'ct-note', rows: 4, maxlength: NOTE_MAX });
  input.value = noteDraft;
  input.addEventListener('input', () => { noteDraft = input.value; });
  const status = h('p', { class: 'ax-note', role: 'status' });
  const list = h('div', { class: 'ct-stack' });
  const change = async (move) => { save.disabled = true; const ok = await send({ p: seat(), g, ...move }); save.disabled = false; status.textContent = ok ? '' : S.failed; if (ok) draw(); return ok; };
  const save = btn(S.notes.save, async () => {
    if (!input.value.trim()) { input.focus(); return; }
    if (await change({ t: 'note', text: input.value.trim() })) { noteDraft = ''; input.value = ''; status.textContent = S.notes.saved; }
  }, 'primary');
  const draw = () => put(clear(list), gameAt(g).notes.filter((x) => mySeats().includes(x.p)).reverse().map((x) => h('div', { class: 'ct-info' }, h('p', { class: 'ax-note' }, noteWhen(x)), h('p', { class: 'ct-note' }, x.text), btn(S.notes.remove, () => change({ t: 'unnote', n: x.n, p: x.p }), 'quiet'))));
  draw();
  const box = dialog(S.notes.title, [h('label', { class: 'ax-note', for: 'ct-note' }, S.notes.say), input, save, status, list, btn(S.close, () => box.close(''))]);
}
/** One button for each earlier game: "Game 1: Ana 75, Ben 65". */
const pastButtons = (done = () => {}) => earlier().map((x, i) => ({ x, i })).filter(({ x }) => x.table.startedAt !== viewing).reverse()
  .map(({ x, i }) => btn(fill(S.past.line, { n: i + 1, scores: summary(x.table).players.map((q, j) => x.seats[j].name + ' ' + q.total).join(', ') }), () => { done(); look(x.table.startedAt); }));
const adviceReason = (reason) => fill(S.advice[reason.k], { ...reason, spell: reason.kind && RULES.spells[reason.kind].name, energy: reason.energy && energy(reason.energy).name });
async function askForAdvice() {
  const p = seat();
  const top = game.steps.at(-1);
  if (!top || !canAskComputer(top.s, p)) return;
  const waiting = dialog(S.advice.title, h('p', { role: 'status' }, S.advice.thinking));
  const still = () => game.steps.at(-1)?.n === top.n && game.table.startedAt === top.s.startedAt && canAskComputer(game.table, p);
  try {
    think ||= startThinking();
    const hint = await collectionAdvice(think, game.steps, p);
    if (!hint || !still()) { waiting.close(''); return; }
    const recorded = await send({ t: 'assist', p, card: hint.card }, still);
    waiting.close('');
    const result = dialog(S.advice.title, [
      hint.card ? [h('p', null, h('b', null, fill(S.do.take, { card: nameOf(hint.card) }))), h('div', { class: 'ct-share-cards ct-advice-card' }, face(hint.card)), h('p', null, adviceReason(hint.reason))] : h('p', null, S.advice.source),
      recorded ? null : h('p', { class: 'ct-error' }, S.failed),
      btn(S.advice.close, () => result.close(''), 'primary'),
    ]);
  } catch {
    waiting.close('');
    const box = dialog(S.advice.title, [h('p', { class: 'ct-error' }, S.computer.stuck), btn(S.advice.close, () => box.close(''), 'primary')]);
  }
}
function showMore() {
  const s = game.table;
  const p = seat();
  const cap = (d) => { box.close(''); act({ t: 'cap', d }); };
  const box = dialog(S.more.title, [
    btn(S.do.log, () => { box.close(''); showLog(); }),
    canAskComputer(s, p) ? btn(S.advice.ask, () => { box.close(''); askForAdvice(); }, '', { disabled: busy, 'data-fk': 'advice' }) : null,
    h('details', { class: 'ct-help' }, h('summary', null, S.howTitle), howList()),
    solo() ? null : [h('p', null, fill(S.more.code, { code })), h('div', { class: 'ct-buttons' }, shareButtons())],
    s.expansion === 'schism' ? h('details', { class: 'ct-help' }, h('summary', null, S.rules[0]), h('ul', null, [...S.rules[1], S.rulesEnding[s.ending]].map((x) => h('li', null, x)))) : null,
    s.rules ? h('details', { class: 'ct-help' }, h('summary', null, S.switches.inGame), h('ul', null, ruleLines(s.rules))) : null,
    s.phase !== 'over' ? [
      h('h3', null, S.more.counters), h('p', { class: 'ax-note' }, S.more.countersNote),
      h('div', { class: 'ct-stepper' }, btn('−', () => cap(-1), '', { 'aria-label': S.more.less }), h('b', null, s.players[p].counters), btn('+', () => cap(1), '', { 'aria-label': S.more.plus })),
      s.turn === p && !s.rift && sel.hand.length && !(s.trade && s.trade.discard) ? btn(fill(S.more.discard, { n: sel.hand.length }), () => { box.close(''); act({ t: 'discard', cards: sel.hand }); }) : null,
      btn(S.more.finish, async () => { box.close(''); if (await confirmBox(S.ask.titleSoft, [S.more.finishAsk], S.ask.yes)) act({ t: 'finish' }); }),
    ] : null,
    earlier().length ? [h('h3', null, S.past.title), pastButtons(() => box.close(''))] : null,
    // The site's menu is out of the way during a game, so what it offered is here.
    h('a', { class: 'ax-btn', href: url('rules/index.html'), target: '_blank', rel: 'noopener' }, S.more.rules),
    btn(document.querySelector('.ax-theme').title, () => { document.querySelector('.ax-theme').click(); box.close(''); }),
    h('a', { class: 'ax-btn', href: url('index.html'), onclick: () => store.set('table:open', null) }, S.more.leave),
    btn(S.close, () => box.close(''), 'primary'),
  ]);
}
const schoolCard = (key, ...extra) => h('section', { class: 'ct-info' }, h('h3', null, S.schools[key].name), h('p', null, S.schools[key].talent), S.schools[key].note ? h('p', { class: 'ax-note' }, S.schools[key].note) : null, h('p', null, h('b', null, S.lean + ' '), S.schools[key].lean), extra);
function showSchools() {
  const s = game.table;
  const box = dialog(S.schoolsTitle, [s.players.map((q, i) => (q.school ? h('div', null, h('p', { class: 'ax-label' }, who(i)), schoolCard(q.school, h('p', { class: 'ax-note' }, fill(S.leanNow, { n: t('pts', { n: lean(s, i) }) })))) : null)), h('p', { class: 'ax-note' }, S.schoolsNote), btn(S.close, () => box.close(''), 'primary')]);
}
/** The eight Rites: what each does, whether it's still there, and Perform when you can. */
function showRites() {
  const s = game.table;
  const p = seat();
  const block = s.phase === 'over' ? 'riteEarly' : riteBlock(s, p);
  const box = dialog(S.ritesTitle, [
    h('p', { class: 'ax-note' }, block ? fill(S.riteWhy[block] || S.warn[block], {}) : fill(S.riteLeft, { n: RITE_LIMIT - s.players[p].rites.length })),
    Object.keys(RITES).map((key) => {
      const done = s.rites[key];
      const R = S.rites[key];
      return h('section', { class: 'ct-info', dataset: { done: done ? '' : null } }, h('h3', null, R.name), h('p', null, h('b', null, S.riteCost + ' '), R.cost), h('p', null, R.effect),
        done ? h('p', { class: 'ax-note' }, fill(done.silenced ? S.riteSilenced : S.riteDone, { who: who(done.p) })) : !block ? btn(fill(S.ritePerform, { rite: R.name }), () => { box.close(''); performRite(key); }) : null);
    }),
    btn(S.close, () => box.close(''), 'primary')]);
}
function performRite(key) {
  const s = game.table;
  const me = s.players[seat()];
  const R = RITES[key];
  const W = S.rites[key];
  let paid = R.all ? me.hand.slice() : [];
  let spell = null; let target = null; let one = null; let by = null;
  const body = h('div', { class: 'ct-stack' });
  const box = dialog(W.name, body);
  const tapCards = (ids, on, tap) => h('div', { class: 'ct-hand' }, sorted(ids).map((id) => face(id, { on: on(id), onclick: () => { tap(id); draw(); } })));
  const draw = () => {
    clear(body);
    const books = R.spell ? me.book.filter((sp) => riteSpell(key, sp)) : [];
    const targets = Object.keys(RITES).filter((k) => k !== 'silence' && !s.rites[k]);
    const move = { t: 'rite', rite: key, cards: paid, spell, target, card: one, by };
    const ready = paysFor(key, paid, me.hand) && (!R.spell || spell) && (key !== 'silence' || target) && (key !== 'transposition' || (one && by));
    put(body, h('p', null, h('b', null, S.riteCost + ' '), W.cost), h('p', null, W.effect),
      R.all ? h('p', { class: 'ax-note' }, fill(S.riteAll, { n: me.hand.length })) : R.cost ? [h('p', { class: 'ax-label' }, fill(S.ritePay, { n: paid.length, of: R.cost })), me.hand.length ? tapCards(me.hand, (id) => paid.includes(id), (id) => { paid = toggle(paid, id); if (one === id) { one = null; by = null; } }) : h('p', null, S.handEmpty)] : null,
      R.spell ? [h('p', { class: 'ax-label' }, S.riteSpell), books.length ? books.map((sp) => h('button', { type: 'button', class: 'ct-pickspell', 'aria-pressed': String(spell === sp.id), onclick: () => { spell = sp.id; draw(); } }, spellView(sp))) : h('p', null, S.riteNoSpell)] : null,
      key === 'silence' ? [h('p', { class: 'ax-label' }, S.riteTarget), h('div', { class: 'ct-buttons' }, targets.map((k) => btn(S.rites[k].name, () => { target = k; draw(); }, '', { 'aria-pressed': String(target === k) })))] : null,
      key === 'transposition' ? [h('p', { class: 'ax-label' }, S.riteShift), tapCards(me.hand.filter((id) => !paid.includes(id) && (canShift(id, 1) || canShift(id, -1))), (id) => one === id, (id) => { one = id; by = null; }),
        one ? h('div', { class: 'ct-buttons' }, [-1, 1].filter((d) => canShift(one, d)).map((d) => btn(fill(S.riteBecome, { n: card(one).v + d }), () => { by = d; draw(); }, '', { 'aria-pressed': String(by === d) }))) : null] : null,
      h('div', { class: 'ct-buttons' }, btn(S.ask.back, () => box.close('')), btn(S.riteGo, () => { box.close(''); act(move); }, 'primary', { disabled: !ready })));
  };
  draw();
}
/** Trade a card for one in the Array: the Menders, or Displace in a duel. */
function showSwap(from, words, go, to = game.table.array.filter(Boolean), toWords = S.swap.take, title = S.swap.title) {
  let give = from.length === 1 ? from[0] : null; let take = null;
  const body = h('div', { class: 'ct-stack' });
  const box = dialog(title, body);
  const row = (ids, on, tap) => h('div', { class: 'ct-hand' }, ids.map((id) => face(id, { on: on === id, onclick: () => { tap(id); draw(); } })));
  const draw = () => put(clear(body), h('p', { class: 'ax-label' }, words), row(sorted(from), give, (id) => { give = id; }), h('p', { class: 'ax-label' }, toWords), row(to, take, (id) => { take = id; }),
    h('div', { class: 'ct-buttons' }, btn(S.ask.back, () => box.close('')), btn(S.swap.go, () => { box.close(''); go({ give, take }); }, 'primary', { disabled: !give || !take })));
  draw();
}
const formTitle = (f) => [h('img', { class: 'ct-symbol', src: symbolUrl(FORMS[f]), alt: '', width: 18, height: 18 }), ' ' + fill(S.duels.formOf, { form: S.duels.forms[f].name, energy: energy(FORMS[f]).name })];
const formLines = (f) => h('dl', { class: 'ct-outcomes' }, S.duels.results.map((r, i) => [h('dt', null, r), h('dd', null, S.duels.forms[f].does[i])]));
function showDuels() {
  const D = S.duels;
  const n = game.table.players.length;
  const box = dialog(S.setup.duels, [h('ul', null, [...D.rules, n > 3 ? D.besideRule : null, groupFor(n).deck === 'echo' ? D.echoRule : null, n > 2 ? D.spoilsThree : D.spoilsTwo, n > 2 ? D.wardedRule : null].filter(Boolean).map((x) => h('li', null, x))),
    Object.keys(FORMS).map((f) => h('section', { class: 'ct-info' }, h('h3', null, formTitle(f)), formLines(f))),
    h('h3', null, D.imprints), h('p', null, D.imprintRule), btn(S.close, () => box.close(''), 'primary')]);
}
/** Start a duel: who, which form, which card, and for Imprint which spell. */
function showDuel() {
  const s = game.table;
  const p = seat();
  const D = S.duels;
  const targets = others(s, p).filter((i) => neighbours(s, p).includes(i));
  const free = targets.filter((i) => !s.players[i].warded);
  let target = free.length === 1 ? free[0] : null; let form = null; let one = null; let spell = null;
  const body = h('div', { class: 'ct-stack' });
  const box = dialog(D.title, body);
  const draw = () => {
    const spells = target == null ? [] : s.players[target].book.filter(canImprint);
    const bluff = form && one && !fitsForm(one, form);
    const ready = target != null && form && one && (form !== 'imprint' || spell);
    put(clear(body),
      targets.length > 1 ? [h('p', { class: 'ax-label' }, D.whom), h('div', { class: 'ct-buttons' }, targets.map((i) => btn(who(i) + (s.players[i].warded ? ' (' + D.warded + ')' : ''), () => { target = i; spell = null; draw(); }, '', { 'aria-pressed': String(target === i), disabled: s.players[i].warded })))] : null,
      h('p', { class: 'ax-label' }, D.which), h('div', { class: 'ct-forms' }, Object.keys(FORMS).map((f) => btn(formTitle(f), () => { form = f; draw(); }, '', { 'aria-pressed': String(form === f) }))),
      form ? formLines(form) : null,
      form === 'imprint' && target != null ? [h('p', { class: 'ax-label' }, fill(D.whichSpell, { name: who(target) })), spells.length ? spells.map((sp) => h('button', { type: 'button', class: 'ct-pickspell', 'aria-pressed': String(spell === sp.id), onclick: () => { spell = sp.id; draw(); } }, spellView(sp))) : h('p', null, D.noSpell)] : null,
      h('p', { class: 'ax-label' }, D.card), h('div', { class: 'ct-hand' }, sorted(s.players[p].hand).map((id) => face(id, { on: one === id, fits: form && fitsForm(id, form), onclick: () => { one = id; draw(); } }))),
      h('p', { class: 'ax-note', role: 'status' }, bluff ? D.bluff : one && duelValue(one) !== card(one).v ? fill(D.wild, { n: duelValue(one) }) : D.cardNote),
      h('div', { class: 'ct-buttons' }, btn(S.ask.back, () => box.close('')), btn(D.go, () => { box.close(''); act({ t: 'duel', target, form, card: one, spell }); }, 'primary', { disabled: !ready })));
  };
  draw();
}
/** The two cards of this turn's duel. A card stays face down for the others until both are in. */
function duelView(s, p) {
  const d = s.duel;
  const D = S.duels;
  const hidden = () => h('span', { class: 'ct-card ct-back', role: 'img', 'aria-label': S.faceDown }, h('img', { src: url('assets/art/table/back.webp'), alt: '', width: 240, height: 341 }));
  const side = (i, id, won) => h('div', { class: 'ct-side', dataset: { won: won ? '' : null } }, h('span', { class: 'ct-pile-name' }, who(i)), id ? (d.result || i === p ? face(id) : hidden()) : h('span', { class: 'ct-card ct-none' }), h('span', { class: 'ct-pile-n' }, won ? D.won : d.result && !id ? D.yielded : ''));
  return h('section', { class: 'ct-rift ct-duel', 'aria-label': D.title }, side(d.a, d.strike, d.result === 'strike'),
    h('div', { class: 'ct-duel-form' }, h('b', null, formTitle(d.form)), h('p', null, d.result === 'fizzle' ? D.fizzle : d.result ? D.forms[d.form].does[{ yield: 0, strike: 1, parry: 2 }[d.result]] : d.spell ? fill(D.onSpell, { spell: spellNamed(s, d) }) : D.waiting)),
    side(d.d, d.guard, d.result === 'parry'));
}
const spellNamed = (s, d) => { const sp = s.players[d.d].book.find((x) => x.id === d.spell); return sp ? spellName(sp, sp.cards.length) : ''; };
/** Pick one card from a few. */
function pickCard(title, ids, words, goWords, go) {
  let one = null;
  const body = h('div', { class: 'ct-stack' });
  const box = dialog(title, body);
  const draw = () => put(clear(body), h('p', null, words), h('div', { class: 'ct-hand' }, ids.map((id) => face(id, { on: one === id, onclick: () => { one = id; draw(); } }))),
    h('div', { class: 'ct-buttons' }, btn(S.ask.back, () => box.close('')), btn(goWords, () => { box.close(''); go(one); }, 'primary', { disabled: !one })));
  draw();
}
const sealName = (key) => S.seals.list[key].seal;
/** The six Rituals: what each needs, what its Seal does, and who holds it. */
function showRituals() {
  const s = game.table;
  const p = seat();
  const now = sealChoices(s, p).map((x) => x.key);
  const W = S.seals;
  const box = dialog(W.title, [h('ul', null, W.rules.map((x) => h('li', null, x))),
    [true, false].map((outer) => [h('h3', null, outer ? W.outer : W.inner), Object.keys(SEALS).filter((k) => !!SEALS[k].outer === outer).map((key) => {
      const holders = s.players.map((_, i) => i).filter((i) => holdsSeal(s, i, key));
      const gone = outer && s.phase === 'drought';
      return h('section', { class: 'ct-info', dataset: { done: gone ? '' : null } }, h('h3', null, W.list[key].ritual), h('p', null, h('b', null, W.need + ' '), W.list[key].need), h('p', null, h('b', null, W.list[key].seal + ': '), W.list[key].does),
        h('p', { class: 'ax-note' }, gone ? W.stopped : [holders.length ? fill(W.heldBy, { name: names(holders) }) + ' ' : '', !holders.includes(p) && s.phase !== 'binding' ? (now.includes(key) ? W.met : W.notMet) : ''])); })]),
    btn(S.close, () => box.close(''), 'primary')]);
}
/** At the end of a turn: choose up to two Seals. Resolves to the choice, or null for "go back". */
async function chooseSeals() {
  const s = game.table;
  const p = seat();
  const { book, seals } = s.players[p];
  const choices = sealChoices(s, p);
  if (!choices.length || s.lastTurn) return [];
  const W = S.seals;
  const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
  let picked = seals.filter((x) => choices.some((c) => c.key === x.key)).map((x) => ({ key: x.key, spells: x.spells }));
  const body = h('div', { class: 'ct-stack' });
  const box = dialog(W.setTitle, body);
  const draw = () => put(clear(body), h('p', null, fill(W.setSay, { n: SEAL_LIMIT })),
    choices.map(({ key, sets }) => h('section', { class: 'ct-info' }, h('h3', null, W.list[key].seal), h('p', null, W.list[key].does),
      sets.map((set) => {
        const on = picked.some((x) => x.key === key && same(x.spells, set));
        const others = picked.filter((x) => x.key !== key);
        const clash = !on && sealsClash([...others, { spells: set }]);
        const full = !on && others.length >= SEAL_LIMIT;
        return [h('button', { type: 'button', class: 'ct-pickspell', disabled: clash || full, 'aria-pressed': String(on), onclick: () => { picked = on ? others : [...others, { key, spells: set }]; draw(); } },
          set.map((id) => book.find((sp) => sp.id === id)).map((sp) => h('span', { class: 'ct-setspell' }, spellView(sp, null, true)))), clash ? h('p', { class: 'ax-note' }, W.clash) : null];
      }))),
    h('div', { class: 'ct-buttons' }, btn(S.ask.back, () => box.close('')), btn(picked.length ? S.do.end : W.endNone, () => box.close('go'), 'primary')));
  draw();
  return (await answer(box)) === 'go' ? picked : null;
}
async function endTurn() {
  if (game.table.expansion !== 'seals') return act({ t: 'end' });
  const seals = await chooseSeals();
  return seals && act({ t: 'end', seals });
}
async function showReshape(startWith) {
  const book = game.table.players[seat()].book;
  let broken = [startWith];
  let groups = null;
  let picked = [];
  let traded = null; // Magnitude: { give, take }
  const body = h('div', { class: 'ct-stack' });
  const box = dialog(S.reshape.title, body);
  const draw = () => {
    clear(body);
    if (!groups) {
      put(body, h('p', null, S.reshape.pick), book.map((sp) => h('button', { type: 'button', class: 'ct-pickspell', 'aria-pressed': String(broken.includes(sp.id)), onclick: () => { broken = broken.includes(sp.id) ? broken.filter((x) => x !== sp.id) : [...broken, sp.id]; draw(); } }, spellView(sp))),
        h('div', { class: 'ct-buttons' }, btn(S.ask.back, () => box.close('')), btn(S.reshape.next, () => { groups = []; draw(); }, 'primary', { disabled: !broken.length })));
      return;
    }
    const freed = book.filter((sp) => broken.includes(sp.id)).flatMap((sp) => sp.cards).filter((id) => !traded || id !== traded.give).concat(traded ? [traded.take] : []);
    const left = freed.filter((id) => !groups.some((g) => g.cards.includes(id)));
    const list = readings(picked, null, enchMax());
    const { hand } = game.table.players[seat()];
    // Until every card is placed, count only the new spells made so far.
    const total = score(game.table, seat());
    const made = [...groups, ...(list[0] ? [{ kind: list[0].kind, cards: picked }] : [])].reduce((sum, g) => sum + spellPoints(g), 0);
    const change = groups.length || list.length ? changeLine(total, total - book.filter((sp) => broken.includes(sp.id)).reduce((sum, sp) => sum + spellPoints(sp), 0) + made) : null;
    const canTrade = !traded && !groups.length && hand.length && holdsSeal(game.table, seat(), 'magnitude');
    put(body, h('p', null, S.reshape.sort),
      canTrade ? btn(S.seals.magnitude, () => showSwap(sorted(freed), S.seals.magnitudeGive, (x) => { traded = x; picked = []; draw(); }, sorted(hand), S.seals.magnitudeTake, sealName('magnitude'))) : traded ? h('p', { class: 'ax-note' }, fill(S.seals.magnitudeDone, { give: nameOf(traded.give), take: nameOf(traded.take) })) : null,
      groups.map((g, i) => h('div', { class: 'ct-group' }, spellView({ ...g, id: 'g' + i }), btn(S.reshape.drop, () => { groups.splice(i, 1); draw(); }, 'quiet'))),
      left.length ? [h('p', { class: 'ax-label' }, fill(S.reshape.left, { n: left.length })), h('div', { class: 'ct-hand' }, sorted(left).map((id) => face(id, { on: picked.includes(id), onclick: () => { picked = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]; draw(); } })))] : null,
      change ? h('p', { role: 'status' }, change) : null,
      h('div', { class: 'ct-buttons' }, btn(S.ask.back, () => { if (groups.length || picked.length || traded) { groups = []; picked = []; traded = null; } else groups = null; draw(); }),
        left.length
          ? btn(list.length ? fill(S.reshape.make, { spell: spellShort(list[0], picked.length) }) : S.reshape.makeNone, async () => { const r = await choose(list, picked.length); if (!r) return; groups.push({ cards: picked, kind: r.kind, as: r.as, lo: r.lo, pick: pickOf(r) }); picked = []; draw(); }, 'primary', { disabled: !list.length })
          : btn(S.reshape.done, () => { box.close(''); act({ t: 'reshape', spells: broken, groups: groups.map((g) => ({ cards: g.cards, pick: g.pick })), ...(traded ? { swap: traded } : {}) }); }, 'primary')));
  };
  draw();
}

// ── Drawing: cards and zones ────────────────────────────────────────────────────────
/** A card. Covered cards show number + symbol; fully visible ones show number + emblem. Never both. */
function face(id, { covered, on, fresh, fits, onclick, as, fk } = {}) {
  const c = card(id);
  const label = nameOf(id) + (as != null ? ' ' + fill(S.wildAs, { v: as }) : '') + (fits ? ', ' + S.fits : '') + (id !== printed(id) ? ', ' + fill(S.shifted, { v: card(printed(id)).v }) : '');
  return h(onclick ? 'button' : 'span', { type: onclick ? 'button' : null, class: 'ct-card', role: onclick ? null : 'img', 'aria-label': label, 'aria-pressed': onclick ? String(!!on) : null, onclick, dataset: { e: c.e, fresh: fresh ? '' : null, fits: fits ? '' : null, shift: id !== printed(id) ? '' : null, fk: onclick ? fk || id : null } },
    covered ? null : h('img', { class: 'ct-emblem', src: art(id), alt: '', width: 240, height: 341, decoding: 'async' }),
    h('span', { class: 'ct-corner' }, h('b', null, as != null ? as : c.v), covered ? h('img', { src: symbolUrl(c.e), alt: '', width: 16, height: 16 }) : null));
}
const spellView = (sp, extra, brief, effect) => [
  h('span', { class: 'ct-fan', dataset: { long: sp.cards.length > 10 ? '' : null } }, sp.cards.map((id, i) => face(id, { covered: i < sp.cards.length - 1, as: sp.as[id] })), extra),
  h('span', { class: 'ct-spell-name' }, sp.kind ? RULES.spells[sp.kind][brief ? 'short' : 'name'] : S.notSpell, sp.sealed ? ' (' + S.sealed + ')' : ''),
  h('span', { class: 'ct-spell-does' }, h('b', null, t('pts', { n: spellPoints(sp) })), effect ? h('span', null, effect) : null),
];
const token = (kind) => h('img', { class: 'ct-token', src: url('assets/art/table/counter.webp'), alt: '', width: 96, height: 96, dataset: { kind } });
const label = (text, ...extra) => h('div', { class: 'ct-label' }, h('span', null, text), extra);
let sortBy = store.get('table:sort', 'energy');
function sorted(ids) {
  const e = (id) => (card(id).e === 'wild' ? 9 : ENERGIES.indexOf(card(id).e));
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
let pointsOpen = false;
let pointsMoved = false; // it slides in once, not every time the table is drawn again
function showPoints(yes) { pointsOpen = yes; pointsMoved = yes; paint(); pointsMoved = false; main.querySelector(yes ? '.ct-pane h2' : '.ct-pointstab')?.focus({ preventScroll: true }); }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pointsOpen && !document.querySelector('dialog[open]')) showPoints(false); });
/** The tab at the side of the table, and the panel it pulls out: what each type of spell scores at each size. */
const pointsTab = () => btn(S.pointsPane.tab, () => showPoints(!pointsOpen), 'quiet ct-pointstab', { 'aria-expanded': String(pointsOpen), 'data-fk': 'points' });
const pointsPane = (s) => (pointsOpen ? [h('div', { class: 'ct-scrim', onclick: () => showPoints(false) }),
  h('aside', { class: 'ct-pane', 'aria-label': S.pointsPane.title, dataset: { slide: pointsMoved ? '' : null } },
    h('header', null, h('h2', { tabindex: -1 }, S.pointsPane.title), btn('×', () => showPoints(false), 'quiet', { 'aria-label': S.pointsPane.close, 'data-fk': 'points-close' })),
    scoreTable(groupFor(s.players.length, s.rules).id))] : null);
let hints = store.get('table:hints', false); // marks cards in the Array that fit what you have picked
function shared(s, mine, p) {
  const next = mine && !sel.pile && !sel.hand.length && !sel.spell; // show where to tap
  const collect = next && step(s) === 'collection';
  const glow = (yes) => ({ go: yes ? '' : null });
  if (s.released) return h('section', { class: 'ct-shared ct-shared-dry', dataset: glow(collect), 'aria-label': S.released }, pile('source', S.released, s.released.length, null, mine));
  const fits = hints && inPlay(s) ? fitting(s, p, s.array.filter(Boolean)) : [];
  const slot = (id) => (id
    ? face(id, { fits: fits.includes(id), fk: 'array-' + id, on: sel.pile === id, onclick: mine ? () => { sel = { ...none(), pile: sel.pile === id ? null : id }; paint(); } : null })
    : h('span', { class: 'ct-card ct-none' }));
  // The frame holds what you can collect from. The Reserve stands outside it.
  return h('div', { class: 'ct-supply' }, h('section', { class: 'ct-shared', dataset: { ...glow(collect), array: next && s.trade && !s.trade.discard ? '' : null }, 'aria-label': S.array },
    pile('source', S.source, s.source.length, null, mine),
    h('div', { class: 'ct-array' }, h('span', { class: 'ct-pile-name' }, S.array), h('div', { class: 'ct-array-cards' }, s.array.map(slot)))),
    h('div', { class: 'ct-aside' }, pile('reserve', S.reserve, s.reserve.length, s.reserve[0], false)));
}
const schoolBadge = (s, p) => (s.players[p].school ? h('button', { type: 'button', class: 'ct-badge', onclick: showSchools }, S.schools[s.players[p].school].short) : null);
/** Cards someone has been shown and must choose from. Only that player sees them. */
function peekView(s, p) {
  const k = s.peek;
  if (k.p !== p || !k.cards.length) return null;
  return h('section', { class: 'ct-rift', 'aria-label': S.peek[k.kind].title }, h('div', { class: 'ct-pile-name' }, S.peek[k.kind].title),
    h('div', { class: 'ct-share-cards' }, (k.kind === 'aside' ? sorted(k.cards) : k.cards).map((id) => face(id, { fk: 'peek-' + id, on: sel.peek === id, onclick: () => { sel = { ...none(), peek: sel.peek === id ? null : id }; paint(); } }))));
}
function peekBar(s, p, out) {
  const k = s.peek;
  const P = S.peek[k.kind];
  if (k.p !== p) return out(fill(P.theirs, { name: who(k.p) }));
  const [held] = sel.hand;
  if (k.kind === 'guard') {
    const v = { name: who(s.duel.a), form: S.duels.forms[s.duel.form].name };
    return out(fill(s.players[p].hand.length ? P.say : P.noCards, v), held ? btn(fill(P.go, { card: nameOf(held) }), () => act({ t: 'choose', card: held }), 'primary') : null, btn(P.pass, () => act({ t: 'choose', card: null })));
  }
  if (k.kind === 'toss') return out(k.imprint ? P.imprint : P.say, held ? btn(fill(P.go, { card: nameOf(held) }), () => act({ t: 'choose', card: held }), 'primary') : null);
  if (k.kind === 'displace') return out(fill(P.say, { n: k.left }), btn(S.do.swap, () => showSwap(s.players[p].hand, P.give, (x) => act({ t: 'choose', ...x })), 'primary'), btn(P.pass, () => act({ t: 'choose', give: null })));
  if (k.kind === 'mark') {
    const sp = s.players[p].book.find((x) => x.id === sel.spell && canImprint(x));
    return out(P.say, sp ? btn(fill(P.go, { spell: spellName(sp, sp.cards.length) }), () => act({ t: 'choose', spell: sp.id }), 'primary') : null, btn(P.pass, () => act({ t: 'choose', spell: null })));
  }
  if (k.kind === 'dusk') {
    const [id] = sel.hand;
    return out(P.say, id ? btn(fill(P.go, { card: nameOf(id) }), () => act({ t: 'choose', card: id }), 'primary') : null, btn(P.pass, () => act({ t: 'choose', card: null })));
  }
  const id = k.kind === 'flame' ? k.cards[0] : sel.peek;
  if (!id) return out(P.say);
  const rest = k.cards.filter((x) => x !== id);
  const v = { card: nameOf(id), other: rest[0] && nameOf(rest[0]) };
  if (k.kind === 'flame') return out(fill(P.then, v), btn(P.top, () => act({ t: 'choose', card: id }), 'primary'), btn(P.bottom, () => act({ t: 'choose', card: id, bottom: true }), 'primary'));
  if (k.kind === 'archive') return out(fill(P.then, v), btn(P.top, () => act({ t: 'choose', card: id }), 'primary'), btn(P.bottom, () => act({ t: 'choose', card: id, bottom: true }), 'primary'));
  if (k.kind === 'song' && rest.length > 1) return out(fill(P.then, v), rest.map((x) => btn(nameOf(x), () => act({ t: 'choose', card: id, rest: [x, ...rest.filter((y) => y !== x)] }), 'primary')));
  return out(P.say, btn(fill(P.go, v), () => act({ t: 'choose', card: id }), 'primary'));
}
function market(s, p) {
  const mineToDo = s.turn === p;
  return h('div', { class: 'ct-stack' }, s.players.map((q, i) => (q.school ? h('p', null, fill(S.schoolPicked, { who: who(i), school: S.schools[q.school].name })) : null)),
    s.market.map((key) => schoolCard(key, mineToDo ? btn(fill(S.schoolPick, { school: S.schools[key].name }), () => act({ t: 'school', school: key })) : null)));
}
/** Whose Imprints are on this spell. */
const marks = (s, q, sp) => [...s.players[q].seals.filter((x) => x.spells.includes(sp.id)).map((x) => h('span', { class: 'ct-mark', dataset: { seal: '' } }, S.seals.list[x.key].short)), ...s.imprints.filter((x) => x.q === q && x.spell === sp.id).map((x) => h('span', { class: 'ct-mark' }, isYou(x.p) ? S.duels.yourMark : fill(S.duels.mark, { name: who(x.p) })))];
const badge = (s, p) => (isBot(p) && game.level ? h('span', { class: 'ct-badge' }, S.computer.levels[game.level][0]) : null) || schoolBadge(s, p) || (s.players[p].warded && s.players.length > 2 ? h('span', { class: 'ct-badge' }, S.duels.warded) : null) || (s.severance === p ? h('span', { class: 'ct-badge' }, S.severance) : null);
/** The Schism: the cards on offer. The splitter sets one aside, then moves cards between two shares. */
function rift(s, p) {
  const r = s.rift;
  const mineToDo = s.turn === p;
  const splitting = !r.shares && mineToDo;
  const row = (ids, onclick) => h('div', { class: 'ct-share-cards' }, ids.length ? sorted(ids).map((id) => face(id, { fk: 'rift-' + id, onclick: onclick && (() => { onclick(id); paint(); }) })) : h('span', { class: 'ct-card ct-none' }));
  const wrap = (...body) => h('section', { class: 'ct-rift', 'aria-label': S.rift }, h('div', { class: 'ct-pile-name' }, S.rift), body);
  if (r.shares) {
    return wrap(h('div', { class: 'ct-shares' }, r.shares.map((ids, i) => h(mineToDo ? 'button' : 'div', {
      type: mineToDo ? 'button' : null, class: 'ct-share', 'aria-pressed': mineToDo ? String(sel.share === i) : null, dataset: { fk: 'share-' + i },
      'aria-label': fill(S.share_, { n: i + 1 }) + ': ' + (ids.map(nameOf).join(', ') || S.noCards),
      onclick: mineToDo ? () => { sel = { ...none(), share: sel.share === i ? null : i }; paint(); } : null,
    }, h('span', { class: 'ct-pile-name' }, fill(S.share_, { n: i + 1 })), row(ids)))));
  }
  if (!splitting) return wrap(row(r.cards));
  if (r.tithe && !sel.tithe) return wrap(row(r.cards, (id) => { sel = { ...none(), tithe: id }; }));
  const [one, two] = split(r);
  const box = (name, ids, onclick) => h('div', { class: 'ct-share' }, h('span', { class: 'ct-pile-name' }, name), row(ids, onclick));
  const move = (id) => { sel.moved = toggle(sel.moved, id); };
  return wrap(h('div', { class: 'ct-shares' }, r.tithe ? box(S.tithe, [sel.tithe], () => { sel = none(); }) : null, box(fill(S.share_, { n: 1 }), one, move), box(fill(S.share_, { n: 2 }), two, move)));
}
const split = (r) => { const left = r.cards.filter((id) => id !== sel.tithe); return [left.filter((id) => !sel.moved.includes(id)), left.filter((id) => sel.moved.includes(id))]; };
/** With three or more opponents a phone shows one line each; a tap opens that Spellbook. */
let openBooks = [];
function rival(s, p, news) {
  const tag = (sp) => (news?.spells[sp.id] ? h('span', { class: 'ct-mark', dataset: { news: '' } }, S.since[news.spells[sp.id]]) : null);
  const r = s.players[p];
  const many = s.players.length > 3;
  const isOpen = openBooks.includes(p);
  const fresh = many && !isOpen && r.book.some((sp) => news?.spells[sp.id]);
  const on = s.turn === p ? s.casts : [];
  return h('section', { class: 'ct-rival', dataset: { on: s.players.length > 2 && inPlay(s) && actor(s) === p ? '' : null, open: isOpen ? '' : null } },
    many ? h('button', { type: 'button', class: 'ct-fold', 'aria-expanded': String(isOpen), 'aria-label': fill(S.openBook, { name: who(p) }), dataset: { fk: 'book-' + p }, onclick: () => { openBooks = toggle(openBooks, p); paint(); } }) : null,
    label(who(p), fresh ? h('span', { class: 'ct-news', role: 'img', 'aria-label': S.since.rival }) : null, badge(s, p), h('span', null, fill(S.theirHand, { n: r.hand.length })), h('span', null, t('counters', { n: r.counters }) + (r.soon ? ' (' + fill(S.soon, { n: r.soon }) + ')' : '')), h('b', null, t('pts', { n: score(s, p) }))),
    h('div', { class: 'ct-book' }, r.book.length ? r.book.map((sp) => h('div', { class: 'ct-spell' }, spellView(sp, on.includes(sp.id) ? token('on') : null, true, tag(sp)), marks(s, p, sp))) : h('p', { class: 'ct-empty' }, S.theirBook)));
}
/** Cards (your hand, unless others are given) that would make a spell with what is picked now. Silent until something is picked. */
function fitting(s, p, from = s.players[p].hand) {
  const m = s.players[p];
  const sp = m.book.find((x) => x.id === sel.spell);
  if (sel.part.length || (!sp && sel.hand.length < RULES.limits.minSpellSize - 1)) return [];
  const base = [...(sp ? sp.cards : []), ...sel.hand];
  return from.filter((id) => !sel.hand.includes(id) && readings([...base, id], sp ? asGrown(sp, m.school) : null, enchMax()).length);
}
function mine(s, p) {
  const m = s.players[p];
  const live = inPlay(s);
  const on = s.turn === p ? s.casts : [];
  const free = countersLeft(s, p);
  const tapHand = (id) => { sel = s.phase === 'binding' || (s.peek && s.peek.p === p) ? { ...none(), hand: sel.hand.includes(id) ? [] : [id] } : { ...sel, pile: null, part: holdsSeal(s, p, 'note') ? sel.part.slice(0, 1) : [], hand: toggle(sel.hand, id) }; paint(); };
  const fits = live ? fitting(s, p) : [];
  // Nothing is cast in the Drought, so only Enchantments still do anything there.
  const does = (sp) => (s.phase === 'main' || sp.kind === 'enchantment' ? effectOf(sp, m.school) : '');
  const castable = (sp) => s.turn === p && step(s) === 'casting' && !s.trade && !s.peek && sp.kind && sp.kind !== 'enchantment' && !check(s, { t: 'cast', p, spell: sp.id }).length;
  const canTap = live || (s.phase === 'binding' && !m.bound);
  return [
    h('section', { class: 'ct-mine' }, live ? pointsTab() : null,
      label(S.book, badge(s, p), h('b', null, t('pts', { n: score(s, p) }))),
      h('div', { class: 'ct-book' }, m.book.length ? m.book.map((sp) => h(live ? 'button' : 'div', {
        type: live ? 'button' : null, class: 'ct-spell', 'data-ready': castable(sp) ? '' : null, 'aria-pressed': live ? String(sel.spell === sp.id) : null, dataset: { fk: sp.id },
        'aria-label': live ? spellName(sp, sp.cards.length) + ', ' + t('pts', { n: spellPoints(sp) }) + (does(sp) ? ', ' + does(sp) : '') + (on.includes(sp.id) ? ', ' + S.counterOn : '') : null,
        onclick: live ? () => { sel = { ...sel, pile: null, part: [], spell: sel.spell === sp.id ? null : sp.id }; paint(); } : null,
      }, spellView(sp, on.includes(sp.id) ? token('on') : null, false, (castable(sp) ? S.canCast + ' ' : '') + does(sp)), marks(s, p, sp))) : h('p', { class: 'ct-empty' }, S.bookEmpty))),
    h('section', { class: 'ct-seat' },
      label(S.hand,
        btn(S.sort[sortBy], () => { sortBy = sortBy === 'energy' ? 'value' : 'energy'; store.set('table:sort', sortBy); paint(); }, 'quiet ct-sort', { 'aria-label': S.sortLabel + ': ' + S.sort[sortBy], 'data-fk': 'sort' }),
        h('span', { class: 'ct-pool', role: 'img', 'aria-label': fill(S.counters, { free, all: m.counters }) + (m.soon ? ', ' + fill(S.soon, { n: m.soon }) : '') }, h('span', null, S.countersLabel),
          Array.from({ length: Math.max(0, free) }, () => token('free')), Array.from({ length: Math.max(0, m.counters - Math.max(0, free)) }, () => token('used')), m.soon ? h('span', { class: 'ct-soon' }, fill(S.soon, { n: m.soon })) : null)),
      m.hand.length ? h('div', { class: 'ct-hand' }, sorted(m.hand).map((id) => face(id, { covered: narrow.matches, on: sel.hand.includes(id), fits: fits.includes(id), fresh: s.fresh.includes(id), onclick: canTap ? () => tapHand(id) : null }))) : h('p', { class: 'ct-empty' }, S.handEmpty)),
  ];
}

// ── The bar at the bottom: what you can do with what you have picked ─────────────────
const tray = (spell, words, tap) => h('div', { class: 'ct-tray' }, h('p', { class: 'ct-say' }, words), h('div', { class: 'ct-tray-cards' }, spell.cards.map((id) => face(id, { fk: 'tray-' + id, covered: narrow.matches, as: spell.as[id], on: sel.part.includes(id), onclick: () => { tap(id); paint(); } }))));
/** What this learning move would do to the player's score: "Your score: +7, 15 to 22". Works while planning in someone else's turn too. */
function changeNote(s, move, before = S.change.now) {
  const now = { ...s, turn: move.p, rift: null, peek: null };
  const next = apply(now, move, 0);
  return next === now ? null : changeLine(score(s, move.p), score(next, move.p), before);
}
function changeLine(from, to, before = S.change.now) {
  const way = to > from ? 'up' : to < from ? 'down' : 'same';
  return h('b', { class: 'ct-change', dataset: { way } }, before + fill(S.change[way], { n: Math.abs(to - from), from, to }));
}
/** Says which Seals this move would stop. */
function stopNote(s, move) { const gone = sealsLost(s, move); return gone.length ? ' ' + fill(S.seals.stops, { seals: joined(gone.map(sealName)) }) : ''; }
function bar(s, p) {
  const m = s.players[p];
  const other = who(s.turn); // only used while it's someone else's turn, or in The Schism
  const waitingFor = others(s, p).filter((i) => !s.players[i].bound);
  const out = (say, ...buttons) => h('div', { class: 'ct-bar' }, h('p', { class: 'ct-say', role: 'status' }, say), buttons.flat(Infinity).filter(Boolean).length ? h('div', { class: 'ct-buttons' }, buttons) : null);
  if (slow) return out(S.sending);
  if (error) return out(error, retry ? btn(S.retry, () => retry(), 'primary') : null, btn(S.do.clear, () => { error = null; paint(); }));
  if (s.phase === 'over') return out('', btn(S.over.result, () => { lookBack = false; paint(); }, 'primary'));
  if (s.phase === 'binding') {
    if (m.bound) return out(fill(S.bind.done, { name: names(waitingFor) }));
    const [id] = sel.hand;
    return out((waitingFor.length < s.players.length - 1 ? fill(S.bind.theirs, { name: names(others(s, p).filter((i) => s.players[i].bound)) }) + ' ' : '') + S.bind.say, id ? btn(fill(S.bind.go, { card: nameOf(id) }), () => act({ t: 'bind', card: id }), 'primary') : null);
  }
  if (s.phase === 'schools') return out(s.turn === p ? S.schoolSay : fill(S.schoolWait, { name: other }));
  if (s.peek) return peekBar(s, p, out);
  const myTurn = s.turn === p;
  const n = sel.hand.length;
  const spell = m.book.find((x) => x.id === sel.spell) || null;
  const clearBtn = btn(S.do.clear, () => { sel = none(); paint(); }, 'quiet');
  if (sel.pile && myTurn && !s.rift) return out(sel.pile === 'source' ? (s.released ? S.released : S.source) : S.array, sel.pile === 'source' ? btn(fill(S.do.draw, { n: drawSize(s) }), () => act({ t: 'draw' }), 'primary') : btn(fill(S.do.take, { card: nameOf(sel.pile) }), () => act({ t: 'take', card: sel.pile }), 'primary'), clearBtn);

  if (n || spell) {
    // The Held Note: one card may come back while others go in.
    const noting = n && spell && myTurn && holdsSeal(s, p, 'note');
    const back = noting ? sel.part[0] : null;
    const all = spell ? [...spell.cards.filter((id) => id !== back), ...sel.hand] : sel.hand;
    const list = n ? readings(all, spell && asGrown(spell, m.school), enchMax()) : [];
    const about = (r) => spellShort(r, all.length) + '. ' + RULES.spells[r.kind].pattern + '.';
    const fits = fitting(s, p).length;
    const arrayFits = hints && s.array.some(Boolean) && fitting(s, p, s.array.filter(Boolean)).length;
    const few = !spell && n < RULES.limits.minSpellSize;
    const made = (list[0] ? about(list[0]) : n ? (few ? fill(S.pickMore, { n: RULES.limits.minSpellSize - n }) : S.noSpellYet) : spell.kind ? about({ ...spell, pts: spellPoints(spell) }) : S.notSpell + '.') + (fits ? ' ' + S.marked : arrayFits ? ' ' + S.hints.array : n >= RULES.limits.minSpellSize - 1 && few ? ' ' + S.noneFit : '');
    const change = list.length ? changeNote(s, { ...(spell ? { t: 'empower', spell: spell.id, ...(back ? { back } : {}) } : { t: 'learn' }), p, cards: sel.hand, pick: pickOf(list[0]) }) : null;
    if (!myTurn || s.rift) return out([made, change], clearBtn);
    const buttons = [];
    let stops = '';
    const owed = s.trade && s.trade.discard > 0;
    if (n && !spell) {
      if (owed) buttons.push(btn(fill(S.do.discard, { n }), () => act({ t: 'discard', cards: sel.hand }), 'primary'));
      if (list.length) buttons.push(btn(fill(S.do.learn, { spell: RULES.spells[list[0].kind].name }), () => lay({ t: 'learn', cards: sel.hand }, list, all.length), owed ? '' : 'primary'));
      else if (n >= RULES.limits.minSpellSize && !owed) buttons.push(btn(S.do.layAnyway, () => act({ t: 'learn', cards: sel.hand, pick: null })));
    } else if (n) {
      const move = { t: 'empower', spell: spell.id, cards: sel.hand, ...(back ? { back } : {}) };
      stops = list.length ? stopNote(s, { ...move, p, pick: pickOf(list[0]) }) : '';
      buttons.push(list.length ? btn(fill(S.do.empower, { spell: RULES.spells[list[0].kind].name }), () => lay(move, list, all.length), 'primary') : btn(S.do.empowerAnyway, () => act({ ...move, pick: null })));
      if (noting) return h('div', { class: 'ct-bar' }, h('p', { class: 'ct-say', role: 'status' }, made + stops, change), tray(spell, S.seals.note, (id) => { sel = { ...sel, part: sel.part.includes(id) ? [] : [id] }; }), h('div', { class: 'ct-buttons' }, buttons, clearBtn));
    } else {
      const back = async () => {
        const cards = sel.part.length ? sel.part : spell.cards;
        const stay = spell.cards.filter((id) => !cards.includes(id));
        const left = stay.length ? readings(stay, spell, enchMax()) : [];
        if (stay.length && !left.length && !(await confirmBox(S.ask.titleSoft, [S.warn.allBack], S.ask.yes))) return;
        if (left.length) lay({ t: 'unlearn', spell: spell.id, cards }, left, stay.length); else act({ t: 'unlearn', spell: spell.id, cards });
      };
      const canCastNow = s.phase === 'main' && spell.kind && spell.kind !== 'enchantment' && !s.used && !s.recalled && !sel.part.length;
      const fx = castEffect(spell, m.school, { rules: s.rules });
      if (canCastNow && canDrawThree(spell, m.school)) buttons.push(btn(fill(S.do.cast, { effect: fill(S.effect.draw, { n: 3 }) }), () => act({ t: 'cast', spell: spell.id, extra: true }), 'primary'));
      if (canCastNow && spell.kind === 'conjuration' && holdsSeal(s, p, 'symmetry')) buttons.push(btn(S.seals.symmetry, () => pickCard(sealName('symmetry'), s.array.filter(Boolean), fill(S.seals.symmetrySay, { n: fx.draw - 1 }), S.seals.symmetryGo, (id) => act({ t: 'cast', spell: spell.id, from: id }))));
      if (canCastNow) buttons.push(btn(fill(S.do.cast, { effect: effectSay(fx, S.effect) }), () => act({ t: 'cast', spell: spell.id }), 'primary'));
      buttons.push(btn(sel.part.length ? fill(S.do.unlearnSome, { n: sel.part.length }) : S.do.unlearn, back, sel.part.length ? 'primary' : ''));
      buttons.push(btn(S.do.reshape, () => showReshape(spell.id)));
      const stay = readings(spell.cards.filter((id) => !sel.part.includes(id)), spell, enchMax())[0];
      if (sel.part.length) stops = stopNote(s, { t: 'unlearn', p, spell: spell.id, cards: sel.part, pick: stay && pickOf(stay) });
      // Taking all of it back is one tap away too, so say what that costs, unless casting comes first.
      const casting = canCastNow && !check(s, { t: 'cast', p, spell: spell.id }).length;
      const less = sel.part.length ? changeNote(s, { t: 'unlearn', p, spell: spell.id, cards: sel.part, pick: stay && pickOf(stay) }) : casting || !spell.kind ? null : changeNote(s, { t: 'unlearn', p, spell: spell.id, cards: spell.cards }, S.change.all);
      return h('div', { class: 'ct-bar' }, h('p', { class: 'ct-say', role: 'status' }, made + stops, less), tray(spell, S.tray, (id) => { sel = { ...sel, part: toggle(sel.part, id) }; }), h('div', { class: 'ct-buttons' }, buttons, clearBtn));
    }
    return out([made + stops, change], buttons, clearBtn);
  }

  if (s.rift) {
    const R = S.riftSay;
    const r = s.rift;
    if (!myTurn) return out(fill(r.shares ? R.theyChoose : R.theySplit, { name: other }) + ' ' + S.say.waiting);
    if (r.shares) {
      if (sel.share == null) return out(R.choose);
      const n = r.shares[sel.share].length;
      const left = r.shares[1 - sel.share].length;
      return out(n === left ? R.stays : n < left ? R.youLead : fill(R.theyLead, { name: who(1 - p) }), btn(n ? fill(R.take, { n }) : R.takeNone, () => act({ t: 'claim', share: sel.share }), 'primary'), clearBtn);
    }
    if (r.tithe && !sel.tithe) return out(R.tithe);
    const shares = split(r);
    return out(R.split, btn(fill(R.offer, { a: shares[0].length, b: shares[1].length }), () => act({ t: 'sever', tithe: sel.tithe, shares }), 'primary'), clearBtn);
  }
  if (!myTurn) return out(fill(S.theirTurn, { name: other }) + '. ' + S.say.waiting);
  const now = step(s);
  const free = countersLeft(s, p);
  const canCast = m.book.some((sp) => sp.kind && sp.kind !== 'enchantment' && !s.casts.includes(sp.id)) && free > 0;
  const extra = [
    m.school === 'chronomancers' && now === 'collection' && s.phase === 'main' && !s.delayed ? btn(S.do.delay, () => act({ t: 'delay' })) : null,
    s.swap ? btn(S.do.swap, () => showSwap(s.swap, S.swap.give, (x) => act({ t: 'swap', ...x })), 'primary') : null,
    s.rites && !riteBlock(s, p) ? btn(S.do.rite, showRites) : null,
    canDuel(s, p) ? btn(S.do.duel, showDuel) : null,
    canContinue(s, p) ? btn(S.seals.continuity, () => pickCard(sealName('continuity'), sorted(m.hand), S.seals.continuitySay, S.seals.continuityGo, (id) => act({ t: 'continuity', card: id })), 'primary') : null,
    s.trade && s.trade.look ? (s.trade.discard ? btn(S.seals.look, () => { const box = dialog(sealName('breadth'), [h('p', null, S.seals.lookSay), h('div', { class: 'ct-share-cards' }, s.trade.look.map((id) => face(id))), btn(S.close, () => box.close(''), 'primary')]); })
      : btn(S.seals.breadth, () => showSwap(s.trade.look, S.seals.breadthTake, (x) => act({ t: 'breadth', card: x.give, out: x.take }), s.array.filter(Boolean), S.seals.breadthOut, sealName('breadth')))) : null,
  ];
  const say = s.trade ? (s.trade.discard ? fill(S.say.trade, { d: t('cards', { n: s.trade.discard }), t: t('cards', { n: s.trade.take }) }) : fill(S.say.tradeTake, { n: s.trade.take }))
    : s.swap ? S.say.swap : s.delayed && !s.collected && s.phase === 'main' ? S.say.delayed
    : canContinue(s, p) ? S.seals.offer : now === 'collection' ? (s.released && m.aside ? S.say.aside : s.released && m.song === 'now' ? S.say.song : s.released ? fill(S.say.collectionDrought, { n: drawSize(s) }) : S.say.collection + (hints && m.hand.length ? ' ' + S.hints.pick : ''))
      : s.lastTurn ? (s.expansion && s.ending === 'rift' ? S.say.lastRift : S.say.lastTurn)
        : now === 'casting' ? (canCast ? S.say.casting : S.say.castingNone) : free > 0 ? S.say.learning : S.say.spent;
  return out(say, extra, btn(S.do.end, endTurn, s.collected && !canContinue(s, p) && !s.trade && !s.swap ? 'primary' : ''));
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
    nameForm((name) => open([{ id: me, name }]), busy ? S.creating : S.create),
    h('form', { class: 'ct-stack', onsubmit: (e) => { e.preventDefault(); document.activeElement.blur(); const c = cleanCode(codeInput.value); if (c.length === 6) location.hash = c; else codeInput.focus(); } },
      h('label', { class: 'ax-label', for: 'ct-code' }, S.haveCode), h('div', { class: 'ct-buttons' }, codeInput, h('button', { type: 'submit', class: 'ax-btn' }, S.join))),
    h('section', { class: 'ct-stack' }, h('p', { class: 'ax-label' }, S.solo.title), h('p', { class: 'ax-note' }, S.solo.say),
      h('div', { class: 'ct-buttons' }, Array.from({ length: MAX_SEATS - 1 }, (_, i) => i + 2).map((n) => btn(fill(S.solo.go, { n }), () => open(Array.from({ length: n }, (_, i) => ({ id: me + (i ? '~' + (i + 1) : ''), name: fill(S.solo.name, { n: i + 1 }) }))), '', { disabled: busy, 'aria-label': fill(S.solo.goLabel, { n }) })))),
    h('section', { class: 'ct-stack' }, h('p', { class: 'ax-label' }, S.computer.title), h('p', { class: 'ax-note' }, S.computer.say),
      h('div', { class: 'ct-buttons' }, Array.from({ length: MAX_SEATS - 1 }, (_, i) => i + 1).map((n) => btn(fill(S.computer.go, { n }), () => {
        const typed = document.getElementById('ct-name').value.trim();
        if (typed) store.set('table:name', typed);
        open([{ id: me, name: typed || S.computer.human }, ...Array.from({ length: n }, (_, i) => ({ id: me + '!' + (i + 2), name: n > 1 ? fill(S.computer.nameOf, { n: i + 1 }) : S.computer.name, bot: true }))]);
      }, '', { disabled: busy, 'aria-label': fill(S.computer.goLabel, { n }) })))),
    designer ? h('p', { class: 'ct-notice', role: 'status' }, S.switches.lobby) : designerButton());
}
/** Anyone can turn the switches on, for this page only. It adds ?designer, so a reload keeps them; the links it shares never carry it. */
function designerButton(redraw = () => {}) {
  return h('p', { class: 'ct-designer-open' }, btn(S.switches.show, () => {
    designer = true;
    history.replaceState(null, '', location.pathname + '?designer' + location.hash);
    paint(); redraw();
    document.querySelector('.ct-designer button, .ct-notice')?.focus?.();
  }, 'quiet', { 'data-fk': 'designer' }));
}
/** Open a new table and sit these players down. Nobody can deal until they all have a seat. */
let seating = false;
async function open(players) {
  busy = true; error = null; paint();
  code = newCode();
  try {
    await enter();
    busy = false; seating = true;
    for (const x of players) if (!(await send({ t: 'sit', ...x }))) throw new Error('not seated');
    history.replaceState(null, '', '#' + code);
    seating = false; paint();
  } catch { busy = false; seating = false; error = S.failed; code = ''; paint(); }
}
/** Playing alone: whose cards are showing. The table moves on by itself; a tap looks at someone else's. */
function soloTabs(s, p) {
  const next = nextSeat(s);
  return h('div', { class: 'ct-solo', role: 'group', dataset: { n: s.players.length }, 'aria-label': S.solo.showing }, mySeats().filter((i) => i < s.players.length).map((i) => btn(who(i), () => show(i), '', { 'aria-pressed': String(i === p), 'data-next': i === next && i !== p ? '' : null, 'data-fk': 'solo-' + i })));
}
function waiting() {
  if (!loaded || seating) return panel(h('p', { role: 'status' }, error || S.connecting));
  const seats = coming();
  if (!seats.length) return panel(h('p', null, S.noTable), h('a', { class: 'ax-btn ax-btn-primary', href: '#' }, S.create));
  const free = canSit(seats, game.table);
  const sitForm = () => nameForm((name) => send({ t: 'sit', id: me, name }, () => canSit(game.seats, game.table)), S.sit);
  const claim = () => h('div', { class: 'ct-choices' }, seats.filter((x) => !x.bot).map((x) => btn(fill(S.am, { name: x.name }), () => { store.set('table:me', x.id); location.reload(); })));
  if (seat() < 0 && free) {
    return panel(h('h1', null, fill(S.sitTitle, { name: joined(seats.map((x) => x.name)) })), h('p', null, fill(S.intro, { title: SITE.title })), rulesNote(), error ? h('p', { class: 'ct-error' }, error) : null, sitForm(),
      h('p', { class: 'ax-label' }, S.wasHere), claim());
  }
  if (seat() < 0) {
    return panel(h('h1', null, S.who), h('p', null, seats.length < MAX_SEATS ? S.whoPlaying : S.whoNote), claim());
  }
  if (seats.length < 2) return panel(h('h1', null, S.wait), h('p', { class: 'ct-bigcode' }, code), h('div', { class: 'ct-buttons' }, shareButtons()), h('p', { class: 'ax-note' }, S.waitNote), error ? h('p', { class: 'ct-error' }, error) : null, designer ? designerPanel() : rulesNote(), computerPicker(), designerOffer());
  if (game.table && game.table.phase !== 'over') return panel(h('h1', null, S.nextDeal), h('p', null, S.nextDealNote));
  return panel(h('h1', null, joined(seats.map((x) => x.name))), solo() ? h('p', null, S.solo.how) : aloneNext() ? [h('p', null, S.computer.how), seats.length < MAX_SEATS ? [h('p', { class: 'ax-note' }, S.computer.invite), h('div', { class: 'ct-buttons' }, shareButtons())] : null] : seats.length < MAX_SEATS ? [h('p', null, fill(S.more_, { n: seats.length, max: MAX_SEATS })), h('div', { class: 'ct-buttons' }, shareButtons())] : null, error ? h('p', { class: 'ct-error' }, error) : null, setupForm());
}
/** The Schism is for two, so with more seats that choice falls back to the plain game, which is also the only one with rules on trial. */
const gameFor = (seats) => (comingBots().length || game.fixed || setup.game === 'schism' && seats !== 2 ? null : setup.game);
/** Against the computer: your place in the order of play, or null for a random one. */
const placeNow = (seats) => (aloneNext() && setup.place >= 1 && setup.place <= seats ? setup.place : null);
const firstSeat = (seats, seed) => { const place = placeNow(seats); return place ? (coming().findIndex((x) => x.id === me) - (place - 1) + seats) % seats : seed % seats; };
/** The deck picked in the form: no Echo, Echo with the usual wilds ('two'), or with 2 more (true). */
const echoRules = (pick) => (pick ? DECKS.filter((k) => k !== 'fewwilds' || pick === 'two') : []);
/** The rules on trial for the next deal: the ones fixed for this table, or what was picked in the form below. */
const picked = () => game.fixed || [...(setup.variant ? TEST_RULES : []), ...echoRules(setup.echo)];
const rulesNow = (seats) => (gameFor(seats) ? [] : rulesFor(picked(), seats));
/** A table's rules in words. Without the 2 extra wilds, the line about Echo says so itself. */
const ruleWords = (rules) => { const few = rules.includes('fewwilds'); return rules.filter((k) => k !== 'fewwilds').map((k) => ruleSay(k, few)); };
const ruleLines = (rules) => ruleWords(rules).map((x) => h('li', null, x));
const ruleSay = (k, few = false) => fill((few && S.switches.rules[k].few) || S.switches.rules[k].say, { n: handSizeFor(MAX_SEATS, ['five']), keep: handSizeFor(MAX_SEATS, ['five']) - 1 });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** Is this exactly the set testers are offered, apart from the deck? */
const isTest = (rules, seats) => same(rules.filter((k) => !DECKS.includes(k)), rulesFor(TEST_RULES, seats));
/** What was chosen for this table, for everyone at it. */
function rulesNote(seats = null) {
  if (!game.fixed) return null;
  const rules = seats ? rulesFor(game.fixed, seats) : game.fixed;
  return h('section', { class: 'ct-how' }, h('h2', null, S.switches.table), rules.length ? h('ul', null, ruleLines(rules)) : h('p', null, S.switches.none));
}
/** The button, where the switches would be. Not once the rules are fixed: then whoever joins only sees them. */
const designerOffer = (redraw) => (designer || game.fixed ? null : designerButton(redraw));
/** The designer's switches. Each tap is saved at the table, so everyone who joins gets the same rules. `redraw` is for a dialog. */
function designerPanel(redraw = () => {}) {
  const W = S.switches;
  const seats = coming().length;
  const was = game.fixed;
  const choose = async (rules) => { await send({ t: 'rules', rules }, () => same(game.fixed, was)); redraw(); };
  const on = was || [];
  const preset = (name, rules) => btn(name, () => choose(rules), '', { 'aria-pressed': String(same(was, rules)), 'data-fk': 'preset-' + name, disabled: busy });
  return h('fieldset', { class: 'ct-options ct-designer' }, h('legend', { class: 'ax-label' }, W.title),
    h('p', { class: 'ax-note' }, W.note),
    h('div', { class: 'ct-buttons' }, preset(W.open, null), preset(W.today, []), preset(W.test, TEST_RULES), preset(W.testEcho, Object.keys(SWITCHES).filter((k) => TEST_RULES.includes(k) || DECKS.includes(k)))),
    h('p', { class: 'ax-note', role: 'status' }, was ? W.fixedNote : W.openNote),
    Object.keys(SWITCHES).map((k) => h('label', { class: 'ct-option' },
      h('input', { type: 'checkbox', checked: on.includes(k), 'data-fk': 'switch-' + k, disabled: busy, onchange: (e) => choose(Object.keys(SWITCHES).filter((x) => (x === k ? e.target.checked : on.includes(x)))) }),
      h('span', null, h('b', null, W.rules[k].name), h('small', null, ruleSay(k, on.includes('fewwilds')) + (seats > 1 && !worksAt(k, seats) ? ' ' + fill(W.idle, { n: seats }) : ''))))));
}
const levelNow = () => (LEVELS.includes(setup.level) ? setup.level : 'steady');
const placeSay = (seats) => (placeNow(seats) ? fill(S.computer.placeNote, { place: S.computer.places[placeNow(seats) - 1] }) : S.computer.placeRandom);
/** Computer players who fill empty seats: one more, or one fewer. `redraw` is for a dialog, which paint() doesn't touch. */
function computerPicker(redraw = () => {}) {
  if (solo()) return null;
  const list = comingBots();
  const change = async (move, when) => { await send(move, when); redraw(); };
  const names = game.seats.map((x) => x.name);
  const name = () => { for (let n = 1; ; n++) if (!names.includes(fill(S.computer.nameOf, { n }))) return fill(S.computer.nameOf, { n }); };
  const has = list.length;
  const still = () => comingBots().length === has;
  return h('fieldset', { class: 'ct-options' }, h('legend', { class: 'ax-label' }, S.computer.add),
    h('div', { class: 'ct-stepper' },
      btn('−', () => change({ t: 'leave', id: list.at(-1).id }, still), '', { 'aria-label': S.computer.removeOne, 'data-fk': 'bot-less', disabled: busy || !has }),
      h('b', { 'aria-label': fill(S.computer.count, { n: has }) }, has),
      btn('+', () => change({ t: 'sit', id: me + '!' + newId(), name: name(), bot: true }, () => still() && canSit(game.seats, game.table)), '', { 'aria-label': S.computer.addOne, 'data-fk': 'bot-more', disabled: busy || !canSit(game.seats, game.table) })),
    h('p', { class: 'ax-note' }, S.computer.addNote));
}
function setupForm(done = () => {}) {
  const box = h('div', { class: 'ct-stack' });
  const draw = () => {
    const seats = coming().length;
    const chosen = gameFor(seats);
    const note = h('p', { class: 'ax-note', role: 'status' }, placeSay(seats));
    const value = { game: chosen, ending: setup.ending, level: levelNow(), variant: setup.variant || null, echo: setup.echo || false };
    const pick = (legend, key, options) => h('fieldset', { class: 'ct-options' }, h('legend', { class: 'ax-label' }, legend), options.map(([v, name, note]) => h('label', { class: 'ct-option' },
      h('input', { type: 'radio', name: 'ct-' + key, checked: value[key] === v, onchange: () => { setup = { ...setup, [key]: v }; store.set('table:setup', setup); draw(); box.querySelector(`[name="ct-${key}"]:checked`).focus(); } }),
      h('span', null, h('b', null, name), h('small', null, note)))));
    const O = S.setup;
    const W = S.switches;
    const focus = box.contains(document.activeElement) ? document.activeElement.dataset.fk : null;
    put(clear(box), designer ? designerPanel(draw) : rulesNote(seats), computerPicker(draw), comingBots().length ? [pick(S.computer.level, 'level', LEVELS.map((k) => [k, ...S.computer.levels[k]])), h('p', { class: 'ax-note' }, S.computer.plainOnly),
      aloneNext() ? [h('p', { class: 'ax-label' }, S.computer.place), h('div', { class: 'ct-place' }, segmented({ label: S.computer.place, options: [{ value: 0, label: S.computer.random }, ...S.computer.places.slice(0, seats).map((label, i) => ({ value: i + 1, label }))], value: placeNow(seats) || 0, onChange: (v) => { setup = { ...setup, place: Number(v) }; store.set('table:setup', setup); note.textContent = placeSay(seats); } }))] : null] : game.fixed ? null : pick(O.game, 'game', [[null, O.plain, O.plainNote], ...(seats === 2 ? [['schism', O.schism, O.schismNote]] : []), ['schools', O.schools, O.schoolsNote], ['rites', O.rites, O.ritesNote], ['duels', O.duels, seats > 2 ? O.duelsNote : O.duelsNoteTwo], ['seals', O.seals, O.sealsNote]]),
      chosen === 'schism' ? pick(O.drought, 'ending', SCHISM.endings.map((k) => [k, ...O.endings[k]])) : null,
      chosen || game.fixed ? null : [
        pick(W.which, 'variant', [[null, W.today, W.todayNote], ['deal5', W.test, W.testNote]]), setup.variant ? h('ul', { class: 'ct-variant-rules' }, seats < SWITCHES.five.from ? h('li', null, fill(W.dealTwo, { n: handSizeFor(seats) })) : null, ruleLines(rulesFor(TEST_RULES, seats))) : null,
        rulesFor(DECKS, seats).length ? [pick(W.deck, 'echo', [[false, W.plain, W.plainNote], ['two', W.add, W.addNote], [true, W.addWilds, W.addWildsNote]]), setup.echo ? h('ul', { class: 'ct-variant-rules' }, ruleLines(rulesFor(echoRules(setup.echo), seats))) : null] : null],
      aloneNext() ? note : h('p', { class: 'ax-note' }, chosen === 'schism' ? S.startSchism : S.startNote + (seats > 2 && !comingBots().length ? ' ' + S.schismTwo : '')),
      seats > 1 ? btn(fill(S.start, { n: seats }), () => { done(); start(seats); }, 'primary') : null, designerOffer(draw));
    if (focus) box.querySelector(`[data-fk="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
  };
  draw();
  return box;
}
async function again() { if (!(await remind())) return; const box = dialog(S.over.again, [setupForm(() => box.close('')), btn(S.ask.back, () => box.close(''), 'quiet')]); }
const hasEcho = (s) => hasRule(s, 'echo3') || hasRule(s, 'echo4');
const gameName = (s) => (hasEcho(s) ? fill(S.switches.withEcho, { game: plainName(s) }) : plainName(s));
const plainName = (s) => (s.expansion === 'schism' ? S.setup.schism + ', ' + S.setup.short[s.ending] : s.expansion ? S.setup[s.expansion] : ruleTag(s) ? fill(S.switches.game, { rules: ruleTag(s).toLowerCase() }) : S.setup.plain);
/** What to call the rules on trial in this game, the deck aside: null if there are none. */
const ruleTag = (s) => (!(s.rules || []).some((k) => !DECKS.includes(k)) ? null : isTest(s.rules, s.players.length) ? S.switches.test : S.switches.chosen);
/** Every switch and how it was set, for the log: what a game was played with is never left to guess. */
const switchLine = (s) => S.switches.log + ': ' + Object.keys(SWITCHES).map((k) => S.switches.rules[k].name + ' ' + (hasRule(s, k) ? S.switches.on : worksAt(k, s.players.length) ? S.switches.off : fill(S.switches.noEffect, { n: s.players.length }))).join('; ');
/** Deal for this many. If someone sat down in the meantime, nothing is sent and the page shows the new choice. */
const start = (seats) => {
  const chosen = gameFor(seats); const rules = rulesNow(seats); const { fixed } = game;
  const before = game.table && game.table.seed; const seed = newSeed();
  send({ t: 'start', v: versionFor(seats, chosen, { rules, computers: comingBots().length > 0 || game.reseated }), ...(rules.length ? { rules } : {}), seed, first: firstSeat(seats, seed), ...(chosen ? { game: chosen, ending: chosen === 'schism' ? setup.ending : null } : {}), ...(comingBots().length ? { level: levelNow() } : {}) },
    () => coming().length === seats && same(game.fixed, fixed) && (game.table ? game.table.seed : undefined) === (before ?? undefined));
  lookBack = false; sel = none();
};

const firstLabel = (s) => (s.expansion === 'schism' ? S.over.firstSchism : S.over.first);
const emptier = (r, name) => (r.emptiedBy === 'rift' ? S.over.byRift : name(r.emptiedBy));
/** Which forms were used, and how those duels went. */
const duelRows = (s) => (s.expansion !== 'duels' ? [] : Object.keys(FORMS).map((f) => {
  const list = s.stats.duels.filter((x) => x.form === f);
  const n = (...r) => list.filter((x) => r.includes(x.result)).length;
  return [S.duels.forms[f].name, list.length ? fill(S.duels.tally, { n: list.length, a: n('strike'), d: n('parry'), y: n('yield', 'fizzle') }) : S.over.none];
}));
/** When this player set, lost and used each Seal. */
function sealRows(s, p) {
  const W = S.seals;
  const mine = s.stats.seals.filter((x) => x.p === p);
  const when = (x) => sealName(x.key) + ', ' + fill(S.round, { n: x.round });
  const list = (k) => mine.filter((x) => x.k === k).map(when).join('; ') || S.over.none;
  const used = Object.keys(SEALS).map((key) => [sealName(key), mine.filter((x) => x.key === key && x.k === 'used').length]).filter(([, n]) => n).map((x) => x.join(' ')).join('; ');
  return [[W.rowSet, list('set')], [W.rowLost, list('lost')], [W.rowLeft, list('left')], [W.rowDry, list('drought')], [W.rowUsed, used || S.over.none]];
}
/** What this expansion adds to a player's result. */
function extraRows(s, p) {
  const O = S.over;
  if (s.expansion === 'schism') return [[O.chose, p.chose], [O.tookMore, p.tookMore]];
  if (s.expansion === 'schools') return p.school ? [[O.lean + ' (' + S.schools[p.school].name + ')', '+' + p.lean]] : [];
  if (s.expansion === 'duels') return [[O.duelsStarted, p.duelsStarted], [O.duelsWon, p.duelsWon]];
  if (s.expansion === 'seals') return sealRows(s, p.seat);
  if (s.expansion === 'rites') return [...p.rites.map((r) => [fill(O.rite, { rite: S.rites[r.rite].name }), '+' + r.pts]), [O.dryTurns, p.dryTurns]];
  return [];
}
const listed = (pairs) => pairs.filter(([, n]) => n).map(([k, n]) => k + '\u00a0' + n).join(', ') || S.over.none;
/** How this player's game went: turns into rows for the scores screen and the copied log. */
function pathRows(s, x, p) {
  const D = S.detail;
  const [first, ...later] = x.counters;
  return [
    [D.learning, listed(['learn', 'empower', 'reshape', 'unlearn'].map((k) => [D[k], x[k]]))],
    [D.casts, listed(RULES.spellOrder.map((k) => [RULES.spells[k].name, x.casts[k]]))],
    [D.drawn, x.drawn],
    s.expansion === 'schism' ? null : [D.collected, listed([[D.source, x.source], [D.array, x.array]])],
    s.expansion === 'schools' && s.players[p].school ? [D.school, x.school] : null,
    [D.counters, first.n + later.map((c) => fill(D.then, { n: c.n, round: c.round })).join('')],
    [D.lastTurn, (x.lastTurn < 0 ? '−' : '+') + Math.abs(x.lastTurn)],
    [D.hand, x.hand],
  ].filter(Boolean);
}
/** Rows with one number for each of this player's turns: "3, 4; Drought 5". */
function turnRows(H, p) {
  const D = S.detail;
  const mine = H.turns.filter((x) => x.p === p && !x.rift);
  const line = (key) => {
    const of = (dry) => mine.filter((x) => x.dry === dry && x[key] != null).map((x) => x[key]).join(', ');
    return [of(false), of(true) && S.drought + ' ' + of(true)].filter(Boolean).join('; ') || S.over.none;
  };
  return [[D.hands, line('hand')], [D.spareCast, line('spareCast')], [D.spareLearn, line('spareLearn')]];
}
/** One turn in a line: "Drew from the Source; cast Conjuration (5) and drew 2". */
function turnLine(x, name) {
  const text = x.entries.map((e) => logLine(e, (p) => (p === x.p && !x.rift ? '' : name(p))).trim().replace(/^The /, 'the ')).join('; ') || S.detail.nothing;
  return text[0].toUpperCase() + text.slice(1) + (!x.rift && x.to !== x.from ? fill(S.detail.moved, x) : '');
}
const turnHead = (x, name) => fill(x.rift ? S.detail.riftOf : S.detail.turnOf, { n: x.round, name: name(x.p) }) + (x.dry ? ', ' + S.drought : '');
/** A spell's cards in words: "Void 2, 5, 9, Wild", or "Void 5, Flux 6". */
function cardWords(ids) {
  let last = null;
  return ids.map((id) => {
    const c = card(id);
    if (c.e === 'wild') return nameOf(id);
    const same = c.e === last; last = c.e;
    return same ? String(c.v) : nameOf(id);
  }).join(', ');
}
/** Each play of the Trials with this game's Spellbooks, as [heading, lines]. */
function trialsRuns(name) {
  const T = S.trials;
  const say = (all, f) => Object.entries(all).map(([p, v]) => (solo() ? '' : name(Number(p)) + ': ') + f(v)).join('; ');
  return game.trials.filter((x) => x.run).map(({ run, guess, fair }) => [run.pack, [
    [T.result, run.pts.map((n, p) => ({ n, p })).sort((a, b) => run.win.includes(b.p) - run.win.includes(a.p) || b.n - a.n).map(({ n, p }) => name(p) + ' ' + n).join(', ')],
    [run.win.length > 1 ? T.shared : T.won, joined(run.win.map(name))],
    ...run.pts.map((_, p) => [fill(T.took, { name: name(p) }), run.trials.filter((x) => x.win.includes(p)).map((x) => x.name + (x.win.length > 1 ? T.sharedOne : '')).join(', ') || S.over.none]),
    ...run.trials.filter((x) => x.put).map((x) => [fill(T.put, { trial: x.name }), x.put.map((e) => name(e.p) + ': ' + (e.n == null ? fill(T.void, { of: e.of }) : e.of + (e.of.endsWith(' ' + e.n) && !e.of.includes(' + ') ? '' : ' = ' + e.n))).join('; ') || T.nobody]),
    ...(run.left || []).map((x, p) => [fill(T.left, { name: name(p) }), x || S.over.none]),
    Object.keys(guess).length ? [T.guess, say(guess, name)] : null,
    Object.keys(fair).length ? [T.fair, say(fair, (v) => T.fairly[v])] : null,
  ].filter(Boolean)]);
}
const inDrought = (H, i) => H.droughtRound != null && i + 1 > H.droughtRound;
/** One player's score after every round: "0, 5, 11; Drought 24, 76". */
function scoreLine(H, p) {
  const of = (dry) => H.rounds.flatMap((points, i) => (inDrought(H, i) === dry ? [points[p]] : [])).join(', ');
  return [of(false), of(true) && S.drought + ' ' + of(true)].filter(Boolean).join('; ');
}
const asked = (s) => Object.keys(QUESTIONS).filter((q) => q !== 'expansion' || s.expansion);
const question = (s, q) => fill(S.survey[q].say, { game: s.expansion && S.setup[s.expansion] });
const answered = (q, v) => (QUESTIONS[q] ? S.survey[q].options?.[v] || fill(S.survey.outOf, { n: v }) : v.replace(/\s*\n\s*/g, ' '));
/** Each seat's answers as rows. */
const answerRows = (s) => s.players.flatMap((_, p) => (game.answers[p] ? asked(s).filter((q) => game.answers[p][q]).map((q) => ({ p, q, text: answered(q, game.answers[p][q]) })) : []));
/** The questions after a game. Playing alone, one set of answers is enough. */
function showQuestions(s) {
  const Q = S.survey;
  const p = mySeats()[0];
  const g = s.startedAt;
  draft ||= { ...game.answers[p] };
  const mine = draft; // a new deal clears `draft`, but not what is being typed
  const status = h('p', { class: 'ax-note', role: 'status' });
  const save = btn(Q.save, async () => {
    save.disabled = true;
    if (await send({ t: 'answer', p, g, a: mine })) { draft = null; box.close(''); } else { save.disabled = false; status.textContent = S.failed; }
  }, 'primary');
  const box = dialog(Q.title, [h('p', { class: 'ax-note' }, Q.note),
    asked(s).map((q) => h('div', { class: 'ct-question' }, h('p', { id: 'ct-q-' + q }, question(s, q)),
      QUESTIONS[q] ? [segmented({ label: question(s, q), options: QUESTIONS[q].map((v) => ({ value: v, label: Q[q].options?.[v] || v })), value: mine[q], onChange: (v) => { mine[q] = v; } }), Q[q].ends ? h('p', { class: 'ax-note ct-ends' }, h('span', null, Q[q].ends[0]), h('span', null, Q[q].ends[1])) : null]
        : h('textarea', { class: 'ct-input', rows: 2, maxlength: NOTE_MAX, 'aria-labelledby': 'ct-q-' + q, oninput: (e) => { mine[q] = e.target.value; } }, mine[q] || ''))),
    status, h('div', { class: 'ct-buttons' }, save, btn(S.close, () => box.close(''), 'quiet'))]);
}
function resultText(s) {
  const r = summary(s);
  const H = story(game.steps);
  const assists = s.log.filter((e) => e.k === 'assist').length;
  const answers = answerRows(s);
  const names = game.seats.slice(0, s.players.length).map((x) => x.name);
  const O = S.over;
  return [
    SITE.title + ' · rules v' + RULES.version + ' · ' + new Date(s.startedAt).toISOString().slice(0, 10),
    fill(S.over.code, { code, n: game.deals.length }),
    gameName(s), solo() ? S.solo.log : bots().length ? fill(S.computer.log, { names: joined(bots().filter((p) => p < names.length).map((p) => names[p])), level: S.computer.levels[game.level || 'steady'][0] }) : null,
    assists ? fill(S.advice.log, { n: assists }) : null,
    switchLine(s), s.rules ? S.switches.inGame + ': ' + ruleWords(s.rules).join(' ') : null,
    names.map((n, i) => n + ' ' + r.players[i].total).join(', '),
    r.minutes ? O.time + ': ' + fill(O.minutes, { n: r.minutes }) : null,
    firstLabel(s) + ': ' + names[r.first], O.rounds + ': ' + r.rounds, O.droughtRounds + ': ' + r.droughtRounds, H.droughtAt ? S.detail.droughtAt + ': ' + fill(O.minutes, { n: H.droughtAt }) : null, S.detail.leads + ': ' + H.leads,
    r.emptiedBy != null ? O.emptied + ': ' + emptier(r, (p) => names[p]) : null,
    ...duelRows(s).map(([k, v]) => k + ': ' + v),
    ...r.players.flatMap((p, i) => ['', names[i] + ': ' + p.total, ...p.spells.map((x) => '- ' + (x.kind ? RULES.spells[x.kind].name : S.notSpell) + ', ' + t('cards', { n: x.size }) + ': ' + x.pts + ' (' + cardWords(x.cards) + ')'), O.cast + ': ' + p.cast, O.discards + ': ' + p.discards, ...extraRows(s, p).map(([k, v]) => k + ': ' + v), O.cards + ': ' + p.cards, S.detail.scores + ': ' + scoreLine(H, i), ...[...pathRows(s, H.players[i], i), ...turnRows(H, i)].map(([k, v]) => k + ': ' + String(v).replace(/\u00a0/g, ' '))]),
    ...trialsRuns((p) => names[p]).flatMap(([pack, rows]) => ['', S.trials.heading + ', ' + pack, ...rows.map(([k, v]) => '- ' + k + ': ' + v)]),
    ...(answers.length ? ['', S.survey.heading, ...answers.map((x) => '- ' + (solo() ? '' : names[x.p] + ', ') + S.survey[x.q].short + ': ' + x.text)] : []),
    ...(game.notes.length ? ['', S.notes.heading, ...game.notes.map((x) => '- ' + names[x.p] + ', ' + noteWhen(x) + ': ' + x.text.replace(/\s*\n\s*/g, ' '))] : []),
    '', S.detail.turnsTitle, ...H.turns.map((x) => '- ' + turnHead(x, (p) => names[p]) + ': ' + turnLine(x, (p) => names[p])),
  ].filter((x) => x != null).join('\n');
}
/** The Trials companion, opened with this game's players and Spellbooks. Cards go by their printed numbers, so none appears twice. */
function trialsLink(s) {
  const real = (id) => { const c = card(printed(id)); return c.e === 'wild' ? { e: 'wild', v: null } : { e: c.e, v: c.v }; };
  return url('trials/index.html') + toHash({ from: code + '-' + s.startedAt, me: solo() || alone() ? null : game.seats[seat()].id,
    players: s.players.map((p, i) => ({ id: game.seats[i].id, name: game.seats[i].name, spells: p.book.filter((sp) => sp.kind).map((sp) => ({ kind: sp.kind, cards: sp.cards.map(real) })) })) });
}
/** Round by round, folded away under the scores. */
function detailPart(s) {
  const D = S.detail;
  const H = story(game.steps);
  const row = (name, value) => [h('dt', null, name), h('dd', null, value)];
  const box = h('details', { class: 'ax-disc', open: detail ? true : null },
    h('summary', null, h('span', { class: 'ax-disc-head' }, h('span', { class: 'ax-disc-title' }, D.title))),
    h('div', { class: 'ax-disc-body' },
      h('div', { class: 'ct-wide' }, h('table', { class: 'ct-rounds' }, h('caption', { class: 'ax-note' }, D.caption),
        h('thead', null, h('tr', null, h('th', { scope: 'col' }, D.round), s.players.map((_, p) => h('th', { scope: 'col' }, who(p))))),
        h('tbody', null, H.rounds.map((points, i) => h('tr', { dataset: { dry: inDrought(H, i) ? '' : null } }, h('th', { scope: 'row' }, i + 1, inDrought(H, i) ? h('span', { class: 'ax-note' }, ' ' + S.drought) : null), points.map((n) => h('td', null, n))))))),
      h('dl', null, H.droughtAt ? row(D.droughtAt, fill(S.over.minutes, { n: H.droughtAt })) : null, row(D.leads, H.leads)),
      s.players.map((_, p) => [h('h3', null, who(p)), h('ul', { class: 'ct-path' }, [...pathRows(s, H.players[p], p), ...turnRows(H, p)].map(([k, v]) => h('li', null, h('span', null, k), h('span', null, v))))])));
  box.addEventListener('toggle', () => { detail = box.open; });
  const name = (p) => game.seats[p].name;
  const turns = h('details', { class: 'ax-disc', open: turnsOpen ? true : null },
    h('summary', null, h('span', { class: 'ax-disc-head' }, h('span', { class: 'ax-disc-title' }, D.turnsTitle))),
    h('div', { class: 'ax-disc-body' }, h('ol', { class: 'ct-turns' }, H.turns.map((x) => h('li', null, h('b', null, turnHead(x, name)), h('span', null, turnLine(x, name)))))));
  turns.addEventListener('toggle', () => { turnsOpen = turns.open; });
  return h('div', null, box, turns);
}
/** What everyone thought. Other players' answers show once you've given yours, so they can't sway you. */
function answers(s) {
  const Q = S.survey;
  const mine = mySeats().some((p) => game.answers[p]);
  const others = s.players.map((_, p) => p).filter((p) => game.answers[p] && !mySeats().includes(p));
  return [
    mine ? h('ul', { class: 'ct-answers' }, answerRows(s).map((x) => h('li', null, h('span', null, (solo() ? '' : who(x.p) + ', ') + Q[x.q].short), h('b', null, x.text)))) : h('p', { class: 'ax-note' }, others.length ? fill(Q.waiting, { names: names(others) }) : Q.none),
    h('div', { class: 'ct-buttons' }, btn(mine ? Q.change : Q.go, () => showQuestions(s))),
  ];
}
// ── Sending a game to the designer ──────────────────────────────────────────────────
// Nothing goes unless someone taps Send. What this browser sent is remembered as the log itself, so a
// note, an answer or a Trials result added later can be sent too.
const gameKey = (s) => code + '-' + s.startedAt;
const sentLogs = () => store.get('table:sent', {});
const keepSent = (key, log) => store.set('table:sent', Object.fromEntries([...Object.entries(sentLogs()).filter(([k]) => k !== key), [key, log]].slice(-10)));
const sending = {}; // game → 'busy' | 'failed'
let previewOpen = false;
let reminded = store.get('table:reminded', null); // the last game we asked about, once each
async function sendGame(s) {
  const key = gameKey(s);
  if (sending[key] === 'busy') return false;
  const log = resultText(s);
  sending[key] = 'busy'; paint();
  try { await sendLog({ from: me, code, startedAt: s.startedAt, log }); keepSent(key, log); delete sending[key]; } catch { sending[key] = 'failed'; }
  paint();
  return !sending[key];
}
/** Leaving the scores: ask once whether to send the game first. False means stay here. Not for one person testing every seat. */
async function remind() {
  const s = game.table;
  const key = gameKey(s);
  if (solo() || reminded === key || sentLogs()[key]) return true;
  const I = S.send;
  const box = dialog(I.title, [h('p', null, I.what), h('p', { class: 'ax-note' }, I.also), h('div', { class: 'ct-buttons' }, btn(I.notNow, () => box.close('no')), btn(I.go, () => box.close('go'), 'primary'))]);
  const v = await answer(box);
  if (!v) return false;
  reminded = key; store.set('table:reminded', key);
  return v === 'no' || sendGame(s);
}
function sendPart(s) {
  const I = S.send;
  const log = resultText(s);
  const before = sentLogs()[gameKey(s)];
  const state = sending[gameKey(s)];
  const current = before === log;
  const preview = h('details', { class: 'ct-help', open: previewOpen ? true : null }, h('summary', null, I.see), h('pre', { class: 'ct-preview', tabindex: 0 }, log));
  preview.addEventListener('toggle', () => { previewOpen = preview.open; });
  return [h('h2', null, I.title), h('p', null, I.what), h('p', { class: 'ax-note' }, I.also), preview,
    h('p', { role: 'status' }, state === 'busy' ? S.sending : state === 'failed' ? I.failed : current ? I.sent : before ? I.changed : ''),
    current && !state ? null : h('div', { class: 'ct-buttons' }, btn(before ? I.again : I.go, () => sendGame(s), 'primary', { disabled: state === 'busy', 'data-fk': 'send' }))];
}
/** The site's own links lead away from the scores too. */
document.addEventListener('click', async (e) => {
  const a = e.target.closest?.('#top a[href], #foot a[href]');
  if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target === '_blank' || a.getAttribute('href').startsWith('#') || !main.querySelector('.ct-over') || reminded === gameKey(game.table) || sentLogs()[gameKey(game.table)] || solo()) return;
  e.preventDefault();
  if (await remind()) location.href = a.href;
});
function results(s) {
  const r = summary(s);
  const O = S.over;
  const w = winner(s);
  const copy = btn(O.copy, async () => { try { await navigator.clipboard.writeText(resultText(s)); copy.textContent = S.copied; } catch { dialog(O.copy, h('textarea', { class: 'ct-input', rows: 14, readonly: true }, resultText(s))); } });
  const row = (name, value) => [h('dt', null, name), h('dd', null, value)];
  return h('div', { class: 'ct-panel ct-over' },
    viewing != null ? h('p', { class: 'ax-label' }, S.past.old) : null,
    h('h1', null, w == null ? O.tie : isYou(w) ? O.youWin : fill(O.win, { name: who(w) })),
    h('div', { class: 'ct-scores' }, r.players.map((p, i) => h('section', null, h('h2', null, who(i), ' ', h('b', null, p.total)),
      h('ul', null, p.spells.length ? p.spells.map((x) => h('li', null, h('span', null, spellName(x, x.size), h('span', { class: 'ax-note ct-cards' }, cardWords(x.cards))), h('b', null, x.pts))) : h('li', null, O.none)),
      h('dl', null, row(O.cards, p.cards), row(O.cast, p.cast), row(O.discards, p.discards), extraRows(s, p).map(([k, v]) => row(k, v)))))),
    h('h2', null, O.facts),
    h('dl', null, row(O.game, gameName(s)), r.minutes ? row(O.time, fill(O.minutes, { n: r.minutes })) : null, row(firstLabel(s), who(r.first)), row(O.rounds, r.rounds), row(O.droughtRounds, r.droughtRounds), r.emptiedBy != null ? row(O.emptied, emptier(r, who)) : null, duelRows(s).map(([k, v]) => row(k, v))),
    detailPart(s),
    trialsRuns(who).map(([pack, rows]) => [h('h2', null, S.trials.heading), h('p', null, pack), h('ul', { class: 'ct-path' }, rows.map(([k, v]) => h('li', null, h('span', null, k), h('span', null, v))))]),
    h('h2', null, S.survey.heading), answers(s),
    h('h2', null, S.notes.heading), game.notes.length ? game.notes.map((x) => h('p', { class: 'ct-note' }, h('b', null, who(x.p) + ', ' + noteWhen(x) + ': '), x.text)) : h('p', { class: 'ax-note' }, S.notes.none),
    sendPart(s),
    h('p', { class: 'ax-note' }, solo() ? O.trialsNote : alone() ? S.computer.trialsNote : O.trialsNoteShared),
    h('div', { class: 'ct-buttons' }, copy, h('a', { class: 'ax-btn', href: trialsLink(s) }, O.trials), btn(S.notes.add, showNotes), viewing != null ? null : [btn(O.look, () => { lookBack = true; paint(); }), btn(O.again, again), btn(S.do.undo, undo, 'quiet')]),
    error ? h('p', { class: 'ct-error', role: 'status' }, error) : null,
    viewing != null ? btn(live.table && inPlay(live.table) && mySeats().includes(actor(live.table)) ? S.past.backTurn : S.past.back, () => look(null), 'primary', { 'data-fk': 'back' }) : pastButtons().length ? [h('h2', null, S.past.title), h('div', { class: 'ct-stack' }, pastButtons())] : null);
}

/** Above the buttons: no connection, or who has gone quiet. */
function notice(s) {
  const gone = online && !solo() ? s.players.map((_, i) => i).filter((i) => !mySeats().includes(i) && room.quiet(game.seats[i].id)) : [];
  return !online ? S.offline : gone.length && s.phase !== 'over' ? fill(S.away, { n: gone.length, name: names(gone) }) : '';
}
let noticed = '';
function table(s) {
  const p = seat();
  const now = step(s);
  const live = inPlay(s);
  const get = s.expansion === 'schism' && !drawsInstead(s) ? 'rift' : 'collection';
  const [book, hand] = mine(s, p);
  const under = bar(s, p);
  // On a phone, what you tap comes first (the shared cards, then your Spellbook); the others' Spellbooks follow.
  const news = live && !solo() ? sinceTurn(game.steps, p) : null;
  const rivals = s.phase === 'schools' ? null : h('div', { class: 'ct-rivals', dataset: { n: s.players.length - 1 } }, others(s, p).map((i) => rival(s, i, news)));
  noticed = notice(s);
  if (noticed) under.prepend(h('p', { class: 'ct-notice', role: 'status' }, noticed));
  const track = s.phase === 'drought' ? [get, 'learning'] : [get, 'casting', 'learning'];
  return h('div', { class: 'ct-page', dataset: { turn: (live || s.phase === 'schools') && actor(s) === p ? 'mine' : null } },
    h('header', { class: 'ct-status' },
      h('div', { class: 'ct-turn' },
        h('h1', null, !live ? (s.expansion ? S.setup[s.expansion] : S.title) : s.peek && s.peek.p !== s.turn ? (isYou(s.peek.p) ? S.yourChoice : fill(S.theirChoice, { name: who(s.peek.p) })) : isYou(s.turn) ? S.yourTurn : fill(S.theirTurn, { name: who(s.turn) })),
        !live && s.expansion === 'schism' ? h('span', null, S.setup.short[s.ending]) : null,
        live ? h('span', null, fill(S.round, { n: s.round }) + (s.phase === 'drought' ? ' · ' + S.drought : '') + (s.lastTurn ? ' · ' + S.last : finalRound(s) ? ' · ' + S.switches.last : '')) : null,
        live && ruleTag(s) ? h('span', { class: 'ct-variant' }, ruleTag(s)) : null,
        live && hasEcho(s) ? h('span', { class: 'ct-variant' }, S.switches.echo) : null,
        live ? h('ol', { class: 'ct-track' }, track.map((k) => h('li', { 'aria-current': k === now ? 'step' : null }, S.steps[k]))) : null),
      lately(s, news),
      h('div', { class: 'ct-tools' }, btn(S.do.undo, undo, 'quiet', { disabled: !undoable() || busy }), btn(S.do.notes, showNotes, 'quiet'), btn(S.do.spells, showSpells, 'quiet'), s.expansion === 'schools' && s.phase !== 'schools' ? btn(S.do.schools, showSchools, 'quiet') : null, s.rites ? btn(S.do.rites, showRites, 'quiet') : null, s.expansion === 'duels' ? btn(S.do.duels, showDuels, 'quiet') : null, s.expansion === 'seals' ? btn(S.do.rituals, showRituals, 'quiet') : null, live && !s.released ? btn(hints ? S.hints.on : S.hints.off, () => { hints = !hints; store.set('table:hints', hints); paint(); }, 'quiet', { title: S.hints.label, 'data-fk': 'hints' }) : null, btn(S.do.more, showMore, 'quiet'))),
    live ? droughtNote(s, p, news) : null,
    solo() ? soloTabs(s, p) : null,
    ['binding', 'schools'].includes(s.phase) && earlier().length ? h('section', { class: 'ct-kept' }, h('p', null, S.past.kept), btn(S.past.last, () => look(earlier().at(-1).table.startedAt), 'quiet')) : null,
    s.phase === 'binding' && s.rules ? h('section', { class: 'ct-how' }, h('h2', null, S.switches.inGame), h('ul', null, ruleLines(s.rules))) : null,
    s.phase === 'binding' && !store.get('table:seen', false) ? h('section', { class: 'ct-how' }, h('h2', null, S.howTitle), howList(), btn(S.gotIt, () => { store.set('table:seen', true); paint(); })) : null,
    h('div', { class: 'ct-table' }, s.phase === 'schools' ? market(s, p) : [narrow.matches ? null : rivals, h('div', { class: 'ct-mid' }, s.peek && live ? peekView(s, p) : null, s.rift && live ? rift(s, p) : null, s.duel && live && !(s.peek && s.peek.kind === 'spoils' && s.peek.p === p) ? duelView(s, p) : null, s.phase === 'binding' || live || lookBack ? shared(s, live && s.turn === p && !s.rift && !s.peek, p) : null, book, narrow.matches ? rivals : hand)]),
    narrow.matches ? h('div', { class: 'ct-dock' }, hand, under) : under,
    live ? pointsPane(s) : null);
}

let wasMine = false;
/** Keep the phone's screen on during a game. The browser drops this whenever the page is hidden. */
let awake = null;
async function keepAwake() {
  if (awake || !navigator.wakeLock || document.visibilityState !== 'visible') return;
  awake = 'asking';
  try { awake = await navigator.wakeLock.request('screen'); awake.addEventListener('release', () => { awake = null; }); } catch { awake = 'no'; }
}
document.addEventListener('visibilitychange', () => { if (game.table && seat() >= 0) keepAwake(); });
function paint() {
  const s = game.table;
  const playing = !!s && seat() >= 0 && seat() < s.players.length;
  const at = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fk : null;
  if (!playing && at && document.activeElement.tagName === 'INPUT' && document.activeElement.type !== 'checkbox' && document.activeElement.value) return; // never wipe what is being typed
  if (playing) {
    const m = s.players[seat()];
    sel.hand = sel.hand.filter((id) => m.hand.includes(id));
    const sp = m.book.find((x) => x.id === sel.spell);
    if (!sp) sel.spell = null;
    sel.part = sp ? sel.part.filter((id) => sp.cards.includes(id)) : [];
    if (!s.rift || !s.rift.cards.includes(sel.tithe)) { sel.tithe = null; sel.moved = []; }
    if (!s.peek || !s.peek.cards.includes(sel.peek)) sel.peek = null;
    if (!s.rift || !s.rift.shares) sel.share = null;
    if (sel.pile && sel.pile !== 'source' && !s.array.includes(sel.pile)) sel.pile = null;
  }
  const mineNow = !!live.table && inPlay(live.table) && seat() >= 0 && actor(live.table) === seat();
  if (mineNow && !wasMine && navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(80);
  wasMine = mineNow;
  if (playing) { keepAwake(); if (!solo()) room.stay(me); }
  const board = playing && !(s.phase === 'over' && !lookBack);
  document.body.classList.toggle('ct-playing', board);
  const down = main.querySelector('.ct-dock .ct-hand')?.scrollTop; // a very full hand scrolls: stay where it was
  put(clear(main), !code ? lobby()
    : game.version && !canReplay(game.version) ? panel(h('p', null, S.update), btn(S.reload, () => location.reload(), 'primary'))
      : !playing ? waiting() : board ? table(s) : results(s));
  if (down) { const hand = main.querySelector('.ct-dock .ct-hand'); if (hand) hand.scrollTop = down; }
  if (at) { const again = main.querySelector(`[data-fk="${CSS.escape(at)}"]`); if (again) again.focus({ preventScroll: true }); }
  if (code && live.table && seat() >= 0) store.set('table:open', { code, at: Date.now() }); // the site's other pages then offer a way back
  document.title = (mineNow ? '● ' : '') + S.title + ' · ' + SITE.title;
}

let seen = 0; // how many moves the page has shown
/** Connect to the room in `code`. */
async function enter() {
  if (room) room.close();
  loaded = false; seen = 0; view = 0; viewing = null; past = null; moves = []; live = game = { seats: [], notes: [], answers: {}, trials: [], steps: [], table: null, undo: null, fixed: null };
  room = await openRoom(code, {
    onMoves(all) {
      const old = live.table;
      moves = all; past = null;
      const count = moves.length;
      live = game = replay(moves); loaded = true;
      if (error === S.computer.stuck) error = null; // drive() tries again, or another device has moved for it
      if (solo() && game.table && count !== seen && (!seen || !['note', 'unnote'].includes(moves.at(-1).t))) {
        const p = nextSeat(game.table);
        if (p !== seat()) { view = p; sel = none(); scrollTo(0, 0); }
      }
      seen = count;
      if (seat() >= 0) store.set('table:last', code);
      if (old && game.table && old.seed !== game.table.seed) { sel = none(); lookBack = false; openBooks = []; detail = false; turnsOpen = false; draft = null; }
      if (viewing != null) { game = gameAt(viewing); if (game === live) viewing = null; }
      paint();
      drive();
    },
    onHere() { if (loaded && live.table && viewing == null && document.querySelector('.ct-bar') && notice(live.table) !== noticed) paint(); },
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
