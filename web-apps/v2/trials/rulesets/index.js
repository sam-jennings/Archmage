// THE ONE PLACE THAT LISTS AND PICKS THE TRIALS RULES PACKAGE.
//
// The Trials rules are an open decision (F8). Nothing in the companion names a package
// except this file, the host's settings screen and the results screen.
//
//   • To make a package the default once the decision is made: set DEFAULT_RULESET_ID.
//   • To try one for a single visit: add ?ruleset=<id> to the address.
//   • To take a package off the list: move it to SHELVED. It still opens from an old link,
//     a saved game or a room that already uses it.
//   • To add a package: write rulesets/<id>.js (see REPORT_3.md, "Adding a package"),
//     import it here and add it to the list. Add the file to sw.js for offline use.
//
// While DEFAULT_RULESET_ID is null the host is asked to choose once; the choice is
// remembered on that device.

import currentDraft from './current-draft.js';
import hybridRebuild from './hybrid-rebuild.js';
import c1 from './c1-coherent-claim.js';
import c2 from './c2-guarded-table.js';
import c3 from './c3-open-skies.js';
import c4 from './c4-archspell-bold.js';
import undividedPower from './undivided-power.js';
import undividedDuel from './undivided-duel.js';

export const DEFAULT_RULESET_ID = null;

// Ruling 5A (2026-11-16): any 5–6 player Trials game uses candidate C1. The v2.9 draft stays
// a 2–5 player historical text. The host still picks the package (the Trials thread is
// parked, so no package is the default at 2–4); this names the one to pick at 5–6.
export const RULESET_FOR_5_6 = c1.id;

/** The package ruling 5A names for a player count, or null where no ruling applies. */
export const rulingRulesetFor = (count) => (count >= 5 && count <= 6 ? RULESET_FOR_5_6 : null);

/** The packages a host can pick (review of 2026-12-27, design-history file 09). */
export const RULESETS = [currentDraft, c1, undividedPower, undividedDuel];
/** Set aside by that review: never offered, still loadable. */
export const SHELVED = [c4, c2, c3, hybridRebuild];
export const isOffered = (id) => RULESETS.some((r) => r.id === id);

const clone = (o) => JSON.parse(JSON.stringify(o));

export const rulesetIds = () => RULESETS.map((r) => r.id);
export const findRuleset = (id) => [...RULESETS, ...SHELVED].find((r) => r.id === id) || null;

/** Options a package offers, with the chosen (or default) value of each. */
export function optionValues(ruleset, chosen = {}) {
  return Object.fromEntries((ruleset.options || []).map((o) => [o.id, o.id in chosen ? !!chosen[o.id] : !!o.default]));
}

/**
 * The package ready to play: a private copy of its configuration with the chosen options
 * applied. The registry objects are never mutated.
 */
export function loadRuleset(id, chosen = {}) {
  const base = findRuleset(id);
  if (!base) return null;
  const config = clone(base.config);
  const values = optionValues(base, chosen);
  for (const option of base.options || []) if (values[option.id]) option.apply(config);
  return { ...base, config, extras: clone(base.extras || {}), optionValues: values };
}

/** Player counts at which a package can actually award points. */
export function playableCounts(ruleset) {
  const cfg = ruleset.config;
  return cfg.supported_player_counts.filter((n) => cfg.trials.some((tr) => tr.active_player_counts.includes(n) && tr.rewards.by_player_count[String(n)]));
}

/** "C1 · Coherent Claim · v0.1 (+ Count Echo as a fifth energy)" — shown on the results screen. */
export function rulesetStamp(ruleset) {
  const on = (ruleset.options || []).filter((o) => ruleset.optionValues && ruleset.optionValues[o.id]).map((o) => o.label);
  return ruleset.label + ' · v' + ruleset.config.version + (on.length ? ' · ' + on.join(' · ') : '');
}
