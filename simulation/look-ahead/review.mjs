// Replays one game from the online card table and judges one player's choices. Runs the same on Windows, Mac and Linux.
//   node review.mjs CODE [GAME]                                 judges the only person in the game, against the computers' own level
//   node review.mjs CODE GAME SEAT [LEVEL] [--quick | --deep]   judges that seat (LEVEL of the others: strong, steady or gentle)
//   add --room=FILE to read a saved room instead of the table's database, for testing
//   node review.mjs CODE GAME --seats                           only lists the seats, to check against the log
// It prints a short summary. Every number is in the files beside it, in outputs/game-reviews/, which git ignores: table codes open the table, so keep them out of git.
// --quick leaves out the re-check with a Strong player and the seat runs; --deep plays four times as many re-check games, for choices that are too close to call.
import { spawn, spawnSync } from 'child_process';
import { existsSync, mkdirSync, openSync, readFileSync, statSync, writeFileSync } from 'fs';
import { dirname, join, resolve } from 'path'; import { fileURLToPath } from 'url';
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../..'), table = join(root, 'web-apps/v2/table');
const flags = process.argv.slice(2).filter((x) => x.startsWith('--')), quick = flags.includes('--quick'), deep = flags.includes('--deep'); let [code, game, seat, level] = process.argv.slice(2).filter((x) => !x.startsWith('--'));
const stop = (why) => { console.error(why); process.exit(1); };
if (!/^[A-Z]{6}$/.test(code || '') || (game !== undefined && !/^\d+$/.test(game)) || flags.some((x) => !['--quick', '--deep', '--seats'].includes(x) && !x.startsWith('--room=')) || (seat !== undefined && !/^[0-5]$/.test(seat))) stop('Usage: node review.mjs CODE [GAME] [SEAT] [strong|steady|gentle] [--quick | --deep | --seats]   (CODE in capitals, GAME is its number in the log)');
const LEVELS = { strong: 'eng/la=4/obj=1/know=1/binds=2', steady: 'eng/keep=1/binds=2', gentle: 'eng/noise=4/nolook=1' }; if (level && !LEVELS[level]) stop(`Unknown level "${level}"`);
const reviews = join(root, 'outputs/game-reviews'), bin = join(root, 'outputs/game-reviews/bin'); mkdirSync(bin, { recursive: true });
const script = (name, ...args) => { const r = spawnSync(process.execPath, [join(here, name), table, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.status) stop(`${name} stopped:\n${r.stderr}`); return r.stdout; };

const given = flags.find((x) => x.startsWith('--room='))?.slice(7), room = given ? resolve(given) : join(reviews, `${code}-room.json`);
if (!given) { // only ever read this database: people are playing on it
  const url = `https://archmage-trials-default-rtdb.firebaseio.com/rooms/ct-${code}.json`; let text;
  try { const r = await fetch(url); text = r.ok && await r.text(); } catch { const r = spawnSync('curl', ['-sS', '--fail', url], { encoding: 'utf8' }); text = r.status === 0 && r.stdout; }
  if (text && text.trim() === 'null') stop('There is no table with that code.');
  if (text) writeFileSync(room, text); else if (existsSync(room)) console.log("Couldn't reach the table, so this uses the copy saved earlier."); else stop(`Couldn't read the table. Save ${url} as ${room} and run this again.`); }
// Which game, which seat, which level: taken from the room when there is only one answer.
const games = Object.keys((JSON.parse(readFileSync(room)).m) || {}).length ? +script('pick.mjs', room, 'count') : 0;
if (game === undefined) { if (games !== 1) stop(`This table has ${games} games. Add the number from the log, such as: node review.mjs ${code} ${games}`); game = '1'; }
const out = join(reviews, `${code}-${game}`), one = join(out, 'game.json'); mkdirSync(out, { recursive: true });
const seats = script('pick.mjs', room, game, one).trim(); console.log(seats); if (flags.includes('--seats')) process.exit(0);
const people = [...seats.matchAll(/^seat (\d): (?!.*\(computer\), place)/gm)].map((m) => m[1]);
if (seat === undefined) { if (people.length !== 1) stop('More than one person played, so add the seat to judge.'); seat = people[0]; }
if (!new RegExp(`^seat ${seat}:`, 'm').test(seats)) stop(`There is no seat ${seat}.`);
if (!level) { const own = (seats.match(/computer level: (\w+)/) || [])[1]; level = people.length === 1 && LEVELS[own] ? own : 'steady'; if (people.length > 1) console.log('The other people are played by Steady computers, a stand-in.'); }
if (/NOT FINISHED/.test(seats)) console.log('This game is not finished, so the summary covers only the turns played so far.');
const place = +seats.match(new RegExp(`^seat ${seat}:.*, place (\\d)`, 'm'))[1], count = people.length + [...seats.matchAll(/\(computer\), place/g)].length;

const EXE = process.platform === 'win32' ? '.exe' : '';
function build(name) { const to = join(bin, name + EXE), src = ['sim.cpp', 'cards.hpp', `${name}.cpp`].map((f) => statSync(join(here, f)).mtimeMs);
  if (existsSync(to) && statSync(to).mtimeMs > Math.max(...src)) return to;
  const tries = [['clang++'], ['g++'], ['python', '-m', 'ziglang', 'c++'], ['python3', '-m', 'ziglang', 'c++'], ['py', '-m', 'ziglang', 'c++']]; let err = '';
  for (const [cmd, ...pre] of tries) { const r = spawnSync(cmd, [...pre, '-O3', '-march=native', '-std=c++20', join(here, `${name}.cpp`), '-o', to, ...(EXE ? [] : ['-pthread'])], { encoding: 'utf8' }); if (r.status === 0) return to; if (r.stderr) err += `\n[${cmd}] ${r.stderr.slice(0, 400)}`; }
  return stop(`No C++ compiler worked. Install one with: python -m pip install ziglang==0.17.1${err}`); }
// The answer goes to a file as it comes, so a run that is cut short still leaves what it had.
const run = (exe, args, input, file) => new Promise((ok) => { const fd = openSync(file, 'w'); const p = spawn(exe, args, { stdio: ['pipe', fd, 'inherit'] }); p.on('close', (c) => c ? stop(`${exe} stopped with code ${c}`) : ok(readFileSync(file, 'utf8'))); p.stdin.end(input); });

const choices = script('dump.mjs', one, seat); const t0 = Date.now(); const judge = build('judge'), sit = build('seat');
const tag = quick ? '-quick' : deep ? '-deep' : '', file = join(out, `seat-${seat}-every-choice${tag}.txt`), lines = choices.trim().split('\n');
console.error(`Judging ${lines.length} choices. This takes a few minutes; progress is in ${file}`);
const judged = await run(judge, quick ? ['1000', '5000', '0'] : ['1000', '20000', ...(deep ? ['1600', '180', '4000'] : ['400', '45', '1600'])], choices, file);

// Plain card names: "C3(V4 V5 V8) | hand R9" becomes "Conjuration (Void 4, 5, 8)".
const ENERGY = { R: 'Radiance', V: 'Void', F: 'Flux', A: 'Aether', E: 'Echo' }, KIND = { C: 'Conjuration', T: 'Transfiguration', P: 'Perfect Transmutation', E: 'Enchantment' };
const cards = (text) => { const by = new Map(); let wilds = 0; for (const c of text.trim().split(/\s+/).filter(Boolean)) if (c === 'Wild') wilds++; else by.set(c[0], [...(by.get(c[0]) || []), c.slice(1)]); return [...[...by].map(([e, v]) => `${ENERGY[e]} ${v.join(', ')}`), ...(wilds ? [wilds > 1 ? `${wilds} Wilds` : 'Wild'] : [])].join(', '); };
const book = (text) => text === 'nothing' ? 'no spells' : text.replace(/([CTPE])\d+\(([^)]*)\)/g, (_, k, c) => `${KIND[k]} (${cards(c)})`);
const plain = (text, kind, had) => { text = text.trim(); if (kind === 'learn') { const after = text.split(' | hand')[0]; return after === had ? 'learn nothing' : after === 'nothing' ? 'take every spell back and wait' : `have ${book(after)}`; }
  const n = text.match(/^cast spell (\d+)$/); if (n) return `cast ${book(had.split(' + ')[n[1] - 1])}`; return text.replace(/^(take|bind|discard) (.*)$/, (_, v, c) => `${v} ${cards(c)}`); };

const list = []; for (const l of judged.split('\n')) if (l[0] === '@') { const [step, ...f] = l.slice(1).split('|'); const at = list[list.length - 1];
  if (step === 'choice') list.push({ round: f[0], kind: f[1], score: +f[2], hand: f[3], had: f[4], quick: [], strong: [], fresh: [] });
  else if (step === 'blind') at.blind = { thought: f[0] === '1', quick: f[1] === '1' };
  else if (step === 'unchecked') at.unchecked = true;
  else if (step === 'usual') at.usual = { votes: +f[0], of: +f[1], what: f.slice(2).join('|') };
  else at[step].push({ you: f[0] === '1', pts: +f[1], win: +f[2], dp: +f[3], ep: +f[4], dw: +f[5], ew: +f[6], costly: f[7] === '1', what: f.slice(8).join('|') }); }
const size = (o) => o.dp + o.dw / 3, worst = (rows) => rows.filter((o) => !o.you).sort((a, b) => b.costly - a.costly || size(b) - size(a))[0];
const cost = (o) => `${o.dp.toFixed(1)} points (give or take ${(2 * o.ep).toFixed(1)}) and ${o.dw.toFixed(0)}% win chance (give or take ${(2 * o.ew).toFixed(0)})`;
const say = (c, o) => `${c.round}${c.kind === 'bind' ? '' : `, ${c.kind}`}: you chose to ${plain(c.quick.find((x) => x.you).what, c.kind, c.had)}. Better: ${plain(o.what, c.kind, c.had)}, by ${cost(o)}.\n  Hand ${cards(c.hand)}; ${book(c.had)}.`;
const costly = [], close = [], cleared = [], likely = [], fine = [];
for (const c of list) { const q = worst(c.quick), s = worst(c.strong);
  if (c.unchecked) { (q?.costly ? likely : fine).push([q, c]); continue; }
  const mixed = s && s.costly && (s.dp <= -0.5 || s.dw <= -2); // more points but fewer wins, or the other way round
  if (s ? s.costly && !mixed : q?.costly) costly.push([s || q, c]);
  else if (mixed || s && c.strong.some((o) => !o.you && (o.dp + 1.5 * o.ep >= 1 || o.dw + 1.5 * o.ew >= 3))) close.push([s, c]);
  else (s && q?.costly ? cleared : fine).push([s || q, c]); }
likely.sort((a, b) => size(b[0]) - size(a[0]));
costly.sort((a, b) => size(b[0]) - size(a[0]));
const text = [`# ${code} game ${game}, seat ${seat}`, '', seats, '', `## Costly choices: ${costly.length} of ${list.length}${quick ? ' (quick look, not re-checked)' : ''}`, ...(costly.length ? costly.map(([o, c]) => `- ${say(c, o)}`) : ['None.'])];
if (close.length) text.push('', '## Too close to call: do not report these as costly', ...close.map(([o, c]) => `- ${say(c, o).replace('Better:', 'Perhaps better:')}`));
if (likely.length) text.push('', '## Costly to the quick player only: the game was too long from here to re-check, so call these likely, not certain', ...likely.map(([o, c]) => `- ${say(c, o)}`));
if (cleared.length) text.push('', '## Looked costly to the quick player, but not when a Strong player finishes the game', ...cleared.map(([, c]) => `- ${c.round}, ${c.kind}: ${plain(c.quick.find((x) => x.you).what, c.kind, c.had)}`));
// Where the move made may be better than the simulated player's own: only games that weren't used to pick the candidate count.
const spots = list.filter((c) => c.fresh.length).map((c) => [c.fresh[0], c]), holds = ([o]) => o.costly && o.dp > -0.5 && o.dw > -2, held = spots.filter(holds).sort((a, b) => size(b[0]) - size(a[0])), faded = spots.filter((x) => !holds(x));
const why = (c) => c.kind === 'bind' ? 'it binds by a simple rule of thumb, without playing anything out' : !c.blind.thought ? "it never considered your move" : c.blind.quick ? 'it considered your move but tried it in too few games to see it was better' : 'it considered your move but misjudged it, because its play-outs finish the game too simply';
if (spots.length) text.push('', `## Blind spots of the simulator: ${held.length} held up of ${spots.length} checked with fresh games`, ...held.map(([o, c]) => `- ${c.round}${c.kind === 'bind' ? '' : `, ${c.kind}`}: you chose to ${plain(c.quick.find((x) => x.you).what, c.kind, c.had)}. The Strong player would usually ${plain(o.what, c.kind, c.had)}. Yours is better by ${cost(o)}.${o.dw >= 3 && o.dw > 2 * o.ew ? '' : ' That is more points, but not clearly more wins, and the Strong player plays to win.'} Why: ${why(c)}.\n  Hand ${cards(c.hand)}; ${book(c.had)}.`),
  ...faded.map(([o, c]) => `- Didn't hold up: ${c.round}, ${plain(c.quick.find((x) => x.you).what, c.kind, c.had)} (${o.dp.toFixed(1)} points, ${o.dw.toFixed(0)}% win chance)`));
// How the game went: the chance before each round's first choice, as the quick player sees it.
const rounds = []; for (const c of list) if (rounds[rounds.length - 1]?.round !== c.round) { const y = c.quick.find((o) => o.you); rounds.push({ round: c.round, y }); }
text.push('', '## How it went, after the first choice of each round (rough, from quick players)', rounds.map(({ round, y }) => `${round} ${y.win.toFixed(0)}% win, ${y.pts.toFixed(0)} points expected`).join('; ') + '.');

if (!quick) { const deal = script('deal.mjs', one, seat), N = 300, modes = { any: 'Random cards, this place in the turn order', hand: 'This hand and opening Array, the rest random', real: 'The real deal' };
  // Long games are too slow for Strong players, so then Steady players take every seat. "any" has nothing to do with this game's cards, so it is kept for the next game with the same seat, rules and level.
  const sitting = async (who, others) => { const rows = []; for (const [mode, what] of Object.entries(modes)) { const to = mode === 'any' ? join(bin, `any-${deal.split(' ').slice(0, 3).join('-').replaceAll('+', '_')}-${who}-${others}.txt`) : join(out, `seat-${seat}-${mode}.txt`);
    const kept = mode === 'any' && existsSync(to) && statSync(to).mtimeMs > statSync(sit).mtimeMs && readFileSync(to, 'utf8'), said = kept || await run(sit, [`${N}`, LEVELS[who], LEVELS[others], mode, '90'], deal, to); if (/^too slow/.test(said)) return null;
    const me = [...said.matchAll(/ ([\d.]+) pts (\d+)%/g)][place - 1], range = said.match(/highest tenth: (\d+) (\d+) (\d+)/); rows.push(`- ${what}: ${me[1]} points, wins ${me[2]}% (8 games in 10 score ${range[1]} to ${range[3]})`); } return rows; };
  let who = 'Strong', rows = await sitting('strong', level); if (!rows) { who = 'Steady'; rows = await sitting('steady', 'steady'); }
  text.push('', `## Luck: a ${who} player in this seat${who === 'Steady' ? ' and in every other, because this game is too long for Strong ones' : ''} (an even share is ${Math.round(100 / count)}%; win rates can be off by about 5)`, ...rows); }
const summary = text.join('\n') + '\n'; writeFileSync(join(out, `seat-${seat}-summary${tag}.md`), summary); console.log(summary.split('\n').slice(2 + seats.split('\n').length + 1).join('\n'));
console.log(`Took ${Math.round((Date.now() - t0) / 1000)} seconds. Everything is in ${out}`);
