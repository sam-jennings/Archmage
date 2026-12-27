// RULES CHANGE LOG — what changed in each rules version, newest first. History only: the
// current rules live in data/rules.*.js. Add an entry here with every version bump;
// tools/check-rules-data.mjs fails if the newest version or the newest scores here
// disagree with the current rules.
//
// kind: 'rules' | 'wording' (nothing plays differently) | 'start' (the oldest rulebook kept).
// change: { topic, now, before? }. `before` is left out when the rulebook said nothing.
// Sources: meta/decisions/, the rulebook's git history and the _archive copies.

const SCORES_BEFORE_V31 = {
  conjuration: [3, 4, 6, 9, 13, 18, 24, 31, 39, 48, 58, 69, 81],
  transfiguration: [5, 7, 10, 14, 19, 25, 32, 40, 49, 59, 70, 82, 95],
  perfect: [7, 10, 14, 19, 25, 32, 40, 49, 59, 70, 82, 95, 109],
  enchantment: [6, 12, 18],
};
const SCORES_V31 = {
  conjuration: [0, 1, 2, 3, 7, 13, 20, 29, 38, 50, 63, 79, 100],
  transfiguration: [3, 4, 5, 7, 8, 10, 13, 16, 20, 25, 31, 38, 48],
  perfect: [5, 11, 18, 24, 31, 39, 47, 56, 65, 74, 85, 97, 100],
  enchantment: [4, 10, 16],
};

export const CHANGES = [
  {
    id: '2026-12-27', date: '2026-12-27', kind: 'wording',
    summary: 'The rules page spells out four things that were easy to miss.',
    changes: [
      { topic: 'Perfect Transmutation', now: 'its draw and trade are listed for each size.' },
      { topic: '5-component Enchantments', now: 'marked as 5–6 players only wherever they appear.' },
      { topic: 'Empower', now: 'one counter covers any number of components added to one spell.' },
      { topic: 'Capacity', now: 'every Enchantment you have adds its own.' },
    ],
  },
  {
    id: 'v3.3', version: '3.3', date: '2026-11-16', kind: 'rules',
    summary: 'Settles questions the rulebook left open. No scores, decks or costs changed.',
    changes: [
      { topic: 'Unlearn', now: 'you may take any components, as long as what stays is a valid spell of any type. If it is not, the whole spell returns to your hand.', before: 'from a run, you could take a single component only from an end.' },
      { topic: 'When capacity changes', now: 'compare your Enchantments before and after any learning action. More arrives next turn, less is lost at once, and capacity that has not arrived yet is never charged as a loss.', before: 'the rules did not cover capacity that was still on its way.' },
      { topic: 'Spell type', now: 'the components decide it, and a same-energy run is always a Perfect Transmutation. Only a spell with two or more wilds can be read two ways: you name it when you learn it.' },
      { topic: 'End of the game', now: 'whoever draws the last card of the Released Reserve finishes their turn, including Learning.', before: 'the contest ended immediately.' },
      { topic: 'Ascension Trials', now: 'at 5–6 players, Echo counts as a fifth power and the Complete Mastery trial is in play.' },
    ],
  },
  {
    id: 'v3.2', version: '3.2', date: '2026-11-13', kind: 'rules',
    summary: 'The v3.1 test rules become the official rules, with these changes.',
    changes: [
      { topic: 'Wilds', now: 'a wild is whatever the spell needs. It declares only a number, and only in a run.', before: 'a wild in an Enchantment had to be declared as an energy in the deck.' },
      { topic: 'Enchantment size', now: 'at most 4 components at 2–4 players and 5 at 5–6 players.', before: 'the same limits, but only as a result of the wild rule.' },
      { topic: 'Unlearn', now: 'components you take back can be learned again the same turn.', before: 'you had to wait until your next turn.' },
      { topic: 'Empower', now: 'can change a spell into an Enchantment, or an Enchantment into another spell.', before: 'v3.1 did not allow it.' },
      { topic: 'When the Source runs dry mid-turn', now: 'finish the current choice or effect, cast nothing more, then go on to Learning under Drought rules.' },
      { topic: 'Casting near the end', now: 'you can cast a Conjuration or Perfect Transmutation only if the Source holds enough cards for all of it.' },
    ],
  },
  {
    id: 'v3.1', version: '3.1', date: '2026-07-09', kind: 'rules',
    summary: 'New scores, and a cost for tearing spells down. Played as a test version until v3.2.',
    why: 'Rebuilding everything into one huge Transfiguration at the end, for a single counter, paid too well.',
    changes: [
      { topic: 'Scores', now: 'big Conjurations are worth more and Transfigurations about half as much. The top score is 100.', before: 'the top score was 109, for a 15-component Perfect Transmutation.' },
      { topic: 'Reshape', now: 'costs 1 counter for each spell you break down.', before: '1 counter, however many spells.' },
      { topic: 'Unlearn', now: 'you can take back part of a spell if what stays is still valid.', before: 'the whole spell came back.' },
      { topic: '5-component Enchantments', now: 'give +5 counters.', before: 'you could cast every spell and learn without limit.' },
      { topic: 'Capacity you gain', now: 'arrives at the start of your next turn.', before: 'it arrived at once.' },
      { topic: 'Capacity you lose', now: 'you must have enough free counters to pay for the action and the loss, or you cannot take the action.' },
      { topic: 'Empower', now: 'can no longer turn a spell into an Enchantment, or an Enchantment into another spell. (Undone in v3.2.)', before: 'any spell type could become any other.' },
    ],
    scores: { before: SCORES_BEFORE_V31, after: SCORES_V31 },
  },
  {
    id: 'v3.0', version: '3.0', date: '2026-07-06', kind: 'rules',
    summary: 'Echo arrives as a fifth energy for bigger groups, and Enchantments are rebalanced.',
    why: 'In playtests, limitless capacity came too easily with 2 players, and few people managed an Enchantment at all with 5.',
    changes: [
      { topic: 'Deck for 5–6 players', now: 'five energies, including Echo, with values 1–15 and 4 wilds: 79 cards.', before: 'four energies with values 1–20 and 4 wilds: 84 cards.' },
      { topic: 'Player count', now: '2–6 players.', before: '2–7 players.' },
      { topic: 'Starting counters', now: '2 each at 5–6 players. Still 1 each at 2–4.', before: '1 each at every player count.' },
      { topic: '4-component Enchantments', now: 'give +3 counters and score 12.', before: 'they gave limitless casting and learning, and scored 15.' },
      { topic: '5-component Enchantments', now: 'new, and possible only with Echo. They give limitless casting and learning, and score 18.' },
      { topic: 'Wilds in Enchantments', now: 'must be declared as an energy in the deck.' },
    ],
  },
  {
    id: 'v2.8', version: '2.8', date: '2026-04-28', kind: 'start',
    summary: 'The oldest rulebook we still have, last edited on this date, so the log starts here. It already had the four spells, the turn of Collection, Casting and Learning, and the Drought.',
    changes: [],
  },
];
