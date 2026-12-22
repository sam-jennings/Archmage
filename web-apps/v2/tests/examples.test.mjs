// Runs every example play. buildPlay() itself refuses moves the rules do not allow and tables
// that gain or lose cards; these tests also check the words and pictures around them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PLAYS, buildPlay, visible, cardId, bookPoints } from '../examples/plays.js';
import { RULES } from '../data/current.js';

const energies = Object.fromEntries(RULES.energies.map((e) => [e.name, e.key]));
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

for (const play of PLAYS) {
  const states = buildPlay(play.id);

  test(play.id + ': every step is legal and has its words', () => {
    assert.equal(states.length, play.steps.length);
    for (const s of states) assert.ok(s.heading && s.say && !/[{}]|undefined/.test(s.say), s.say);
  });

  test(play.id + ': every card a caption names is on the table', () => {
    // A discard can be covered by the next one, so the table before the step counts too.
    for (const [i, s] of states.entries()) {
      const seen = new Set([...visible(states[Math.max(0, i - 1)]), ...visible(s)].map(cardId));
      for (const [, name, value] of s.say.matchAll(/\b([A-Z][a-z]+) (\d+)\b/g)) {
        if (energies[name]) assert.ok(seen.has(energies[name] + '-' + value.padStart(2, '0')), s.heading + ': ' + name + ' ' + value);
      }
    }
  });

  test(play.id + ': every card has its picture, saved for offline use', () => {
    for (const id of new Set(states.flatMap(visible).map(cardId))) {
      assert.ok(existsSync(new URL('../assets/art/table/' + id + '.webp', import.meta.url)), id);
      assert.ok(sw.includes("'assets/art/table/" + id + ".webp'"), id);
    }
  });
}

test('final scores and capacity follow the rules tables', () => {
  const end = (id) => buildPlay(id).at(-1);
  assert.deepEqual([end('full-turn').capacity, bookPoints(end('full-turn').book)], [4, 14]);
  assert.equal(bookPoints(end('rebuild').book), 28);
  assert.equal(bookPoints(end('drought').book), 40);
  assert.equal(end('drought').released, 0);
});
