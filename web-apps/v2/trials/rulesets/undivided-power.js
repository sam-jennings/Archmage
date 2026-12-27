// "Undivided Power" — from the package review of 2026-12-27 (design-history file 09).
// C1 with Focused Power replaced by the Trial of the Archspell, and each Perfect
// Transmutation's power spent once instead of twice.
import { hybridConfig, HYBRID_TRIAL_NAMES, HYBRID_SOURCES } from './hybrid-family.js';

export default {
  id: 'undivided-power',
  label: 'Undivided Power',
  status: 'candidate',
  summary: "Every Perfect Transmutation's power is spent once, as its energy or as Transformation. A Trial of the Archspell rewards your single biggest spell.",
  source: HYBRID_SOURCES.review,
  modelConfig: null, // the analysis model has no rule for either change
  config: hybridConfig({ id: 'candidate_undivided_power', floor: 3, masteryReward: 7, focusedAtTwo: true, tiebreaks: 'local', singleSource: 'archspell', ptOnce: true }),
  extras: { baseline_wild: 1 },
  ui: { trials: HYBRID_TRIAL_NAMES },
  caveats: ['New on 2026-12-27. Its numbers were checked at 2–4 players only, so play it at 5–6 with care.'],
};
