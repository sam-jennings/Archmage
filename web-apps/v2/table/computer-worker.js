// The computer player thinks here, beside the page, so the table stays quick to tap.
import { loadPlayer } from './computer.js';

const ready = fetch(new URL('./computer.wasm', import.meta.url)).then((r) => { if (!r.ok) throw new Error('network ' + r.status); return r.arrayBuffer(); }).then(loadPlayer);
ready.catch(() => {}); // told when asked
onmessage = async ({ data: { id, numbers } }) => {
  try { const play = await ready; postMessage({ id, out: play(numbers) }); } catch (e) { postMessage({ id, error: String(e) }); }
};
