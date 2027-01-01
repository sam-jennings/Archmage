// Replays one game from the online card table and judges one player's choices. Runs the same on Windows, Mac and Linux.
//   node review.mjs CODE GAME                          lists the seats, to check against the log
//   node review.mjs CODE GAME SEAT [LEVEL] [--quick]   judges that seat (LEVEL of the others: strong, steady or gentle)
// Everything is written to outputs/game-reviews/ in the repository, which git ignores: table codes open the table, so keep them out of git.
import { spawn, spawnSync } from 'child_process';
import { existsSync, mkdirSync, openSync, readFileSync, statSync, writeFileSync } from 'fs';
import { dirname, join, resolve } from 'path'; import { fileURLToPath } from 'url';
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../..'), table = join(root, 'web-apps/v2/table');
const quick = process.argv.includes('--quick'); const [code, game, seat, level = 'strong'] = process.argv.slice(2).filter((x) => x !== '--quick');
const stop = (why) => { console.error(why); process.exit(1); };
if (!/^[A-Z]{6}$/.test(code || '') || !/^\d+$/.test(game || '') || (seat !== undefined && !/^[0-5]$/.test(seat))) stop('Usage: node review.mjs CODE GAME [SEAT] [strong|steady|gentle] [--quick]   (CODE in capitals, GAME is its number in the log)');
const LEVELS = { strong: 'eng/la=4/obj=1/know=1', steady: 'eng/keep=1', gentle: 'eng/noise=4/nolook=1' }; if (!LEVELS[level]) stop(`Unknown level "${level}"`);
const out = join(root, 'outputs/game-reviews', `${code}-${game}`), bin = join(root, 'outputs/game-reviews/bin'); mkdirSync(out, { recursive: true }); mkdirSync(bin, { recursive: true });
const script = (name, ...args) => { const r = spawnSync(process.execPath, [join(here, name), table, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.status) stop(`${name} stopped:\n${r.stderr}`); return r.stdout; };

const room = join(out, 'room.json'), one = join(out, 'game.json');
{ // only ever read this database: people are playing on it
  const url = `https://archmage-trials-default-rtdb.firebaseio.com/rooms/ct-${code}.json`; let text;
  try { const r = await fetch(url); text = r.ok && await r.text(); } catch { const r = spawnSync('curl', ['-sS', '--fail', url], { encoding: 'utf8' }); text = r.status === 0 && r.stdout; }
  if (text && text.trim() === 'null') stop('There is no table with that code.');
  if (text) writeFileSync(room, text); else if (existsSync(room)) console.log("Couldn't reach the table, so this uses the copy saved earlier."); else stop(`Couldn't read the table. Save ${url} as ${room} and run this again.`); }
console.log(script('pick.mjs', room, game, one)); if (seat === undefined) process.exit(0);

const EXE = process.platform === 'win32' ? '.exe' : '';
function build(name) { const to = join(bin, name + EXE), src = ['sim.cpp', 'cards.hpp', `${name}.cpp`].map((f) => statSync(join(here, f)).mtimeMs);
  if (existsSync(to) && statSync(to).mtimeMs > Math.max(...src)) return to;
  const tries = [['g++'], ['clang++'], ['python', '-m', 'ziglang', 'c++'], ['python3', '-m', 'ziglang', 'c++'], ['py', '-m', 'ziglang', 'c++']]; let err = '';
  for (const [cmd, ...pre] of tries) { const r = spawnSync(cmd, [...pre, '-O3', '-march=native', '-std=c++20', join(here, `${name}.cpp`), '-o', to, ...(EXE ? [] : ['-pthread'])], { encoding: 'utf8' }); if (r.status === 0) return to; if (r.stderr) err += `\n[${cmd}] ${r.stderr.slice(0, 400)}`; }
  return stop(`No C++ compiler worked. Install one with: python -m pip install ziglang==0.17.1${err}`); }
// The answer goes to a file as it comes, so a run that is cut short still leaves what it had.
const run = (exe, args, input, file) => new Promise((ok) => { const fd = openSync(file, 'w'); const p = spawn(exe, args, { stdio: ['pipe', fd, 'inherit'] }); p.on('close', (c) => c ? stop(`${exe} stopped with code ${c}`) : ok(readFileSync(file, 'utf8'))); p.stdin.end(input); });

const choices = script('dump.mjs', one, seat); const t0 = Date.now(); const judge = build('judge'), sit = build('seat');
const file = join(out, `seat-${seat}-every-choice${quick ? '-quick' : ''}.txt`);
console.log(`Judging ${choices.trim().split('\n').length} choices...`); console.log(await run(judge, quick ? ['300', '3000'] : ['2000', '20000'], choices, file));
if (!quick) { const deal = script('deal.mjs', one, seat);
  for (const mode of ['any', 'hand', 'real']) console.log(`A strong player in this seat, "${mode}":\n${await run(sit, ['300', LEVELS.strong, LEVELS[level], mode], deal, join(out, `seat-${seat}-${mode}.txt`))}`); }
console.log(`Took ${Math.round((Date.now() - t0) / 1000)} seconds. Saved in ${out}`);
