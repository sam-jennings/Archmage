// "Undivided Duel (2 players)" — from the package review of 2026-12-27 (design-history file 09).
// C1 with Focused Power replaced by the Trial of the Archspell, and each Perfect
// Transmutation's power spent once instead of twice. Two players: more Wild power.
import { hybridConfig, HYBRID_TRIAL_NAMES, HYBRID_SOURCES } from './hybrid-family.js';

export default {
  id: 'undivided-duel',
  label: 'Undivided Duel (2 players)',
  status: 'candidate',
  summary: 'Undivided Power for two: the same rules, but each wizard starts with 8 Wild power instead of 1, so a stronger Spellbook is less sure of winning.',
  source: HYBRID_SOURCES.review,
  modelConfig: null, // the analysis model has no rule for either change
  config: hybridConfig({ id: 'candidate_undivided_duel', floor: 3, masteryReward: 7, focusedAtTwo: true, tiebreaks: 'local', singleSource: 'archspell', ptOnce: true, counts: [2] }),
  extras: { baseline_wild: 8 },
  ui: { trials: HYBRID_TRIAL_NAMES },
  caveats: [],
};
