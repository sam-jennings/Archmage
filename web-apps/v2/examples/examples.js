// EXAMPLE PLAYS — the page. Draws each table that plays.js returns, one step at a time.
import '../assets/js/app.js';
import { h, put, clear, rich, symbolUrl, cardName, rulesUrl, url, t, RULES } from '../assets/js/ui.js';
import { PLAYS, buildPlay, cardId, judge, same, bookPoints } from './plays.js';
import { playTiles } from './tiles.js';
import { E } from './strings.en.js';

const main = document.getElementById('main');
const Z = E.zones;
const fillIn = (text, vars) => text.replace(/\{(\w+)\}/g, (m, key) => (key in vars ? vars[key] : m));
const art = (name) => url('assets/art/table/' + name + '.webp');

// ── Cards and zones ─────────────────────────────────────────────────────────────────
/** One of the game's own cards, redrawn to read when small: a large value in the corner, and
 *  the card's central art below it. A card covered by the next one shows only its left strip,
 *  so there the symbol goes under the value instead of the art. Never both. */
function face(c, glow, covered) {
  const wildAs = c.as ? ' ' + fillIn(Z.wildAs, { v: c.as.v }) : '';
  return h('span', { class: 'pl-card', role: 'img', 'aria-label': cardName(c) + wildAs, dataset: { e: c.e, glow: glow.some((g) => same(g, c)) ? '' : null } },
    covered ? null : h('img', { class: 'pl-art pl-emblem', src: art(cardId(c)), alt: '', width: 240, height: 341, decoding: 'async' }),
    h('span', { class: 'pl-corner' }, h('b', null, c.as ? c.as.v : c.v), covered ? h('img', { src: symbolUrl(c.e), alt: '', width: 16, height: 16 }) : null));
}
/** Overlapped cards: every one but the last is covered. */
const fan = (cards, glow, extra) => h('div', { class: 'pl-fan' }, cards.map((c, i) => face(c, glow, i < cards.length - 1)), extra);
const label = (text, extra) => h('p', { class: 'pl-label' }, h('span', null, text), extra ? h('span', { class: 'pl-extra' }, extra) : null);
const token = (kind) => h('img', { class: 'pl-token', src: art('counter'), alt: '', width: 96, height: 96, dataset: { kind } });

/** A pile: face down (the Source) or face up (the Arcane Reserve), with how many cards are in it. */
function pile(name, shortName, count, top, glow, tone) {
  return h('div', { class: 'pl-pile', role: 'img', 'aria-label': name + ': ' + t('cards', { n: count }) + (top ? ', ' + cardName(top) : ''), dataset: { tone } },
    h('span', { class: 'pl-pile-name' }, shortName),
    count ? h('span', { class: 'pl-stack', dataset: { deep: count > 1 ? '' : null } }, top ? face(top, glow) : h('span', { class: 'pl-card' }, h('img', { class: 'pl-art', src: art('back'), alt: '', width: 240, height: 341 }))) : h('span', { class: 'pl-card pl-none' }),
    h('span', { class: 'pl-pile-n' }, count ? t('cards', { n: count }) : Z.gone));
}

function spell(cards, i, s, mine) {
  const kind = judge(cards);
  const name = RULES.spells[kind.kind].name;
  const casting = mine && s.on.includes(i);
  return h('div', { class: 'pl-spell', role: 'group', 'aria-label': name + ', ' + t('pts', { n: kind.pts }) + (casting ? ', ' + Z.counterOn : ''), dataset: { active: mine && s.glowSpell === i ? '' : null } },
    fan(cards, mine ? s.glow : [], casting ? token('on') : null),
    mine ? h('p', { class: 'pl-spell-name' }, h('span', null, name), h('b', null, t('pts', { n: kind.pts }))) : null);
}

function shared(s) {
  if (s.released != null) return h('div', { class: 'pl-shared pl-shared-dry' }, pile(Z.released, Z.released, s.released, null, [], 'released'));
  return h('div', { class: 'pl-shared' },
    pile(Z.source, Z.source, s.source, null, []),
    h('div', { class: 'pl-array', role: 'group', 'aria-label': Z.array }, h('span', { class: 'pl-pile-name' }, Z.array), h('div', { class: 'pl-array-cards' }, s.array.map((c) => face(c, s.glow)))),
    pile(Z.reserve, Z.reserveShort, s.reserve, s.reserveTop, s.glow));
}

function table(s) {
  const others = s.players - 1;
  const rivalNote = others > 1 ? fillIn(Z.rivalHold, { n: s.hidden }) : fillIn(Z.rivalHand, { n: s.hidden });
  const kept = Math.max(0, s.capacity - s.on.length - s.free);
  return h('div', { class: 'pl-table' },
    h('section', { class: 'pl-rival' },
      label(others > 1 ? fillIn(Z.rivals, { n: others }) : Z.rival, rivalNote),
      s.rival.length ? h('div', { class: 'pl-book' }, s.rival.map((c, i) => spell(c, i, s, false))) : null),
    shared(s),
    h('section', { class: 'pl-mine' },
      label(Z.book, s.book.length ? t('pts', { n: bookPoints(s.book) }) : null),
      h('div', { class: 'pl-book', dataset: { scored: s.scored ? '' : null } }, s.book.length ? s.book.map((c, i) => spell(c, i, s, true)) : h('p', { class: 'pl-empty' }, Z.bookEmpty))),
    h('section', { class: 'pl-seat' },
      h('div', { class: 'pl-hand' }, label(Z.hand), s.hand.length ? fan(s.hand, s.glow) : h('p', { class: 'pl-empty' }, Z.handEmpty)),
      h('div', { class: 'pl-pool' }, label(Z.counters),
        h('div', { class: 'pl-tokens', role: 'img', 'aria-label': fillIn(Z.countersLabel, { free: s.free, total: s.capacity }) + (s.pending ? ', ' + fillIn(Z.pending, { n: s.pending }) : '') },
          Array.from({ length: s.free }, () => token('free')), Array.from({ length: s.on.length + kept }, () => token('used'))),
        s.pending ? h('p', { class: 'pl-pending' }, fillIn(Z.pending, { n: s.pending })) : null)));
}

/** Where this step sits in the turn. During the Drought there is no Casting and no Recall. */
function track(s) {
  const steps = RULES.turn[s.released != null ? 'drought' : 'normal'].filter((x) => !x.absent);
  return h('ol', { class: 'pl-track' }, steps.map((x) => h('li', { 'aria-current': x.key === s.phase ? 'step' : null }, x.name)));
}

// ── The two views: the list, and one play ───────────────────────────────────────────
function list() {
  put(clear(main), h('div', { class: 'ax-path' }, h('header', { class: 'ax-stack-sm' }, h('h1', null, E.title), h('p', null, E.intro)), playTiles()));
}

function show(play) {
  const states = buildPlay(play.id);
  const following = PLAYS[PLAYS.indexOf(play) + 1];
  let at = 0;
  const steps = h('p', { class: 'ax-label' });
  const say = h('div', { class: 'pl-say', 'aria-live': 'polite' });
  const slot = h('div', { class: 'pl-slot' });
  const nav = h('div', { class: 'pl-nav' });
  const go = (to) => { at = to; paint(); };
  function paint() {
    const s = states[at];
    steps.textContent = fillIn(E.step, { n: at + 1, total: states.length });
    put(clear(say), track(s), h('h2', null, s.heading), h('p', null, rich(s.say)));
    put(clear(slot), table(s));
    const last = at === states.length - 1;
    const focused = nav.contains(document.activeElement);
    const forward = !last
      ? h('button', { type: 'button', class: 'ax-btn ax-btn-primary', onclick: () => go(at + 1) }, E.next + ' →')
      : following
        ? h('a', { class: 'ax-btn ax-btn-primary', href: '#' + following.id }, E.nextPlay + ' →')
        : h('a', { class: 'ax-btn ax-btn-primary', href: '#' }, E.all);
    put(clear(nav), h('button', { type: 'button', class: 'ax-btn', disabled: at === 0, onclick: () => go(at - 1) }, '← ' + E.back), steps, forward);
    if (focused) forward.focus({ preventScroll: true });
  }
  paint();
  put(clear(main), h('div', { class: 'pl-page' },
    h('header', { class: 'pl-head' }, h('a', { class: 'ax-more', href: '#' }, '← ' + E.all), h('h1', null, E.plays[play.id].title)),
    say, slot, nav,
    h('p', { class: 'ax-note' }, h('a', { class: 'ax-more', href: rulesUrl(play.rule) }, E.rules + ' →'))));
}

function route() {
  const play = PLAYS.find((p) => '#' + p.id === location.hash);
  if (play) show(play); else list();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
