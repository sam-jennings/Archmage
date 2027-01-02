// Turns one finished game from the online card table into a session note and a row of playtests/results.md.
// Text only: reading the table and writing files is in write-up.mjs.
import { fullDeck, pastGames, replay, score, story, summary, winner, TEST_RULES } from '../../web-apps/v2/table/game.js';
import { S } from '../../web-apps/v2/table/strings.en.js';
import { RULES } from '../../web-apps/v2/data/current.js';

const NTH = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
const nth = (n) => NTH[n - 1];
const joined = (list) => (list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list.at(-1));
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const signed = (n) => (n < 0 ? '-' : '+') + Math.abs(n);

/** How many games a room has had dealt. */
export const gamesIn = (moves) => replay(moves).deals.length;

/** Game number `number` (from 1), with the notes and answers added after the next deal. Null if it isn't there. */
export function pickGame(moves, number) {
  const { deals } = replay(moves);
  if (!deals[number - 1]) return null;
  const game = replay(moves.slice(0, deals[number]?.n ?? moves.length));
  return pastGames(moves).find((x) => x.table.startedAt === game.table.startedAt) || game;
}

/** Who sat where, and who Sam is: the only person, or `me` when there were more. */
export function seating(game, me = null) {
  const seats = game.seats.slice(0, game.table.players.length);
  const people = seats.flatMap((x, i) => (x.bot ? [] : [i]));
  // One person playing every seat: the table adds ~2, ~3 to that person's own id.
  const alone = people.length > 1 && new Set(people.map((i) => seats[i].id.split('~')[0])).size === 1;
  const sam = alone ? null : people.length === 1 ? people[0] : me;
  let other = 1; let computer = 0;
  // People are never named: the repository is public.
  const names = seats.map((x, i) => (x.bot ? (/^Computer( \d)?$/.test(x.name) ? x.name : `Computer ${++computer}`) : alone ? `Player ${i + 1}` : i === sam ? 'Sam' : `Player ${++other}`));
  return { names, people, alone, sam, bots: seats.filter((x) => x.bot).length, typed: seats.map((x) => x.name) };
}

/** Typed text, made safe to publish: other people's names and the table code taken out, on one line, no markup. */
export function clean(text, who, code = '') {
  let out = text.replace(/\s+/g, ' ').trim();
  who.typed.forEach((name, i) => {
    if (who.names[i] === name || name.trim().length < 2) return;
    const word = name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`(?<![\\p{L}\\p{N}])${word}(?![\\p{L}\\p{N}])`, 'giu'), who.names[i]);
  });
  if (code) out = out.replaceAll(code, '(table code)');
  return out.replace(/[<>|*_`[\]\\]/g, '\\$&');
}

const GAMES = { schism: 'The Schism', schools: 'The Schools', rites: 'The Last Rites', duels: 'Spell Duels', seals: 'Rituals & Mastery Seals' };
/** "Plain game", "Plain game, test rules" or "The Schools". */
export function gameName(s) {
  const on = s.rules || [];
  const test = TEST_RULES.every((k) => on.includes(k));
  const more = on.filter((k) => !test || !TEST_RULES.includes(k)).map((k) => S.switches.rules[k].name);
  return [GAMES[s.expansion] || 'Plain game', test && 'test rules', ...more].filter(Boolean).join(', ');
}

/** Everything the note and the table need, worked out once. */
export function facts(game, me = null) {
  const s = game.table; const who = seating(game, me); const n = s.players.length;
  const r = summary(s); const h = story(game.steps);
  const order = s.players.map((_, i) => (s.first + i) % n); // seats in turn order
  const totals = r.players.map((p) => p.total);
  const won = winner(s);
  const finish = (i) => { // "won", "3rd", "joint last"
    const above = totals.filter((x) => x > totals[i]).length; const same = totals.filter((x) => x === totals[i]).length;
    if (!above) return same === 1 || won === i ? 'won' : won == null ? 'joint 1st' : '2nd on the tiebreak';
    const place = above + same === n ? 'last' : nth(above + 1);
    return same > 1 ? `joint ${place}` : place;
  };
  const turns = (i, dry) => h.turns.filter((x) => x.p === i && !x.rift && x.dry === dry).length;
  const started = new Date(s.startedAt); const pad = (x) => String(x).padStart(2, '0');
  return { s, who, n, r, h, order, totals, finish, turns, deck: fullDeck(n, s.rules || []).length, assists: s.log.filter((e) => e.k === 'assist').length,
    date: `${started.getFullYear()}-${pad(started.getMonth() + 1)}-${pad(started.getDate())}`, place: who.sam == null ? null : order.indexOf(who.sam) + 1,
    level: who.bots ? S.computer.levels[game.level || 'steady'][0] : null };
}

const against = (f) => (f.who.alone ? 'Sam in every seat' : joined([...f.who.names.filter((x) => /^Player /.test(x)), ...(f.who.bots ? [`${plural(f.who.bots, 'computer')}, ${f.level}`] : [])]));

/** This game's row for results.md. */
export const rowFor = (f, session, note = '') => ({
  session: String(session), date: f.date, players: String(f.n), against: against(f), game: gameName(f.s),
  place: f.place ? nth(f.place) : '', score: f.who.sam == null ? '' : String(f.totals[f.who.sam]), finish: f.who.sam == null ? '' : f.finish(f.who.sam),
  scores: f.order.map((i) => f.totals[i]).join(', '), rounds: `${f.r.rounds} + ${f.r.droughtRounds}`, minutes: String(f.r.minutes ?? ''), note,
});

const spellCell = (p, kind) => {
  const sizes = new Map();
  for (const sp of p.spells.filter((x) => (x.kind || null) === kind)) { const k = `${plural(sp.size, 'card')} (${sp.pts})`; sizes.set(k, (sizes.get(k) || 0) + 1); }
  return [...sizes].map(([k, n]) => (n === 1 ? k : n === 2 ? `${k} twice` : `${k} ${WORDS[n] || n} times`)).join(', ') || 'none';
};

/** The session note, with everything the saved game can say. */
export function noteFor(game, f, session, code = '') {
  const { s, who, r, h, order, totals, n } = f;
  const name = (i) => who.names[i]; const sam = who.sam;
  const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((x) => `| ${x.join(' | ')} |`)];
  const each = (label, of) => [label, ...order.map((i) => String(of(r.players[i], h.players[i], i)))];
  const any = (list) => list.some((x) => x);

  const seat = f.place === 1 ? 'going first' : f.place === n ? 'going last' : f.place ? `going ${nth(f.place)}` : null;
  const company = who.alone ? `solo test, Sam in all ${WORDS[n]} seats` : who.people.length === 1 ? `solo against ${who.bots === 1 ? 'a computer player' : `${WORDS[who.bots]} computer players`}` : `with ${against(f)}`;
  const title = `Session ${session} — ${f.date} (${[company, gameName(s).replace('Plain game', 'plain game'), seat].filter(Boolean).join(', ')})`;
  const others = order.filter((i) => i !== sam).map((i) => totals[i]).sort((a, b) => b - a);
  const time = r.minutes ? `, in ${plural(r.minutes, 'minute')}` : '';
  const how = sam == null ? null : f.finish(sam);
  const verdict = sam == null ? `${joined(order.map((i) => `${name(i)} ${totals[i]}`))}${time}.`
    : `Sam ${how === 'won' ? 'won' : `came ${how.replace('1st', 'first').replace('2nd', 'second').replace('3rd', 'third').replace('4th', 'fourth').replace('5th', 'fifth')}`} with ${totals[sam]} against ${joined(others)}${time}.`;

  const left = s.log.findLast((e) => e.k === 'ended')?.left;
  const emptied = r.emptiedBy == null ? null : r.emptiedBy === s.first ? `${name(s.first)} went first and emptied the Source in round ${r.rounds}.` : `${name(s.first)} went first and ${name(r.emptiedBy)} emptied the Source in round ${r.rounds}.`;
  const story1 = [
    emptied || `${name(s.first)} went first.`,
    h.droughtAt && r.minutes ? `The Drought began after ${h.droughtAt} of the ${r.minutes} minutes.` : null,
    h.leads ? `The lead changed ${h.leads === 1 ? 'once' : h.leads === 2 ? 'twice' : `${h.leads} times`}.` : 'The lead never changed hands.',
    left ? `The end check stopped the game with ${plural(left, 'card')} left.` : null,
  ].filter(Boolean).join(' ');

  const P = r.players;
  const rows = [
    each('Place in turn order', (_, __, i) => nth(order.indexOf(i) + 1)),
    ...['perfect', 'transfiguration', 'enchantment', 'conjuration'].map((k) => each(RULES.spells[k].name, (p) => spellCell(p, k))),
    any(P.map((p) => p.spells.some((x) => !x.kind))) ? each('Cards that make no spell', (p) => spellCell(p, null)) : null,
    s.expansion === 'schools' ? each('School', (p) => S.schools[p.school]?.name || p.school) : null,
    s.expansion === 'schools' ? each('School bonus (Lean)', (p) => signed(p.lean)) : null,
    s.expansion === 'rites' ? each('Points from Rites', (p) => signed(p.ritePts)) : null,
    each('**Total**', (p) => `**${p.total}**`),
    each('Turns before and in the Drought', (_, __, i) => `${f.turns(i, false)} + ${f.turns(i, true)}`),
    each('Cards in Spellbook', (p) => p.cards),
    each('Cards left in hand', (_, x) => x.hand),
    each('Spells cast', (p) => p.cast),
    each('Cards drawn by spells', (_, x) => x.drawn),
    each('Cards discarded by spells', (p) => p.discards),
    s.expansion === 'schism' ? null : each('Cards taken from the Array before the Drought', (_, x) => x.array),
    each('Learning actions', (_, x) => x.learn + x.empower + x.reshape + x.unlearn),
    each('Most counters', (_, x) => Math.max(...x.counters.map((c) => c.n))),
    each('Points in the last turn', (_, x) => signed(x.lastTurn)),
  ].filter(Boolean);

  const inBooks = P.reduce((a, p) => a + p.cards, 0); const inHand = h.players.reduce((a, x) => a + x.hand, 0); const rest = f.deck - inBooks - inHand;
  const check = P.every((p, i) => p.total === score(s, i) && p.total === p.spells.reduce((a, x) => a + x.pts, 0) + p.lean + p.ritePts) && rest >= 0;

  const when = (x) => (x.phase === 'over' ? 'after the game' : ['main', 'drought'].includes(x.phase) ? `round ${x.round}${x.phase === 'drought' ? ', Drought' : ''}` : 'before the first turn');
  const said = (i) => [
    ...Object.entries(S.survey).filter(([q]) => game.answers[i]?.[q]).map(([q, v]) => { const a = game.answers[i][q]; return `- ${v.short}: ${v.options ? v.options[a] : v.ends ? `${a} out of 5` : `"${clean(a, who, code)}"`}`; }),
    ...game.notes.filter((x) => x.p === i).map((x) => `- "${clean(x.text, who, code)}" (${when(x)})`),
  ];
  const thoughts = who.alone ? [['Sam', s.players.flatMap((_, i) => said(i))]] : who.people.map((i) => [name(i), said(i)]);
  const trials = game.trials.filter((x) => x.run).map(({ run }) => `- ${clean(run.pack, who, code)}: ${run.pts.map((p, i) => `${name(i)} ${p}`).join(', ')}. ${run.win.length > 1 ? 'Shared by' : 'Won by'} ${joined(run.win.map(name))}.`);

  return [
    '---', `title: ${title}`, 'type: playtest-session', `date: ${f.date}`,
    `players: ${n} (${who.alone ? 'Sam played every seat' : ['Sam', ...who.names.filter((x) => /^Player /.test(x)), ...(who.bots ? [`${plural(who.bots, 'computer player')}, ${f.level} level`] : [])].join(', ')})`,
    `version: rulebook v${RULES.version}, online card table, ${gameName(s).replace('Plain game', 'plain game')}`,
    ...(f.assists ? [`assisted: computer Collection recommendation (${f.assists})`] : []),
    `goal: ${gameName(s)} at ${n} players${f.place ? ` from the ${f.place === n ? 'last' : ['first', 'second', 'third', 'fourth', 'fifth'][f.place - 1]} seat` : ''}`,
    `verdict: ${verdict}`, '---', '',
    `# Session ${session} — ${f.date}`, '',
    'Source: the saved game, written up by `tools/game-write-up/write-up.mjs`.', '',
    ...(f.assists ? [`**Computer-assisted:** ${plural(f.assists, 'Collection recommendation')} requested during the game.`, ''] : []),
    ...(who.people.length === 1 || who.alone ? ['**Solo, so keep it apart from games against other people.**', ''] : []),
    '## Result', '', story1, '', ...table(['', ...order.map(name)], rows), '',
    '### Score by round', '', ...table(['', ...h.rounds.map((_, i) => (h.droughtRound != null && i + 1 > h.droughtRound ? `${i + 1} (Drought)` : String(i + 1)))], order.map((i) => [name(i), ...h.rounds.map((x) => x[i])])), '',
    check ? `The figures are consistent: each total matches its spells, and ${plural(inBooks, 'card')} in Spellbooks, ${inHand} in hand and ${rest} left over make the ${f.deck} in the deck.` : '**The figures do not add up. Check this game before using it.**', '',
    ...(trials.length ? ['## Ascension Trials', '', ...trials, ''] : []),
    ...thoughts.flatMap(([x, lines]) => [`## What ${x} thought`, '', ...(lines.length ? lines : ['No notes or answers were left at the table.']), '']),
    '## Reading it', '', 'Not written yet.', '',
  ].join('\n');
}

// ---------- playtests/results.md ----------
const COLUMNS = [['session', 'Session'], ['date', 'Date'], ['players', 'Players'], ['against', 'Against'], ['game', 'Game'], ['place', 'Sam went'], ['score', "Sam's score"], ['finish', 'Sam finished'], ['scores', 'All scores, in turn order'], ['rounds', 'Rounds before + in the Drought'], ['minutes', 'Minutes'], ['note', 'Note']];
export const LEAVE_OUT = 'Not counted';

/** The rows already in results.md. Stops rather than lose one it can't read. */
export function readRows(text) {
  const at = text.indexOf('## Every game'); if (at < 0) throw new Error('playtests/results.md has no "## Every game" section, so it was left alone.');
  return text.slice(at).split(/\r?\n/).filter((x) => x.startsWith('|')).slice(2).map((line) => {
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
    if (cells.length !== COLUMNS.length) throw new Error(`playtests/results.md has a row that can't be read, so it was left alone: ${line}`);
    return Object.fromEntries(COLUMNS.map(([k], i) => [k, cells[i]]));
  });
}

/** Adds the row, or replaces the one for the same session; a note typed in the table is kept. */
export function withRow(rows, row) {
  const old = rows.find((x) => x.session === row.session);
  return [...rows.filter((x) => x !== old), { ...row, note: row.note || old?.note || '' }].sort((a, b) => a.session - b.session);
}

export function resultsPage(rows) {
  const line = (cells) => `| ${cells.join(' | ')} |`; const rule = (n) => `|${Array(n).fill('---').join('|')}|`;
  const counted = rows.filter((x) => /computer/.test(x.against) && !/Player/.test(x.against) && x.place && !x.note.startsWith(LEAVE_OUT));
  const groups = new Map();
  for (const x of counted) { const k = [x.players, x.game, x.against, x.place].join('|'); groups.set(k, [...(groups.get(k) || []), x]); }
  const mean = (list) => (list.reduce((a, b) => a + b, 0) / list.length).toFixed(1).replace(/\.0$/, '');
  const summaryRows = [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([k, list]) => {
    const all = list.map((x) => ({ me: +x.score, rest: x.scores.split(',').map(Number) }));
    const best = all.map(({ me, rest }) => { const others = [...rest]; others.splice(others.indexOf(me), 1); return Math.max(...others); });
    return line([...k.split('|'), list.length, list.filter((x) => x.finish === 'won').length, list.filter((x) => /last$/.test(x.finish)).length, mean(all.map((x) => x.me)), mean(best)]);
  });
  const out = rows.filter((x) => x.note.startsWith(LEAVE_OUT)).map((x) => x.session);
  return [
    '---', 'title: Results of every logged game', 'type: playtest-results', 'goal: every logged game in one place', 'verdict: see the tables', '---', '', '# Results of every logged game', '',
    'Kept up by `tools/game-write-up/write-up.mjs`, which rewrites this page. Only the Note column is safe to edit by hand.', '',
    '## Against the computer, by seat', '',
    ...(summaryRows.length ? [line(['Players', 'Game', 'Against', 'Sam went', 'Games', 'Won', 'Came last', "Sam's average", 'Best other score, average']), rule(9), ...summaryRows] : ['No games to count yet.']), '',
    `With fewer than about ten games in a line, read it as a tally, not a pattern.${out.length ? ` Left out: ${out.length === 1 ? 'session' : 'sessions'} ${joined(out)} (see the notes below).` : ''}`, '',
    '## Every game', '', line(COLUMNS.map(([, x]) => x)), rule(COLUMNS.length), ...rows.map((x) => line(COLUMNS.map(([k]) => x[k]))), '',
  ].join('\n');
}
