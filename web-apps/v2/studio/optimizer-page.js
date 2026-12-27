// The Spellbook Optimizer page (web-apps/spellbook-optimizer.html): form in, plan out.
import { RULES, castTier, deckProfile, points } from '../data/current.js';
import { cardLabel, parsePosition } from './optimizer.js';

const $ = (id) => document.getElementById(id);
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const MOST = 12;
let worker = null;
let chosen = false; // the player picked a number of counters, so stop suggesting one

// ── Counters: suggested from the Spellbook until the player picks ───────────────────
$('counters').innerHTML = '<option value="none">No limit</option>' + Array.from({ length: MOST }, (_, i) => `<option>${i + 1}</option>`).join('');
const group = () => document.querySelector('[name=group]:checked').value;
function suggest() {
  const filled = $('book').value.trim() !== '';
  $('counters').options[0].disabled = filled;
  let capacity = null;
  try {
    const rules = { deck: deckProfile(group()), points };
    const { book } = parsePosition('', $('book').value, rules);
    capacity = RULES.players.groups.find((g) => g.id === group()).startingCounters + book.reduce((n, sp) => n + (sp.kind === 'enchantment' ? castTier('enchantment', sp.cards.length).counters : 0), 0);
  } catch { /* half-typed or empty: nothing to suggest yet */ }
  if (!filled) { if (!chosen) $('counters').value = 'none'; }
  else if ((!chosen && capacity) || $('counters').value === 'none') $('counters').value = String(Math.min(MOST, capacity || 1));
  $('counters-hint').textContent = capacity
    ? `Your Spellbook gives you ${capacity}. Choose fewer if you have already spent some this turn.`
    : 'Learning a spell costs 1 counter, so 3 counters means at most 3 new spells.';
}

// ── Showing a plan ──────────────────────────────────────────────────────────────────
const at = (card, spell) => card.v ?? spell?.as.get(card) ?? 99;
const chip = (card, spell) => {
  const number = card.e === 'wild' && spell?.as.get(card);
  return `<span class="card-chip e-${card.e}">${number ? `W as ${number}` : cardLabel(card).replace(/^W.+/, 'W')}</span>`;
};
const chips = (cards, spell) => `<span class="cards">${cards.slice().sort((a, b) => at(a, spell) - at(b, spell) || a.e.localeCompare(b.e)).map((c) => chip(c, spell)).join('')}</span>`;
const kind = (spell) => RULES.spells[spell.kind].name;
const a = (spell) => (/^[AEIOU]/.test(kind(spell)) ? 'an ' : 'a ') + kind(spell);

const say = {
  learn: (s) => `<strong>Learn</strong> ${chips(s.cards, s.to[0])} as ${a(s.to[0])}.`,
  empower: (s) => `<strong>Empower</strong> your ${kind(s.from[0])} ${chips(s.from[0].cards, s.from[0])} with ${chips(s.cards, s.to[0])}.${s.to[0].kind === s.from[0].kind ? '' : ` It becomes ${a(s.to[0])}.`}`,
  unlearn: (s) => (s.to.length
    ? `<strong>Unlearn</strong> ${chips(s.cards)} from your ${kind(s.from[0])}, back to your hand. ${chips(s.to[0].cards, s.to[0])} stays as ${a(s.to[0])}.`
    : `<strong>Unlearn</strong> this whole ${kind(s.from[0])}, back to your hand: ${chips(s.from[0].cards, s.from[0])}`),
  reshape: (s) => `<strong>Reshape</strong> ${s.from.map((x) => chips(x.cards, x)).join(' and ')} into ${s.to.map((x) => `${a(x)} ${chips(x.cards, x)}`).join(' and ')}.`,
};
const step = (s) => `<li>${say[s.t](s)}<span class="cost">Costs ${count(s.cost, 'counter')}${s.loss ? `, and you lose ${s.loss} more because the Enchantment${s.t === 'reshape' ? 's give' : ' gives'} less` : ''}.</span></li>`;
const spellRow = (sp) => `<div class="spell-row"><span class="spell-type-badge type-${sp.kind}">${kind(sp)}</span><span class="spell-pts"><strong>${sp.score}</strong> ${sp.score === 1 ? 'pt' : 'pts'}</span><div class="cards-list">${chips(sp.cards, sp)}</div></div>`;

function planCard(p, i, start) {
  const change = p.score - start;
  return `<section class="partition-card${i ? '' : ' rank-1'}">
    <div class="partition-header"><span class="rank-badge">${i ? `Option ${i + 1}` : 'Best turn'}</span><span class="partition-score">${p.score} pts</span>
      <span class="partition-meta">${start ? (change ? `up ${change} from ${start}<br>` : 'no change<br>') : ''}${count(p.used, 'counter')} used</span></div>
    ${p.steps.length ? `<h2 class="part-title">What to do</h2><ol class="steps">${p.steps.map(step).join('')}</ol>` : '<div class="empty-notice">Leave your spells as they are. No learning action adds points.</div>'}
    ${p.book.length ? `<h2 class="part-title">Your Spellbook at the end</h2><div class="spells-list">${p.book.slice().sort((x, y) => y.score - x.score).map(spellRow).join('')}</div>` : ''}
    ${p.unused.length ? `<div class="unused-bar"><span class="unused-label">Left in hand:</span>${chips(p.unused)}</div>` : ''}
  </section>`;
}
function show({ start, plans, complete }) {
  const [best, ...rest] = plans;
  $('results').innerHTML = planCard(best, 0, start)
    + (rest.length ? `<details class="others"><summary>${rest.length === 1 ? 'Another option' : `${rest.length} more options`}</summary>${rest.map((p, i) => planCard(p, i + 1, start)).join('')}</details>` : '')
    + `<p class="field-hint">${complete ? '' : 'There were too many turns to try them all, so this is the best one found in 4 seconds. '}Scores are for the base game, rules v${RULES.version}. Points from expansions, such as a School’s bonus, are not counted.</p>`;
  $('results').classList.add('visible');
  $('results').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

// ── Running it ──────────────────────────────────────────────────────────────────────
function busy(on) { $('go').disabled = on; $('go').textContent = on ? 'Working it out…' : 'Find my best turn'; }
function fail(message) { $('error').textContent = message; $('error').classList.add('visible'); }
function run(event) {
  event.preventDefault();
  $('error').classList.remove('visible');
  $('results').classList.remove('visible');
  worker?.terminate();
  worker = new Worker(new URL('./optimizer-worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => { busy(false); if (data.error) fail(data.error); else show(data.result); };
  worker.onerror = () => { busy(false); fail('This browser could not run the Optimizer. Try a newer one.'); };
  busy(true);
  worker.postMessage({ hand: $('hand').value, book: $('book').value, group: group(), counters: $('counters').value === 'none' ? Infinity : Number($('counters').value) });
}
$('form').addEventListener('submit', run);
$('hand').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('form').requestSubmit(); } });
$('book').addEventListener('input', suggest);
$('counters').addEventListener('change', () => { chosen = true; });
for (const radio of document.querySelectorAll('[name=group]')) radio.addEventListener('change', suggest);
$('example').addEventListener('click', () => {
  $('hand').value = 'R7 R8 R10 R11 F6 F7 A8 V13';
  $('book').value = 'V1 V2 V3 V4\nV9 A9 F9 W';
  chosen = false;
  suggest();
});
suggest();
