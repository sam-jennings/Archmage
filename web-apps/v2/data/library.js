// LINK LISTS for the Expansions page and the Studio. No rules live here.
// Hrefs are relative to web-apps/v2/. `note` is what a reader needs to know before opening it.
// Every link that was on the old front page is on the home page, on Expansions or in STUDIO
// (decision 2026-12-27-one-homepage).
const DRAFT = 'studio/expansions/';
const REPO = 'https://github.com/sam-jennings/Archmage/blob/main/';
const OLD = 'meta/experiments/echo-option-2/baseline/';

export const EXPANSIONS = [
  {
    id: 'try', title: 'Try one now', note: 'These have draft rules, and the online card table can play them.',
    items: [
      { title: 'The Schools', players: '2–6 players', text: 'Draft a School for an always-on Talent and an endgame scoring Lean.', href: DRAFT + 'schools-and-last-rites-expansion-the-schools-v0-2.html' },
      { title: 'The Last Rites', players: '2–6 players', text: 'Sacrifice components for once-only Rites during the Drought.', href: DRAFT + 'schools-and-last-rites-expansion-the-last-rites-v0-2.html' },
      { title: 'The Schism', players: '2 players', text: 'One of you splits the cards, the other chooses, every round.', href: DRAFT + 'the-schism-expansion-the-schism-v0-1.html' },
      { title: 'Rituals & Mastery Seals', players: '2–6 players', text: 'Earn Seals from public Rituals and keep their abilities while the spells behind them stand. This page has draft v0.1; the card table plays the newer v0.2.', href: DRAFT + 'rituals-and-seals-expansion-rituals-mastery-seals-v0-1.html' },
      { title: 'Spell Duels', players: '2–6 players', text: 'Stake components in clashes. The card table plays Tier 2 of the five tiers.', href: DRAFT + 'spell-duels-expansion-b-spell-duels-reconciled-tiered.html' },
    ],
  },
  {
    id: 'drafts', title: 'Draft rules', note: 'Written, but not on the card table.',
    items: [
      { title: 'Foci & Conduits', players: '2–6 players', text: 'Draft unique spell attachments, then chain smaller spells through Conduits.', href: DRAFT + 'foci-and-conduits-expansion-foci-conduits-v0-1.html' },
      { title: 'The Null Cabal', players: '3–6 players', text: 'Uncover a hidden Cabalist before the Drought vote.', href: DRAFT + 'null-cabal-expansion-the-null-cabal-v0-1.html' },
      { title: 'The Attuned Rival', players: '1 player', text: 'Play alone against an automated rival.', href: DRAFT + 'solo-attuned-rival-solo-mode-the-attuned-rival-v0-1.html' },
    ],
  },
  {
    id: 'ideas', title: 'Early ideas', note: 'Concepts only. There is nothing to play yet.',
    items: [
      { title: 'The Conclave', text: 'Negotiate through Agendas, Influence, Pacts and Edicts.', href: DRAFT + 'the-conclave.html' },
      { title: 'Co-op and solo concept', text: 'Play together against the dying Source.', href: DRAFT + 'the-convergence.html' },
      { title: 'The Living Array', text: 'Turn the shared Array into a source of competition.', href: DRAFT + 'the-living-array.html' },
      { title: 'The Overtones', text: 'Race to claim high-value components from a public rack.', href: DRAFT + 'the-overtones.html' },
    ],
  },
];

export const STUDIO = [
  {
    id: 'expansions', title: 'Expansion design',
    items: [
      { title: 'Expansion designs', text: 'Every design with its stage, players and the rules for combining them.', href: DRAFT + 'index.html' },
      { title: 'Ascension Trials design page', text: 'Status and design notes.', href: DRAFT + 'ascension-trials.html' },
      { title: 'Player interaction and conflict', text: 'Idea bank for interactive expansions.', href: DRAFT + 'expansion-concepts-player-interaction.html' },
      { title: 'Directions after Echo', text: 'Where expansions could go next.', href: DRAFT + 'future-directions-expansion-directions-post-echo-exploration.html' },
      { title: 'Old expansion thread', text: 'What was kept from earlier work.', href: DRAFT + 'old-expansion-thread-review.html' },
      { title: 'Schools and Last Rites playtest plans', text: 'Templates for the two expansions.', href: DRAFT + 'schools-and-last-rites-playtest-plans-schools-last-rites-templates.html' },
      { title: 'Vocabulary and metadata notes', text: 'Automated checks on the expansion pages.', href: DRAFT + 'lint.html' },
    ],
  },
  {
    id: 'rulebook', title: 'Rulebook files', note: 'The source files, on GitHub.',
    items: [
      { title: 'Complete Rulebook', text: 'The rulebook every other page follows.', href: REPO + 'rulebook/Archmage%20Ascension%20-%20Complete%20Rulebook.md' },
      { title: 'Scoring System Reference', text: 'Every score table and scoring rule in one place.', href: REPO + 'rulebook/Scoring%20System%20Reference.md' },
      { title: 'Glossary', text: 'Every game term, defined once.', href: REPO + 'rulebook/GLOSSARY.md' },
      { title: 'Story', text: 'The world and the end-of-game narrative.', href: REPO + 'rulebook/Story.md' },
      { title: 'Ascension Trials rules', text: 'The rules text of the advanced finale.', href: REPO + 'rulebook/Ascension%20Trials.md' },
      { title: 'All project files', text: 'The GitHub repository.', href: 'https://github.com/sam-jennings/Archmage' },
    ],
  },
  {
    id: 'cards', title: 'Card design and print',
    items: [
      { title: 'Card playtable', text: 'Single card, grid, fanned hand, or print proof.', href: '../../card-design/playtable.html' },
      { title: 'Mobile playtable', text: 'The card renderer laid out for a phone.', href: '../../card-design/playtable-mobile.html' },
      { title: 'Playtable layout sandbox', text: 'Some of its files are missing, so it opens almost empty.', href: '../../card-design/incoming/playtable_sandbox%20(layout).html' },
      { title: 'Card face alternatives', text: 'Side-by-side review, 30 September 2026.', href: '../../card-design/incoming/2026-09-30-card-face-alternatives.html' },
      { title: 'Master style board', text: 'The visual system on one board.', href: '../../card-design/generated/Style%20Board.html' },
      { title: 'Card review board', text: 'Cards laid out for review.', href: '../../card-design/generated/Review%20Board.html' },
      { title: 'Production board', text: 'Production-ready card layout.', href: '../../card-design/generated/Production%20Board.html' },
      { title: 'Card back (print file)', text: 'PDF for the printer.', href: '../../card-design/export-printenbind/archmage-back.pdf' },
      { title: 'Card back (Component Studio)', text: 'PDF from the alternate export.', href: '../../card-design/export-cs3/card-back.pdf' },
    ],
  },
  {
    id: 'tools', title: 'Pitch, prototype and playtests',
    items: [
      { title: 'Pitch sheet', text: 'One-page overview for publishers.', href: '../../pitch/archmage_pitch_sheet.html' },
      { title: 'Digital game', text: 'Parked solo prototype. Its rules may lag the current version.', href: '../archmage-ascension/Archmage%20Ascension.html' },
      { title: 'Idea refinery review', text: 'Review of the design-assistant evaluation runs.', href: '../../tools/aa-idea-refinery-eval-review.html' },
      { title: 'French player reference', text: 'Référence du joueur, for the six-player session.', href: '../../_review/FR_6P_SESSION_2026-08/AA-Reference-FR.html', pdf: '../../_review/FR_6P_SESSION_2026-08/AA-Reference-FR.pdf' },
      { title: 'French feedback sheet', text: 'Feuille de retour, for after the game.', href: '../../_review/FR_6P_SESSION_2026-08/AA-Retour-Joueurs-FR.html', pdf: '../../_review/FR_6P_SESSION_2026-08/AA-Retour-Joueurs-FR.pdf' },
      { title: 'Observation grid', text: 'The host’s tally sheet for that session.', href: '../../_review/FR_6P_SESSION_2026-08/AA-Observation-Grid.html', pdf: '../../_review/FR_6P_SESSION_2026-08/AA-Observation-Grid.pdf' },
    ],
  },
  {
    id: 'archive', title: 'Older pages', note: 'Replaced by the player site. Kept for comparison.',
    items: [
      { title: 'Classic Online Rules', text: 'The tabbed rules page. Its Trials section is from an older draft.', href: '../archmage-reference.html' },
      { title: 'Classic Quick Reference Card', text: 'Includes a hand checker.', href: '../player-reference/player-reference.html' },
      { title: 'Classic Trials companion', text: 'The original multiplayer version.', href: '../trials-multiplayer.html' },
      { title: 'Spellbook Optimizer', text: 'Uses old v2.8 scores, so its answers are wrong for today’s rules.', href: '../spellbook-optimizer.html' },
      { title: 'Online Rules v2.8', text: 'Not current. Unstyled, and some links inside it are dead.', href: '../../' + OLD + 'web-apps/archmage-reference.html' },
      { title: 'Quick Reference Card v2.8', text: 'Not current. Unstyled, and some links inside it are dead.', href: '../../' + OLD + 'web-apps/player-reference.html' },
      { title: 'Complete Rulebook v2.8', text: 'Not current. On GitHub.', href: REPO + OLD + 'rulebook/Archmage%20Ascension%20-%20Complete%20Rulebook.md' },
      { title: 'Scoring System Reference v2.8', text: 'Not current. On GitHub.', href: REPO + OLD + 'rulebook/Scoring%20System%20Reference.md' },
    ],
  },
];
