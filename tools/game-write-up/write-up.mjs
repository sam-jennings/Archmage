#!/usr/bin/env node
// Writes up one finished game from the online card table: a session note in playtests/, and a row in playtests/results.md.
// No dependencies, and no AI: it only reads the saved game.
//
//   node tools/game-write-up/write-up.mjs CODE [GAME]      GAME is its number in the log, needed if the table had more than one
//     --me=SEAT      which seat was Sam, when several people played (it lists them if needed)
//     --session=N    use this session number; if that note exists it is left alone and only the results row is refreshed
//     --dry          show the note and the row without saving anything
//     --room=FILE    read a saved room instead of the table's database
//
// Only for Sam's own games: playtests/ is public, and testers' games stay out of it. Table codes are never written there.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canReplay } from '../../web-apps/v2/table/game.js';
import { facts, gamesIn, noteFor, pickGame, readRows, resultsPage, rowFor, seating, withRow } from './note.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const stop = (why) => { console.error(why); process.exit(1); };
const args = process.argv.slice(2); const flag = (k) => args.find((x) => x.startsWith(`--${k}=`))?.slice(k.length + 3);
const [typed, number] = args.filter((x) => !x.startsWith('--')); const code = (typed || '').toUpperCase(); const dry = args.includes('--dry');
if (!/^[A-Z]{6}$/.test(code) || args.length && args.some((x) => x.startsWith('--') && !/^--(dry|me=\d|session=\d+|room=.+)$/.test(x)) || (number && !/^[1-9]\d*$/.test(number))) stop('Usage: node tools/game-write-up/write-up.mjs CODE [GAME] [--me=SEAT] [--session=N] [--dry]');

// The saved game. Only ever read this database: people are playing on it. The copy goes where git ignores it.
const copies = path.join(root, 'outputs/game-reviews'); const saved = flag('room') ? path.resolve(flag('room')) : path.join(copies, `${code}-room.json`);
if (!flag('room')) {
  let text = null;
  try { const r = await fetch(`https://archmage-trials-default-rtdb.firebaseio.com/rooms/ct-${code}.json`); if (r.ok) text = await r.text(); } catch { /* offline: use the copy */ }
  if (text?.trim() === 'null') stop('There is no table with that code.');
  if (text) { mkdirSync(copies, { recursive: true }); writeFileSync(saved, text); } else if (existsSync(saved)) console.log("Couldn't reach the table, so this uses the copy saved earlier."); else stop("Couldn't reach the table. Check the internet connection and try again.");
}
const room = JSON.parse(readFileSync(saved, 'utf8')); const moves = Object.keys(room.m || {}).sort().map((k) => JSON.parse(room.m[k]));

const count = gamesIn(moves);
if (!count) stop('No game has been dealt at this table.');
if (!number && count > 1) stop(`This table has ${count} games. Add the number from the log, such as: ${code} ${count}`);
const game = pickGame(moves, +(number || 1));
if (!game) stop(`This table has only ${count} game${count === 1 ? '' : 's'}.`);
if (!canReplay(game.version)) stop('This game was dealt by an older version of the table, which can no longer be read back.');
if (game.table.phase !== 'over') stop('This game is not finished.');
const me = flag('me') == null ? null : +flag('me'); const who = seating(game, me);
if (!who.alone && !who.people.includes(who.sam)) stop(`Which seat was Sam? Run it again with one of these:\n${who.people.map((i) => `  --me=${i}   ${who.typed[i]}`).join('\n')}`);

const notes = path.join(root, 'playtests'); const sessions = new Map(readdirSync(notes).flatMap((f) => { const m = f.match(/-session-(\d+)\.md$/); return m ? [[+m[1], f]] : []; }));
const mark = `game_started: ${new Date(game.table.startedAt).toISOString()}`;
const already = [...sessions].find(([, f]) => readFileSync(path.join(notes, f), 'utf8').includes(mark))?.[0];
const session = +(flag('session') ?? already ?? Math.max(0, ...sessions.keys()) + 1);
if (already && already !== session) stop(`This game is already written up as session ${already}.`);

const f = facts(game, me); const row = rowFor(f, session);
const note = noteFor(game, f, session, code).replace('\ngoal: ', `\n${mark}\ngoal: `);
const results = path.join(notes, 'results.md'); const page = resultsPage(withRow(existsSync(results) ? readRows(readFileSync(results, 'utf8')) : [], row));
if (dry) { console.log(note); console.log(Object.values(row).join(' | ')); process.exit(0); }

const file = sessions.get(session) || `${f.date}-session-${String(session).padStart(2, '0')}.md`;
if (sessions.has(session)) console.log(`playtests/${file} already exists, so it was left as it is.`);
else { writeFileSync(path.join(notes, file), note); console.log(`Wrote playtests/${file}`); }
writeFileSync(results, page); console.log('Updated playtests/results.md');
console.log(note.match(/^verdict: (.*)$/m)[1]);
if (!sessions.has(session)) console.log('Before publishing, read what was typed at the table: the note quotes it, with players\' names taken out.');
