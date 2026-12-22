// The list of example plays, as links. Used by the examples page and by Learn.
import { h, url, miniCards } from '../assets/js/ui.js';
import { PLAYS, card } from './plays.js';
import { E } from './strings.en.js';

export const playTiles = () => h('ul', { class: 'ax-links' }, PLAYS.map((play) => h('li', null,
  h('a', { href: url('examples/index.html') + '#' + play.id, class: 'ax-tile' },
    miniCards(play.tile.split(' ').map(card)),
    h('span', null, h('b', null, E.plays[play.id].title), h('span', null, E.plays[play.id].blurb)),
  ))));
