// Runs the Spellbook Optimizer off the page's own thread, so the page never freezes.
import { castTier, deckProfile, points } from '../data/current.js';
import { parsePosition, plan } from './optimizer.js';

const rulesFor = (group) => ({ deck: deckProfile(group), points, capacity: (size) => castTier('enchantment', size).counters });

self.onmessage = ({ data }) => {
  try {
    const rules = rulesFor(data.group);
    const position = parsePosition(data.hand, data.book, rules);
    self.postMessage({ position, result: plan(position, rules, { counters: data.counters, budget: 4000 }) });
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
