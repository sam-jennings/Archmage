// TABLE COMPANION — a quick reference for use during a game. Phone-first, four views behind
// a tab bar: Turn · Spells · Score · Set-up. Deep links: #turn #drought #spells #score
// #set-up. The folder and the internal key are still `play`, so old links keep working;
// #check (the hand checker, removed 2026-12-27) opens Turn.
import './app.js';
import {
  h, t, clear, rich, url, rulesUrl, callout, getGroup, onGroup, setGroup, segmented,
  spellTile, turnSteps, scoreTable, ladderTable, setupSteps, reminders, learningActions, variantNotes,
  scoreCalculator, explainerMount, miniCards, icon, RULES, groupById,
} from './ui.js';

const main = document.getElementById('main');
const tabsNav = document.getElementById('tabs');
const TABS = ['turn', 'spells', 'score', 'set-up'];
const ALIAS = { start: 'set-up', setup: 'set-up', scoring: 'score' };

const players = () => h('div', { class: 'ax-row ax-players' },
  h('span', { class: 'ax-label', 'aria-hidden': 'true' }, t('players.label')),
  segmented({ label: t('players.label'), options: RULES.players.groups.map((g) => ({ value: g.id, label: t('players.' + g.id) })), value: getGroup(), onChange: setGroup }),
);
const head = (title, extra) => h('div', { class: 'ax-view-head' }, h('h1', null, title), extra);
const more = (id) => h('a', { class: 'ax-more', href: rulesUrl(id) }, t('fullRule') + ' →');

// ── Spells ──────────────────────────────────────────────────────────────────────────
function viewSpells() {
  const W = RULES.wildRule;
  return [
    head(t('play.spells.title'), players()),
    h('div', null, RULES.spellOrder.map((kind) => spellTile(kind, getGroup()))),
    h('details', { class: 'ax-disc', id: 'wilds', style: 'margin-top:8px' },
      h('summary', null,
        miniCards([{ e: 'wild' }]),
        h('span', { class: 'ax-disc-head' }, h('span', { class: 'ax-disc-title' }, t('play.spells.wilds')), h('span', { class: 'ax-disc-sub' }, t('play.spells.wildsSub')))),
      h('div', { class: 'ax-disc-body' },
        h('ul', null, W.lines.map((line) => h('li', null, rich(line)))),
        callout('clarification', W.enchantmentConsequence),
        more('wilds'),
      ),
    ),
  ];
}

// ── Turn (Normal / Drought) ─────────────────────────────────────────────────────────
function viewTurn(mode) {
  const T = 'play.turn.';
  const g = groupById(getGroup());
  const toggle = segmented({
    label: t(T + 'modeLabel'),
    options: [{ value: 'normal', label: t(T + 'normal') }, { value: 'drought', label: t(T + 'drought') }],
    value: mode,
    onChange: (value) => { location.hash = value === 'drought' ? 'drought' : 'turn'; },
  });
  const capacity = h('details', { class: 'ax-disc', id: 'counters' },
    h('summary', null, h('span', { class: 'ax-disc-head' }, h('span', { class: 'ax-disc-title' }, t(T + 'capacity')), h('span', { class: 'ax-disc-sub' }, t(T + 'capacitySub')))),
    h('div', { class: 'ax-disc-body' },
      h('ul', null, RULES.capacity.lines.map((line) => h('li', null, rich(line)))),
      h('p', null, t(T + 'start', { counters: t('counters', { n: g.startingCounters }) }) + ' (' + t('players.' + g.id) + ' ' + t('players.suffix') + ')'),
      ladderTable(getGroup()),
      h('ul', null, RULES.capacity.timing.map((line) => h('li', null, rich(line)))),
      more('counters'),
      explainerMount('counters'),
    ),
  );
  if (mode === 'drought') {
    const D = RULES.drought;
    return [
      head(t(T + 'title'), toggle),
      h('div', { class: 'ax-stack' },
        h('div', { class: 'ax-panel ax-stack-sm' },
          h('span', { class: 'ax-label' }, t(T + 'begun')),
          h('p', null, h('strong', null, D.trigger)),
          h('ol', null, D.steps.map((s) => h('li', null, rich(s)))),
        ),
        turnSteps('drought', true),
        h('p', { class: 'ax-note' }, t(T + 'mark')),
        h('div', null, h('h2', { class: 'ax-label' }, t(T + 'learning')), h('div', { style: 'margin-top:8px' }, learningActions(false))),
        capacity,
        h('div', { class: 'ax-panel ax-stack-sm' }, h('span', { class: 'ax-label' }, t(T + 'ends')), h('p', null, rich(D.end)), h('a', { class: 'ax-more', href: '#score' }, t('play.score.title') + ' →')),
        more('drought-turn'),
      ),
    ];
  }
  return [
    head(t(T + 'title'), toggle),
    h('div', { class: 'ax-stack' },
      turnSteps('normal', true),
      variantNotes('collection'),
      h('p', { class: 'ax-note' }, t(T + 'mark')),
      h('div', null, h('h2', { class: 'ax-label' }, t(T + 'learning')), h('div', { style: 'margin-top:8px' }, learningActions(false))),
      capacity,
      h('div', { class: 'ax-panel' }, h('span', { class: 'ax-label' }, t(T + 'reminders')), reminders()),
      more('normal-turn'),
    ),
  ];
}

// ── Score ───────────────────────────────────────────────────────────────────────────
function viewScore() {
  const S = 'play.score.';
  const tableSlot = h('div');
  const paintTable = (hit) => clear(tableSlot).append(scoreTable(getGroup(), hit));
  const calculator = scoreCalculator(paintTable);
  return [
    head(t(S + 'title'), players()),
    h('div', { class: 'ax-stack' },
      tableSlot,
      RULES.status === 'under-test' ? callout('under-test', t('badge.under-test', { version: RULES.version }) + '.') : null,
      h('p', { class: 'ax-note' }, h('strong', null, t(S + 'tiebreak') + ': '), RULES.tiebreakers.join(' → ')),
      h('section', { class: 'ax-panel', id: 'score-calculator' }, h('h2', { class: 'ax-label' }, t(S + 'calc')), calculator),
      more('recognition-points'),
    ),
  ];
}

// ── Set-up ──────────────────────────────────────────────────────────────────────────
function viewSetup() {
  const g = groupById(getGroup());
  const deck = RULES.decks[g.deck];
  return [
    head(t('play.setup.title'), players()),
    h('div', { class: 'ax-stack' },
      h('div', { class: 'ax-panel' }, h('span', { class: 'ax-label' }, t('play.setup.deckFor', { group: t('players.' + g.id) })), setupSteps(g.id)),
      deck.status === 'under-test' ? callout('under-test', deck.statusNote) : null,
      h('div', { class: 'ax-row ax-row-between' }, more('set-up'), h('a', { class: 'ax-more', href: url('learn/index.html') }, t('play.setup.firstGame') + ' →')),
    ),
  ];
}

// ── Router ──────────────────────────────────────────────────────────────────────────
const VIEWS = { turn: () => viewTurn('normal'), spells: viewSpells, score: viewScore, 'set-up': viewSetup };

function tabFor(raw) {
  if (TABS.includes(raw)) return raw;
  if (raw === 'drought') return 'turn';
  if (raw === 'counters' || RULES.learning.some((a) => a.key === raw)) return 'turn';
  if (raw === 'wilds' || raw.startsWith('spell-')) return 'spells';
  if (raw === 'score-calculator') return 'score';
  return ALIAS[raw] || 'turn';
}

function route(focus) {
  const raw = decodeURIComponent(location.hash.slice(1));
  const tab = tabFor(raw);
  const view = raw === 'drought' ? () => viewTurn('drought') : VIEWS[tab];
  clear(main).append(h('div', { class: 'ax-view', id: 'view-' + tab }, view()));
  clear(tabsNav).append(...TABS.map((key) => h('a', { href: '#' + key, 'aria-current': key === tab ? 'true' : null }, icon(key), t('play.tabs.' + key))));
  // A deep link to something inside a view (#counters, #unlearn, #wilds…): open and show it.
  const inner = raw !== tab && raw !== 'drought' ? document.getElementById(raw) : null;
  if (inner) {
    if (inner.tagName === 'DETAILS') inner.open = true;
    inner.scrollIntoView({ block: 'start' });
  } else if (focus) {
    window.scrollTo(0, 0);
  }
  if (focus) { main.setAttribute('tabindex', '-1'); main.focus({ preventScroll: true }); }
}

window.addEventListener('hashchange', () => route(true));
onGroup(() => {
  route(false);
  const pressed = main.querySelector('.ax-view-head .ax-seg button[aria-pressed="true"]');
  if (pressed) pressed.focus({ preventScroll: true });
});
tabsNav.setAttribute('aria-label', t('play.tabsLabel'));
route(false);
