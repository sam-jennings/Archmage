// node --test tools/game-write-up/note.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { check, replay, step, versionFor } from '../../web-apps/v2/table/game.js';
import { clean, facts, gameName, noteFor, pickGame, readRows, resultsPage, rowFor, seating, withRow } from './note.mjs';

/** A whole game in which everyone draws, learns their first three cards when they can, and ends the turn. */
function play(seats, { rules = [], after = [], assisted = false } = {}) {
  const at = 1_800_000_000_000;
  const moves = [...seats.map((x) => ({ t: 'sit', ...x })), { t: 'start', v: versionFor(seats.length, null, { rules, computers: seats.some((x) => x.bot) }), seed: 7, first: 1, level: 'strong', at, ...(rules.length ? { rules } : {}) }];
  const now = () => replay(moves).table;
  const add = (m) => { const s = now(); if (check(s, m).length) return false; moves.push({ ...m, at: at + moves.length * 1000 }); return now() !== s; };
  seats.forEach((_, p) => assert.ok(add({ t: 'bind', p, card: now().players[p].hand[0] })));
  let asked = false;
  for (let i = 0; i < 400 && now().phase !== 'over'; i++) {
    const p = now().turn;
    if (step(now()) === 'collection' && assisted && !asked) { assert.ok(add({ t: 'assist', p, card: now().array[0] })); asked = true; }
    if (step(now()) === 'collection') add({ t: 'draw', p });
    if (now().phase !== 'over' && !add({ t: 'end', p }) && !add({ t: 'finish', p })) assert.fail('stuck: ' + JSON.stringify(check(now(), { t: 'end', p })));
  }
  assert.equal(now().phase, 'over');
  return [...moves, ...after.map((m) => ({ ...m, g: at, at: at + 9e6 }))];
}
const people = [{ id: 'aaa', name: 'Sam' }, { id: 'bbb', name: 'Quentin' }, { id: 'ccc', name: 'Bo' }];
const bots = [{ id: 'aaa', name: 'zzz' }, { id: 'aaa!2', name: 'Computer 1', bot: true }, { id: 'aaa!3', name: 'Computer 2', bot: true }, { id: 'aaa!4', name: 'Computer 3', bot: true }];

test('other people are never named, in the note or in what they typed', () => {
  const game = pickGame(play(people, { after: [{ t: 'note', p: 1, text: 'Quentin here, table QWERTY.\nbo was | quick' }, { t: 'answer', p: 2, a: { fun: '4', best: 'Beating QUENTIN' } }] }), 1);
  const text = noteFor(game, facts(game, 0), 20, 'QWERTY');
  assert.doesNotMatch(text, /quentin|\bbo\b|QWERTY/i);
  assert.match(text, /Player 2 here, table \(table code\)\. Player 3 was \\\| quick/);
  assert.match(text, /## What Player 3 thought\n\n- Fun: 4 out of 5\n- Best moment: "Beating Player 2"/);
  assert.doesNotMatch(text, /\*\*Solo/);
});

test('the only person is Sam whatever name was typed, and the figures add up', () => {
  const game = pickGame(play(bots, { rules: ['five', 'nowild', 'endcheck'] }), 1); const f = facts(game);
  assert.deepEqual(f.who.names, ['Sam', 'Computer 1', 'Computer 2', 'Computer 3']);
  assert.equal(gameName(game.table), 'Plain game, test rules');
  const text = noteFor(game, f, 20);
  assert.match(text, /The figures are consistent/); assert.doesNotMatch(text, /zzz|undefined|null|NaN/);
  assert.deepEqual([rowFor(f, 20).place, rowFor(f, 20).against], ['4th', '3 computers, Strong'], 'the second seat went first');
});

test('computer-assisted Collection is identifiable in generated write-ups', () => {
  const game = pickGame(play(bots, { assisted: true }), 1); const f = facts(game);
  assert.equal(f.assists, 1);
  const text = noteFor(game, f, 20);
  assert.match(text, /assisted: computer Collection recommendation \(1\)/);
  assert.match(text, /\*\*Computer-assisted:\*\* 1 Collection recommendation requested/);
});

test('one person in every seat has no Sam to score', () => {
  const game = pickGame(play([{ id: 'aaa', name: 'Player 1' }, { id: 'aaa~2', name: 'Player 2' }]), 1); const f = facts(game);
  assert.ok(f.who.alone); assert.equal(rowFor(f, 20).score, '');
  assert.match(noteFor(game, f, 20), /Sam played every seat/);
});

test('with several people someone has to say which is Sam', () => {
  const game = pickGame(play(people), 1);
  assert.equal(seating(game).sam, null); assert.equal(seating(game, 2).names[2], 'Sam');
});

test('a name inside another word is left alone', () => {
  assert.equal(clean('Above Bo', { typed: ['Sam', 'Bo'], names: ['Sam', 'Player 2'] }), 'Above Player 2');
});

test('the results page reads back as written, keeps typed notes, and refuses what it cannot read', () => {
  const row = (session, more) => ({ session, date: 'd', players: '4', against: '3 computers, Strong', game: 'Plain game', place: '1st', score: '10', finish: 'won', scores: '10, 4, 3, 2', rounds: '5 + 2', minutes: '9', note: '', ...more });
  const rows = [row('5', { note: 'typed by hand' }), row('7', { score: '4', finish: 'last', scores: '4, 20, 9, 9' }), row('8', { note: 'Not counted: why' })];
  assert.deepEqual(readRows(resultsPage(rows)), rows);
  assert.match(resultsPage(rows), /\| 4 \| Plain game \| 3 computers, Strong \| 1st \| 2 \| 1 \| 1 \| 7 \| 12 \|/);
  const again = withRow(rows, row('5', { score: '11' }));
  assert.deepEqual([again.length, again[0].score, again[0].note], [3, '11', 'typed by hand']);
  assert.throws(() => readRows(resultsPage(rows) + '| broken | row |\n'), /can't be read/);
});
