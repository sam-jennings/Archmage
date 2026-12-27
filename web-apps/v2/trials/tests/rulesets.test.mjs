// The rule packages are data. These tests pin them to the analysis model's committed
// configurations, so the companion and the screening evidence cannot drift apart.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { RULESETS, SHELVED, isOffered, DEFAULT_RULESET_ID, RULESET_FOR_5_6, rulingRulesetFor, loadRuleset, findRuleset, playableCounts, optionValues, rulesetStamp } from '../rulesets/index.js';
import { LOCAL_TOKENS, RATIO_TOKENS } from '../engine/resolve.js';
import { HERE, modelFile } from './helpers.mjs';

// Compare what the rules say, not how the file is laid out: notes are prose, and the
// model writes the final tiebreak chain in either of two places.
function normalise(cfg) {
  const c = JSON.parse(JSON.stringify(cfg));
  delete c.notes;
  c.final_tiebreaks = c.final_tiebreaks || (c.final_result || {}).final_tiebreaks || null;
  delete c.final_result;
  if (c.final_tiebreaks == null) delete c.final_tiebreaks;
  return c;
}

const EVERY = [...RULESETS, ...SHELVED];

for (const rs of EVERY) {
  test(`${rs.id}: matches the analysis model's configuration`, { skip: !rs.modelConfig && 'no model configuration exists for this package' }, (t) => {
    const model = modelFile('configs/' + rs.modelConfig);
    if (!model) return t.skip('analysis model not present next to the site');
    assert.deepEqual(normalise(rs.config), normalise(model));
  });

  test(`${rs.id}: is internally sound`, () => {
    const cfg = rs.config;
    assert.ok(rs.label && rs.summary && rs.source && rs.status);
    const domains = new Set(cfg.domains.map((d) => d.id));
    for (const tr of cfg.trials) {
      assert.ok(rs.ui.trials[tr.id] && rs.ui.trials[tr.id].name, `trial ${tr.id} has a display name`);
      for (const token of tr.trial_tiebreaks) assert.ok(token === 'shared' || LOCAL_TOKENS.includes(token) || RATIO_TOKENS.includes(token), `known tiebreak ${token}`);
      assert.equal(tr.trial_tiebreaks.at(-1), 'shared');
      for (const d of tr.eligibility.allowed_domain_ids || []) assert.ok(domains.has(d));
      for (const n of Object.keys(tr.rewards.by_player_count)) assert.ok(tr.active_player_counts.includes(Number(n)), `${tr.id}: reward at ${n} players but not active`);
    }
    assert.ok(playableCounts(rs).length >= 1);
    for (const o of rs.options || []) assert.ok(o.id && o.label && o.note && typeof o.apply === 'function');
  });
}

test('the candidates differ only where the shortlist says they do', () => {
  const pick = (id) => loadRuleset(id).config;
  const c1 = pick('c1-coherent-claim'); const c4 = pick('c4-archspell-bold');
  const swap = (cfg) => cfg.trials.map((tr) => tr.id);
  assert.deepEqual(swap(c4), swap(c1).map((id) => (id === 'focused_power' ? 'archspell' : id)));
  const a = c4.trials.find((tr) => tr.id === 'archspell'); const f = c1.trials.find((tr) => tr.id === 'focused_power');
  assert.deepEqual({ ...a, id: 0, eligibility: 0 }, { ...f, id: 0, eligibility: 0 });
  assert.deepEqual(a.eligibility, { single_spell: true });
  assert.equal(loadRuleset('c1-coherent-claim').extras.baseline_wild, 1);
  assert.deepEqual(loadRuleset('c2-guarded-table').extras, { champions_mark: { player_counts: [2], bonus: 4 } });
  assert.deepEqual(loadRuleset('c3-open-skies').extras, { baseline_wild: 1, champions_mark: { player_counts: [2], bonus: 4 } });
});

test('Recognition Point pools match the proposal (30 / 37 / 43 / 52, 6 players 52 + 20)', () => {
  const cfg = loadRuleset('hybrid-rebuild').config;
  const pool = (n, place) => cfg.trials.filter((tr) => tr.active_player_counts.includes(n)).reduce((s, tr) => s + tr.rewards.by_player_count[n][place], 0);
  assert.deepEqual([2, 3, 4, 5, 6].map((n) => pool(n, 'first')), [30, 37, 43, 52, 52]);
  assert.equal(pool(6, 'second'), 20);
});

test('the current draft runs 2–5 players, and Echo is a fifth energy by default (ruling 6A)', () => {
  const plain = loadRuleset('current-draft');
  assert.deepEqual(playableCounts(plain), [2, 3, 4, 5]);
  assert.deepEqual(plain.config.domains.map((d) => d.id), ['void', 'flux', 'radiance', 'aether', 'echo', 'transformation', 'enchantment']);
  const asWritten = loadRuleset('current-draft', { echo_domain: false, enchantment_wild_4plus: false });
  assert.ok(!asWritten.config.domains.some((d) => d.id === 'echo'), 'switching the options off shows the v2.8 text');
  assert.deepEqual(asWritten.config.power_formula.enchantment_wild_sizes, [4]);
  assert.deepEqual(plain.config.power_formula.enchantment_wild_sizes, [4, 5], 'ruling 8A on by default');
  assert.ok(!findRuleset('current-draft').config.domains.some((d) => d.id === 'echo'), 'the registry copy is never mutated');
  assert.deepEqual(optionValues(findRuleset('current-draft')), { echo_domain: true, enchantment_wild_4plus: true });
  assert.match(rulesetStamp(plain), /Current draft.*v2\.8.*Echo.*Enchantment of 4 or more/);
  for (const id of ['c1-coherent-claim', 'c2-guarded-table', 'c3-open-skies', 'c4-archspell-bold', 'hybrid-rebuild']) assert.deepEqual(playableCounts(loadRuleset(id)), [2, 3, 4, 5, 6]);
});

test('ruling 5A: a 5–6 player Trials game uses C1, which can award points at 5 and 6', () => {
  assert.equal(RULESET_FOR_5_6, 'c1-coherent-claim');
  assert.deepEqual([2, 3, 4, 5, 6, 7].map(rulingRulesetFor), [null, null, null, RULESET_FOR_5_6, RULESET_FOR_5_6, null]);
  const c1 = loadRuleset(RULESET_FOR_5_6);
  assert.ok([5, 6].every((n) => playableCounts(c1).includes(n)));
  assert.ok(c1.config.domains.some((d) => d.id === 'echo'), 'C1 already counts Echo');
});

test('ruling 7A: Complete Mastery is in play at 5–6 players (with the Echo deck) in the draft', () => {
  const cm = loadRuleset('current-draft').config.trials.find((tr) => tr.id === 'complete_mastery');
  assert.deepEqual(cm.active_player_counts, [5, 6]);
});

test('switching the package is one line, and every package file is registered', () => {
  assert.ok(DEFAULT_RULESET_ID === null || findRuleset(DEFAULT_RULESET_ID), 'the default names a registered package');
  const files = readdirSync(path.join(HERE, '../rulesets')).filter((f) => f.endsWith('.js') && !['index.js', 'hybrid-family.js'].includes(f)).map((f) => f.replace(/\.js$/, '')).sort();
  assert.deepEqual(EVERY.map((r) => r.id).sort(), files, 'file name = package id, and each file is in the registry');
  assert.equal(loadRuleset('no-such-package'), null);
});

test('no package is named outside the registry, the settings and the results', () => {
  const ids = EVERY.map((r) => r.id);
  for (const dir of ['..', '../engine', '../net']) {
    for (const f of readdirSync(path.join(HERE, dir)).filter((x) => x.endsWith('.js'))) {
      const text = readFileSync(path.join(HERE, dir, f), 'utf8');
      for (const id of ids) assert.ok(!text.includes(`'${id}'`), `${dir}/${f} hard-codes the package ${id}`);
    }
  }
});

test('the list a host sees: the rulebook text, two candidates and one for two players', () => {
  assert.deepEqual(RULESETS.map((r) => r.id), ['current-draft', 'c1-coherent-claim', 'undivided-power', 'undivided-duel']);
  assert.ok(SHELVED.every((r) => !isOffered(r.id) && findRuleset(r.id)), 'shelved packages still open from an old link or room');
  assert.deepEqual(playableCounts(loadRuleset('undivided-power')), [2, 3, 4, 5, 6]);
  assert.deepEqual(playableCounts(loadRuleset('undivided-duel')), [2]);
});

test('Undivided Power is the Archspell version of C1 with one change; the Duel changes Wild power only', () => {
  const plain = (id) => { const { id: _, power_formula: pf, ...rest } = loadRuleset(id).config; return { ...rest, pf: { ...pf, perfect_transmutation_once: undefined } }; };
  assert.deepEqual(plain('undivided-power'), plain('c4-archspell-bold'));
  assert.equal(loadRuleset('undivided-power').config.power_formula.perfect_transmutation_once, true);
  assert.deepEqual([loadRuleset('undivided-power').extras, loadRuleset('undivided-duel').extras], [{ baseline_wild: 1 }, { baseline_wild: 8 }]);
  const at2 = (id) => loadRuleset(id).config.trials.filter((tr) => tr.active_player_counts.includes(2)).map((tr) => [tr.id, tr.rewards.by_player_count[2], tr.eligibility, tr.entry_floor, tr.trial_tiebreaks]);
  assert.deepEqual(at2('undivided-duel'), at2('undivided-power'));
});
