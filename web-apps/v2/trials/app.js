// ASCENSION TRIALS COMPANION — controller. Owns the session, storage and the two modes;
// views.js draws. Rules come only from the chosen package (rulesets/), never from here.
import '../assets/js/app.js';
import { h, clear, put, store, RULES } from '../assets/js/ui.js';
import { deckProfile } from '../data/current.js';
import { TRIALS_STRINGS } from './strings.en.js';
import { makeT, entryParts } from './describe.js';
import { DEFAULT_RULESET_ID, loadRuleset, findRuleset, isOffered, playableCounts, optionValues, rulesetStamp } from './rulesets/index.js';
import { newSession, reduce, tableStates, resolveSession } from './state.js';
import { isActive } from './engine/legality.js';
import { render as renderViews } from './views.js';
import { fromHash, tableSession, tableRoom, tableRoomCode, sameBooks, adoptResult, tableRun, tableOf, isTable } from './from-table.js';

const T = makeT(TRIALS_STRINGS);
const main = document.getElementById('main');
const query = new URLSearchParams(location.search);

// ── What this phone remembers ───────────────────────────────────────────────────────
const KEY = { session: 'trials:session', table: 'trials:table', record: 'trials:record', pack: 'trials:pack', me: 'trials:me', room: 'trials:room' };
// Who this phone is in a room, and its sealed allocation. With ?net=local (several tabs of
// one browser standing in for several phones) each TAB must be its own wizard, so that
// identity lives in the tab; otherwise it lives on the phone and survives a restart.
const LOCAL_NET = query.get('net') === 'local';
const seat = !LOCAL_NET ? store : {
  get(key, fallback) { try { const raw = sessionStorage.getItem('ad2:' + key); return raw == null ? fallback : JSON.parse(raw); } catch { return fallback; } },
  set(key, value) { try { sessionStorage.setItem('ad2:' + key, JSON.stringify(value)); } catch { /* ignore */ } },
};
const remembered = () => store.get(KEY.pack, null);

function startingPack() {
  const fromUrl = query.get('ruleset');
  if (fromUrl && findRuleset(fromUrl)) return { rulesetId: fromUrl, options: {} };
  const saved = remembered();
  if (saved && isOffered(saved.rulesetId)) return saved;
  return { rulesetId: DEFAULT_RULESET_ID && findRuleset(DEFAULT_RULESET_ID) ? DEFAULT_RULESET_ID : null, options: {} };
}

// A finished game from the shared card table. It is kept apart from the pass-and-play game stored here.
let table = fromHash(location.hash);
const sessionKey = () => (table ? KEY.table : KEY.session);
let session = store.get(sessionKey(), null);
if (query.get('room')) session = null; // a join link never disturbs a pass-and-play game stored here
// The same Spellbooks may already have been played here from a link that wasn't this table's: keep that result.
let adopted = null;
if (table && isTable(table.from) && !table.me && !(session && session.from === table.from)) {
  for (const key of [KEY.table, KEY.session]) {
    const saved = store.get(key, null);
    const result = saved && findRuleset(saved.rulesetId) ? adoptResult(table, saved) : null;
    if (result) { const { seats, ...kept } = result; session = kept; adopted = { from: saved.from, seats }; store.set(KEY.table, session); break; }
  }
}
if (table) { if (!session || session.v !== 1 || session.from !== table.from || (session.rulesetId && !findRuleset(session.rulesetId))) session = tableSession(table, startingPack()); }
else if (!session || session.v !== 1 || session.mode !== 'pass' || (session.rulesetId && !findRuleset(session.rulesetId))) session = newSession(startingPack());
else if (query.get('ruleset') && findRuleset(query.get('ruleset')) && session.phase !== 'results' && session.rulesetId !== query.get('ruleset')) session = reduce(session, { type: 'set-ruleset', rulesetId: query.get('ruleset'), options: {} });

// Screen state that is never stored: who is holding the phone, open editors, messages.
const ui = {
  mode: query.get('room') ? 'net' : 'pass', arriving: !!(table && table.me),
  holder: null, gate: null, confirmLock: false, confirmBack: false, powerOpen: false,
  bookFor: null, entry: 'cards', cards: [], energy: null, quick: { type: 'conjuration', size: 3, energy: null },
  revealed: 0, display: false, seals: null, error: null, nameDraft: '', codeDraft: (query.get('room') || '').toUpperCase(), busy: false, copied: false,
};
const net = { api: null, code: null, me: table && table.me ? table.me : seat.get(KEY.me, null), room: null };

/** Do these Spellbooks come from a deck with Echo in it? The card table can try Echo with three or four players. */
const needsEcho = (books) => {
  const spells = Object.values(books || {}).flatMap((list) => list || []);
  const cards = spells.flatMap((sp) => sp.cards || []);
  return cards.some((c) => c.e === 'echo') || cards.filter((c) => c.e === 'wild').length > 2 || spells.some((sp) => sp.type === 'enchantment' && sp.size > 4);
};

// ── Derived context for the views ───────────────────────────────────────────────────
function context() {
  const ruleset = session.rulesetId ? loadRuleset(session.rulesetId, session.options) : null;
  const n = session.players.length;
  const group = RULES.players.groups.find((g) => n >= g.min && n <= g.max) || RULES.players.groups[0];
  const energyName = (key) => (RULES.energies.find((e) => e.key === key) || {}).name;
  const domainName = (id) => energyName(id) || (T('domains.' + id).startsWith('domains.') ? id : T('domains.' + id));
  return {
    T, session, ui, net, ruleset, n,
    config: ruleset && ruleset.config,
    counts: ruleset ? playableCounts(ruleset) : [],
    states: ruleset ? tableStates(session, ruleset) : {},
    deck: deckProfile((n === 3 || n === 4) && needsEcho(session.books) ? RULES.players.groups.at(-1).id : group.id),
    me: session.mode === 'net' ? net.me : null,
    isHost: session.mode !== 'net' || (session.net && session.net.host === net.me),
    domainName,
    trialName: (id) => (ruleset && ruleset.ui.trials[id] ? ruleset.ui.trials[id].name : id),
    playerName: (id) => (session.players.find((p) => p.id === id) || { name: '?' }).name,
    fromTable: !!table,
    record: table && ruleset && sameBooks(table, session) ? { players: table.players, link: '../table/index.html' + (isTable(table.from) ? '#' + tableOf(table.from).code : ''), guess: record.guess[ruleset.id], fair: record.fair[runId()], state: ui.logged } : null,
    guess, fair, retryLog: () => { record.sent = {}; logRun(); }, tableAgain,
    act, set, choosePack, netCreate, netJoin, netLeave, netTable, onePhone,
  };
}

function paint() {
  const active = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fk : null;
  document.body.classList.toggle('tr-display', ui.display && session.phase === 'results');
  put(clear(main), renderViews(context()));
  if (active) {
    // Keep the keyboard where it was. A stepper button that has just reached its limit is
    // disabled, so fall back to the number beside it.
    const find = (fk) => main.querySelector(`[data-fk="${CSS.escape(fk)}"]`);
    let again = find(active);
    if (again && again.disabled) again = find(active.replace(/(all|[+-])$/, '='));
    if (again) again.focus({ preventScroll: true });
  }
}

/** Change screen state only. */
function set(patch) { Object.assign(ui, patch); paint(); }

const fail = (error) => { ui.busy = false; ui.error = error && error.code ? error.code : 'network'; paint(); };

/** Change the game. Pass-and-play: reduce and save. Networked: send the public part to the room. */
function act(action, uiPatch = {}) {
  ui.error = null;
  let next;
  try { next = reduce(session, action); } catch (error) { Object.assign(ui, uiPatch); ui.error = error.code || 'unknown'; return paint(); }
  Object.assign(ui, uiPatch);
  if (session.mode !== 'net') {
    session = next;
    if (action.type === 'reveal') { ui.revealed = 0; if (table) session.run = 'p' + Date.now().toString(36); }
    if (ui.mode !== 'net') store.set(sessionKey(), session);
    paint();
    return logRun();
  }
  const api = net.api; const me = net.me;
  const sent = {
    'add-spell': () => api.setBook(next.books[me]), 'remove-spell': () => api.setBook(next.books[me]),
    'remove-player': () => api.remove(action.playerId),
    'set-ruleset': () => api.setRuleset(action.rulesetId, action.options),
    'start-allocation': () => api.startAllocation(), 'back-to-books': () => api.backToBooks(),
    lock: () => api.seal(), unlock: () => api.unseal(), reveal: () => { ui.revealed = 0; return api.reveal(); }, rematch: () => api.rematch(),
  }[action.type];
  if (sent) return Promise.resolve(sent()).catch(fail);
  // Everything else is this phone's own allocation, which stays on this phone.
  api.setAllocation(next.allocations[me]);
}

/** Host setting: pick the rules package and its options. Remembered on this phone. */
function choosePack(rulesetId, options = {}) {
  const base = findRuleset(rulesetId);
  if (!base) return;
  const chosen = optionValues(base, options);
  store.set(KEY.pack, { rulesetId, options: chosen });
  act({ type: 'set-ruleset', rulesetId, options: chosen });
}

// ── Networked play (loaded only when chosen) ────────────────────────────────────────
async function openRoom(code) {
  const { connectRoom } = await import('./net/room.js');
  let transport;
  if (LOCAL_NET) transport = (await import('./net/transport-memory.js')).localRoom(code);
  else { const fb = await import('./net/transport-firebase.js'); transport = fb.firebaseRoom(await fb.findDatabaseUrl(), code); }
  if (!net.me) { net.me = (await import('./net/room.js')).newId(); seat.set(KEY.me, net.me); }
  const kept = { get: (k, f) => seat.get('trials:' + code + ':' + k, f), set: (k, v) => seat.set('trials:' + code + ':' + k, v) };
  let last = null;
  net.code = code;
  net.api = connectRoom({ transport, store: kept, meId: net.me, onError: (e) => { if (e.code === 'offline') { ui.error = 'offline'; paint(); } else fail(e); },
    onChange: (s, room) => {
      net.room = room;
      if (!s.players.some((p) => p.id === net.me)) return; // not seated (yet)
      if (last !== 'results' && s.phase === 'results') { ui.revealed = 0; ui.logged = null; }
      last = s.phase;
      if (ui.error === 'offline') ui.error = null;
      session = s; ui.busy = false; paint();
      // Every phone checks every seal for itself.
      if (s.phase === 'results' && !ui.seals) net.api.verify().then((seals) => { ui.seals = seals; paint(); });
      if (s.phase !== 'results') ui.seals = null;
      logRun();
    } });
  return net.api;
}
async function netCreate(name) {
  if (!name.trim()) return set({ error: 'no-name' });
  if (!session.rulesetId) return set({ error: 'no-ruleset' });
  set({ busy: true, error: null });
  const { roomCode } = await import('./net/room.js');
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = roomCode();
    try {
      const api = await openRoom(code);
      await api.create({ name: name.trim().slice(0, 24), rulesetId: session.rulesetId, options: session.options });
      seat.set(KEY.room, code); api.start();
      return;
    } catch (error) { if (error.code !== 'room-exists') return fail(error); }
  }
  fail({ code: 'room-exists' });
}
async function netJoin(code, name, rejoin = false) {
  if (!rejoin && !name.trim()) return set({ error: 'no-name' });
  set({ busy: true, error: null });
  try {
    const api = await openRoom(code);
    await api.join({ name: name.trim().slice(0, 24) });
    seat.set(KEY.room, code); api.start();
  } catch (error) { if (rejoin) { seat.set(KEY.room, null); ui.busy = false; paint(); } else fail(error); }
}
// ── Back to the card table's playtest log ───────────────────────────────────────────
// What this device guessed and thought, and which plays it has already sent. `guess` goes by
// package, the rest by play.
let record = seat.get(KEY.record, null);
if (record && adopted && adopted.from && record.from === adopted.from) {
  record = { from: table.from, guess: Object.fromEntries(Object.entries(record.guess).map(([pack, n]) => [pack, adopted.seats.indexOf(n)])), fair: record.fair, sent: {} };
  seat.set(KEY.record, record);
}
if (!record || !table || record.from !== table.from) record = { from: table && table.from, guess: {}, fair: {}, sent: {} };
// The log gained each player's allocation (2): send a result it already has once more, to fill it in.
if (record.v !== 2) { record.sent = {}; record.v = 2; }
record.sent = Object.fromEntries(Object.entries(record.sent).filter(([, v]) => v !== 'sending')); // cut off by a reload: send again
const keepRecord = () => { if (table) seat.set(KEY.record, record); };
function runId() { return session.mode === 'net' ? 'n' + net.code + (session.net ? session.net.round : 1) : session.run || 'p'; }
let line = Promise.resolve(); // one message at a time
/** Add a line to the table's room, about the game it came from, even if a new one has been dealt since. */
async function tellTable(data) {
  const { code, at } = tableOf(table.from);
  const p = Math.max(0, table.players.findIndex((x) => x.id === table.me));
  const { openRoom: openTable } = await import('../table/net.js');
  let moves = null; let arrived;
  const ready = new Promise((done, failed) => { arrived = done; setTimeout(() => failed(new Error('timeout')), 12000); });
  const room = await openTable(code, { onMoves(list) { moves = list; arrived(); }, onOnline() {} });
  try {
    await ready;
    return await room.push({ t: 'trials', p, g: at, at: Date.now(), ...data }, () => moves.some((m) => m.t === 'start' && m.at === at));
  } finally { room.close(); }
}
/** Send this play's result once. Every device sends its own guess along. */
function logRun() {
  if (LOCAL_NET || !table || session.phase !== 'results' || !session.rulesetId || !sameBooks(table, session)) return;
  if (!isTable(table.from)) { if (ui.logged !== 'elsewhere') { ui.logged = 'elsewhere'; paint(); } return; }
  const id = runId();
  if (record.sent[id]) { if (!ui.logged) { ui.logged = record.sent[id]; paint(); } return; }
  record.sent[id] = 'sending'; // not kept until it has worked
  ui.logged = 'sending'; paint();
  const { ruleset, config, n, trialName, domainName } = context();
  const run = tableRun(table, resolveSession(session, ruleset), { pack: rulesetStamp(ruleset), trials: config.trials.filter((tr) => isActive(tr, n)).map((tr) => ({ id: tr.id, name: trialName(tr.id) })), parts: (e) => entryParts(T, config, e, domainName), name: (d) => (d === 'wild' ? T('wild') : domainName(d)) });
  say({ id, run, guess: record.guess[ruleset.id], fair: record.fair[id] }, id);
}
function say(data, id) {
  line = line.then(() => tellTable(data)).then((ok) => { record.sent[id] = ui.logged = ok ? 'sent' : 'closed'; keepRecord(); }, () => { delete record.sent[id]; ui.logged = 'failed'; }).then(paint);
}
function guess(seatNo) { record.guess[session.rulesetId] = seatNo; keepRecord(); paint(); }
function fair(value) { const id = runId(); record.fair[id] = value; keepRecord(); if (!isTable(table.from)) return paint(); ui.logged = 'sending'; paint(); say({ id, fair: value }, id); }
/** The same Spellbooks again, to try another rules package. */
function tableAgain() {
  Object.assign(ui, { revealed: 0, display: false, bookFor: null, logged: null, error: null });
  if (session.mode === 'net') return net.api.sameBooks().catch(fail);
  session = tableSession(table, startingPack());
  store.set(sessionKey(), session);
  paint();
}

/** From the card table, a phone each: everyone's link leads to the same room, and whoever arrives first fills it. */
async function netTable() {
  set({ busy: true, error: null });
  const first = table.players[0].id === table.me;
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = tableRoomCode(table.from, attempt);
    try {
      const api = await openRoom(code);
      if (!(await api.enter(tableRoom(table, first ? startingPack() : {})))) continue;
      ui.arriving = false; ui.mode = 'net';
      api.start();
      return;
    } catch (error) { return fail(error); }
  }
  fail({ code: 'room-exists' });
}
/** From the card table, but everyone shares this phone after all. */
function onePhone() {
  session = tableSession(table, startingPack());
  set({ arriving: false, busy: false, error: null });
}
/** Back to an ordinary visit: a refresh no longer returns to the card table's game. */
function forgetTable() {
  if (!table) return;
  table = null; net.me = seat.get(KEY.me, null);
  history.replaceState(null, '', location.pathname + location.search);
}
function netLeave() {
  if (net.api) net.api.stop();
  net.api = null; net.code = null; net.room = null;
  if (table) forgetTable(); else seat.set(KEY.room, null);
  session = newSession({ ...startingPack(), mode: 'pass' });
  set({ mode: 'net', busy: false, error: null });
}

paint();
// A refresh in the middle of a networked game puts this phone back in its seat.
const lastRoom = seat.get(KEY.room, null);
if (table) { if (table.me) netTable(); else logRun(); }
else if (lastRoom && net.me && (!query.get('room') || query.get('room').toUpperCase() === lastRoom)) { ui.mode = 'net'; netJoin(lastRoom, '', true); }
