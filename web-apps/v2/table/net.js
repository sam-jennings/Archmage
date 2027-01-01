// SHARED CARD TABLE — the wire. A room is a numbered list of moves in the project's existing
// Firebase Realtime Database (the one the Ascension Trials companion uses), over plain REST.
//
// A move is written with "only if this number is free" (If-Match: null_etag). If both players
// move at once, one write is refused, that phone catches up, and tries the next number.
import { findDatabaseUrl, applyEvent } from '../trials/net/transport-firebase.js';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O
const random = (n) => [...crypto.getRandomValues(new Uint32Array(n))];
export const newCode = () => random(6).map((x) => LETTERS[x % LETTERS.length]).join('');
export const newId = () => random(2).map((x) => x.toString(36)).join('');
export const newSeed = () => random(1)[0];
export const cleanCode = (text) => String(text || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6);
const key = (n) => 'm' + String(n).padStart(5, '0');

// Beside the moves, each device writes "still here" under its player's id every few seconds. Only
// this page's own clock is used: what counts is how long ago the last one arrived.
const BEAT = 15000;
const QUIET = { shown: 40000, hidden: 100000 }; // a page in the background may only wake once a minute

export async function openRoom(code, { onMoves, onOnline, onHere = () => {} }) {
  const base = `${await findDatabaseUrl()}/rooms/ct-${code}`;
  let tree = {};
  let source = null;
  let heard = {}; // id → { said, at }: the last "still here" and when it arrived
  let beating = null;
  const listen = () => { for (const [id, x] of Object.entries(tree.p || {})) { const said = JSON.stringify(x); if (heard[id]?.said !== said) heard[id] = { said, at: Date.now(), hidden: !!x.hidden }; } };
  const list = () => Object.keys(tree.m || {}).sort().map((k) => JSON.parse(tree.m[k]));
  const connect = () => {
    if (source) source.close();
    source = new EventSource(base + '.json');
    const on = (kind) => (event) => { const said = JSON.parse(event.data);
      if (said.path === '/') heard = {}; // just connected, perhaps after a sleep: start counting again
      tree = applyEvent(tree, kind, said); listen(); onOnline(true); onHere();
      if (!said.path.startsWith('/p')) onMoves(list());
    };
    source.addEventListener('put', on('put'));
    source.addEventListener('patch', on('patch'));
    source.onerror = () => onOnline(false); // EventSource tries again by itself…
  };
  connect();
  // …but a phone that slept, or a browser that gave up, needs a fresh connection.
  const wake = () => { if (document.visibilityState === 'visible' && navigator.onLine) connect(); };
  document.addEventListener('visibilitychange', wake);
  addEventListener('online', wake);
  addEventListener('offline', () => onOnline(false));
  let told = 0; // when our own "still here" last got through
  const beat = async () => {
    const id = beating;
    if (!id) return;
    if (told && (heard[id]?.at || 0) < told - 5000 && navigator.onLine) connect(); // sent, but never came back: we've stopped hearing the table
    const hidden = document.visibilityState !== 'visible';
    try {
      const response = await fetch(`${base}/p/${id}.json`, { method: 'PUT', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ at: { '.sv': 'timestamp' }, ...(hidden ? { hidden: true } : {}) }), signal: AbortSignal.timeout(10000) });
      if (response.ok) told = Date.now();
    } catch { if (beating) onOnline(false); }
  };
  const pulse = setInterval(() => { beat(); onHere(); }, BEAT);
  document.addEventListener('visibilitychange', beat);
  const watchdog = setInterval(() => { if (source.readyState === EventSource.CLOSED && navigator.onLine) connect(); }, 4000);

  return {
    /** Add a move. `still` says whether it still makes sense after catching up. */
    async push(move, still = () => true) {
      for (let tries = 0; tries < 8; tries++) {
        const n = list().length;
        if (!still()) return false;
        const response = await fetch(`${base}/m/${key(n)}.json`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json', 'If-Match': 'null_etag' }, body: JSON.stringify(JSON.stringify(move)), signal: AbortSignal.timeout(10000),
        });
        if (response.ok) { tree = applyEvent(tree, 'put', { path: '/m/' + key(n), data: JSON.stringify(move) }); onMoves(list()); return true; }
        if (response.status !== 412) throw new Error('network ' + response.status);
        const now = await fetch(base + '.json');
        if (now.ok) { tree = (await now.json()) || {}; onMoves(list()); }
      }
      throw new Error('busy');
    },
    /** Say every few seconds that this player is here. */
    stay(id) { if (beating !== id) { beating = id; beat(); } },
    /** Has this player gone quiet? Never true of a page that doesn't say it's here. */
    quiet: (id) => !!heard[id] && Date.now() - heard[id].at > (heard[id].hidden ? QUIET.hidden : QUIET.shown),
    /** Is this player's page in the background, or not heard from at all? */
    hidden: (id) => !heard[id] || heard[id].hidden,
    close() { beating = null; clearInterval(pulse); document.removeEventListener('visibilitychange', beat); clearInterval(watchdog); document.removeEventListener('visibilitychange', wake); source.close(); },
  };
}
