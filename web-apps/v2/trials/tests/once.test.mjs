// Perfect Transmutation power that is spent once: as its energy or as Transformation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadRuleset } from '../rulesets/index.js';
import { deriveState, powerLeft, totalNormal } from '../engine/power.js';
import { resolveProfile } from '../engine/resolve.js';
import { maxEntry } from '../engine/advise.js';
import { findUnspentUse } from '../engine/legality.js';

const rs = loadRuleset('undivided-power');
const cfg = rs.config;
const sp = (type, size, energy_domain, i = 0) => ({ id: type + size + i, type, size, energy_domain });
// Void: 11 from a 7-card Perfect Transmutation + 5 from a 4-card Conjuration. Transformation: 3 of its own.
const book = [sp('perfect_transmutation', 7, 'void'), sp('conjuration', 4, 'void'), sp('transfiguration', 3)];
const state = deriveState(cfg, book, { playerId: 'a', extras: rs.extras });
const trial = (id) => cfg.trials.find((tr) => tr.id === id);

test('each domain shows what it could reach, and the total counts the shared power once', () => {
  assert.equal(state.normal_power.void, 16);
  assert.equal(state.normal_power.transformation, 14);
  assert.deepEqual(state.either, { void: 11 });
  assert.equal(totalNormal(state), 19);
  assert.equal(deriveState(loadRuleset('c1-coherent-claim').config, book).either, undefined, 'other packages are untouched');
});

test('spending one way uses it up the other way, own power first', () => {
  const left = (spent) => { const l = powerLeft(state, spent); return [l.void, l.transformation]; };
  assert.deepEqual(left({}), [16, 14]);
  assert.deepEqual(left({ void: 5 }), [11, 14]);
  assert.deepEqual(left({ void: 9 }), [7, 10]);
  assert.deepEqual(left({ void: 16 }), [0, 3]);
  assert.deepEqual(left({ transformation: 14 }), [5, 0]);
  assert.deepEqual(left({ void: 8, transformation: 11 }), [0, 0]);
  assert.ok(powerLeft(state, { void: 10, transformation: 14 }).transformation < 0);
});

test('power left matches a brute-force search, for two Perfect Transmutations too', () => {
  const s = deriveState(cfg, [sp('perfect_transmutation', 4, 'void'), sp('perfect_transmutation', 3, 'flux'), sp('conjuration', 3, 'void'), sp('transfiguration', 3)]);
  const fits = (v, f, t) => { for (let a = 0; a <= 5; a++) for (let b = 0; b <= 3; b++) if (v <= 3 + a && f <= b && t <= 3 + (5 - a) + (3 - b)) return true; return false; };
  for (let v = 0; v <= 8; v++) for (let f = 0; f <= 3; f++) for (let t = 0; t <= 11; t++) {
    const l = powerLeft(s, { void: v, flux: f, transformation: t });
    if (!fits(v, f, t)) { assert.ok(Math.min(l.void, l.flux, l.transformation) < 0, `${v},${f},${t}`); continue; }
    const more = (dv, df, dt) => { let n = 0; while (fits(v + dv * (n + 1), f + df * (n + 1), t + dt * (n + 1))) n++; return n; };
    assert.deepEqual([l.void, l.flux, l.transformation], [more(1, 0, 0), more(0, 1, 0), more(0, 0, 1)], `${v},${f},${t}`);
  }
});

test('spending the same points twice voids the Transformation entries', () => {
  const states = { a: state, b: deriveState(cfg, [sp('conjuration', 3, 'flux')], { playerId: 'b', extras: rs.extras }) };
  const go = (normal) => resolveProfile(cfg, states, { a: { player_id: 'a', normal, wild: {} } }, 2, rs.extras);
  const good = go({ energy_purity: { void: 8 }, transformation_mastery: { transformation: 11 } });
  assert.equal(good.player_results.a.recognition_points, 15);
  assert.equal(good.residue.a.normal, 0);
  const bad = go({ energy_purity: { void: 16 }, transformation_mastery: { transformation: 14 } });
  assert.equal(bad.player_results.a.recognition_points, 8);
  assert.equal(bad.overallocated_domains.a.transformation, 11);
});

test('the ceiling shown to rivals never counts the shared power twice', () => {
  assert.equal(maxEntry(cfg, trial('universal_power'), state, 2).normal && Object.values(maxEntry(cfg, trial('universal_power'), state, 2).normal).reduce((a, b) => a + b, 0), 19);
  const lone = deriveState(cfg, [sp('perfect_transmutation', 7, 'void')], { extras: rs.extras });
  assert.deepEqual(maxEntry(cfg, trial('universal_power'), lone, 2).normal, { void: 10, transformation: 1 });
  assert.equal(maxEntry(cfg, trial('transformation_mastery'), state, 2).total, 14 + state.wild_power);
});

test('the "still to place" hint stops once the shared power is gone', () => {
  const wild = { energy_purity: state.wild_power };
  assert.equal(findUnspentUse(cfg, state, { normal: { energy_purity: { void: 16 }, transformation_mastery: { transformation: 3 } }, wild }, 2), null);
});
