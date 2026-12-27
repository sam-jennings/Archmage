// The four small pages: landing (home), Learn, Expansions, Studio. One module, switched on data-page.
import './app.js';
import {
  h, t, clear, put, rich, url, playUrl, rulesUrl, energyLegend, spellTile, turnSteps, scoreTable,
  callout, explainerDisclosure, cardFan, RULES, SITE,
} from './ui.js';
import { playTiles } from '../../examples/tiles.js';
import { EXPANSIONS, STUDIO } from '../../data/library.js';

const main = document.getElementById('main');
const page = document.documentElement.dataset.page;
const href = (to) => (to.startsWith('https:') ? to : url(to));

// ── Landing: six doors ────────────────────────────────────────────────────────────
function home() {
  const H = 'home.';
  const door = (key, href, primary) => h('a', { class: 'ax-door' + (primary ? ' ax-door-primary' : ''), href },
    h('span', { class: 'ax-label' }, t(H + 'doors.' + key + '.when')),
    h('h2', null, t(H + 'doors.' + key + '.title')),
    h('p', null, t(H + 'doors.' + key + '.text')),
    h('span', { class: 'ax-go' }, t(H + 'doors.' + key + '.go') + ' →'),
  );
  return [
    h('div', { class: 'ax-hero' },
      h('div', { class: 'ax-hero-text' },
        h('p', { class: 'ax-label' }, t(H + 'eyebrow', RULES.players)),
        h('h1', null, SITE.title),
        h('p', { class: 'ax-lead' }, t(H + 'lead')),
        h('div', { class: 'ax-hero-go' },
          h('a', { class: 'ax-btn ax-btn-primary', href: url('learn/index.html') }, t(H + 'start')),
          h('a', { class: 'ax-btn', href: playUrl() }, t(H + 'doors.play.go')),
        ),
      ),
      cardFan(),
    ),
    h('div', { class: 'ax-doors' }, door('play', playUrl(), true), door('learn', url('learn/index.html')), door('rules', rulesUrl()),
      door('online', url(SITE.links.cardTable)), door('expansions', url('expansions/index.html')), door('trials', url(SITE.links.trialsCompanion))),
    h('div', { class: 'ax-aside' },
      h('a', { class: 'ax-btn ax-btn-quiet', href: url('examples/index.html') }, t(H + 'examples')),
      h('a', { class: 'ax-btn ax-btn-quiet', href: url(SITE.links.boardPdf) }, t(H + 'board')),
      h('a', { class: 'ax-btn ax-btn-quiet', href: SITE.links.screentop }, t(H + 'screentop')),
    ),
    h('div', { dataset: { mount: 'home' } }),
  ];
}

// ── Learn: the first-game path, then the explainer mount ────────────────────────────
function learn() {
  const L = 'learn.';
  const D = RULES.drought;
  const min = RULES.limits.minSpellSize;
  const steps = [
    { key: 'goal', body: () => [cardFan(), h('p', { class: 'ax-lead' }, rich(RULES.goal))] },
    { key: 'cards', body: () => [energyLegend()] },
    { key: 'spells', body: () => [h('div', null, RULES.spellOrder.map((k) => spellTile(k)))] },
    { key: 'turn', body: () => [turnSteps('normal', false)] },
    { key: 'drought', body: () => [h('p', null, h('strong', null, D.trigger)), h('ol', null, D.steps.map((s) => h('li', null, rich(s)))), turnSteps('drought', false), h('p', null, rich(D.end))] },
    { key: 'score', body: () => [scoreTable()] },
  ];
  const slot = h('div', { class: 'ax-stack', id: 'first-game' });
  let at = 0;
  function paint(focus) {
    const step = steps[at];
    const S = L + 'steps.' + step.key + '.';
    const before = t(S + 'before', { min });
    const after = t(S + 'after');
    const heading = h('h2', { tabindex: '-1' }, t(S + 'title'));
    put(clear(slot),
      h('ol', { class: 'ax-progress', 'aria-hidden': 'true' }, steps.map((_, i) => h('li', { dataset: { done: i <= at ? '' : null } }))),
      h('p', { class: 'ax-label' }, t(L + 'step', { n: at + 1, total: steps.length })),
      heading,
      before !== S + 'before' ? h('p', null, before) : null,
      step.body(),
      after !== S + 'after' ? h('p', null, after) : null,
      h('div', { class: 'ax-pathnav' },
        at > 0 ? h('button', { type: 'button', class: 'ax-btn', onclick: () => { at -= 1; paint(true); } }, '← ' + t(L + 'back')) : h('span'),
        at < steps.length - 1
          ? h('button', { type: 'button', class: 'ax-btn ax-btn-primary', onclick: () => { at += 1; paint(true); } }, t(L + 'next') + ' →')
          : h('a', { class: 'ax-btn ax-btn-primary', href: playUrl() }, t(L + 'done') + ' →'),
      ),
    );
    if (focus) { window.scrollTo(0, 0); heading.focus({ preventScroll: true }); }
  }
  paint(false);
  const explainers = SITE.mounts.explainers;
  return h('div', { class: 'ax-path' },
    h('header', { class: 'ax-stack-sm' }, h('h1', null, t(L + 'title')), h('p', null, t(L + 'intro'))),
    slot,
    h('section', { id: 'examples', class: 'ax-stack-sm' }, h('h2', null, t(L + 'examples')), h('p', { class: 'ax-note' }, t(L + 'examplesIntro')), playTiles()),
    // Prompt 2 mounts here: add entries to data/site.js → mounts.explainers.
    h('section', { id: 'explainers', class: 'ax-stack-sm', dataset: { mountList: 'explainers' } },
      h('h2', null, t(L + 'explainers')),
      explainers.length
        ? [h('p', { class: 'ax-note' }, t(L + 'explainersIntro')), h('div', null, explainers.map((e) => explainerDisclosure(e, true)))]
        : h('p', { class: 'ax-note' }, t(L + 'explainersEmpty')),
    ),
  );
}

// ── Expansions: what a player can try, then drafts, then ideas ───────────────────────
const linkItem = (item) => h('li', null, h('a', { href: href(item.href) },
  h('b', null, item.title), item.players ? h('span', { class: 'ax-links-tag' }, item.players) : null, h('span', null, item.text)),
  item.pdf ? h('a', { class: 'ax-links-extra', href: href(item.pdf) }, item.title + ': ' + t('studio.pdf')) : null);
const linkGroup = (g, ...after) => h('section', { id: g.id, class: 'ax-stack-sm' },
  h('h2', null, g.title), g.note ? h('p', { class: 'ax-note' }, g.note) : null, h('ul', { class: 'ax-links' }, g.items.map(linkItem)), after);

function expansions() {
  const E = 'expansions.';
  const [tryNow, ...rest] = EXPANSIONS;
  return h('div', { class: 'ax-path' },
    h('header', { class: 'ax-stack-sm' }, h('h1', null, t(E + 'title')), h('p', null, t(E + 'intro'))),
    linkGroup(tryNow, h('p', null, h('a', { class: 'ax-btn ax-btn-primary', href: url(SITE.links.cardTable) }, t(E + 'table')))),
    h('section', { id: 'trials', class: 'ax-stack-sm' }, h('h2', null, t(E + 'trials.title')), h('p', null, t(E + 'trials.note')),
      h('p', null, h('a', { class: 'ax-btn', href: url(SITE.links.trialsCompanion) }, t(E + 'trials.go')))),
    rest.map((g) => linkGroup(g)),
  );
}

// ── Studio: designer links, kept off every player path ──────────────────────────────
function studio() {
  const S = 'studio.';
  return h('div', { class: 'ax-path' },
    h('header', { class: 'ax-stack-sm' }, h('h1', null, t(S + 'title')), h('p', { class: 'ax-callout ax-callout-clarification' }, 'Designer notes · draft · not rules'), h('p', null, t(S + 'intro'))),
    STUDIO.map((g) => linkGroup(g)),
    callout('clarification', t(S + 'checksText'), t(S + 'checks')),
  );
}

put(clear(main), ({ home, learn, expansions, studio })[page]());

// A deep link to one explainer (learn/index.html#explainer-unlearn) opens it.
function openLinked() {
  const target = location.hash.startsWith('#explainer-') ? document.getElementById(location.hash.slice(1)) : null;
  if (target) { target.open = true; target.scrollIntoView(); }
}
openLinked();
window.addEventListener('hashchange', openLinked);
