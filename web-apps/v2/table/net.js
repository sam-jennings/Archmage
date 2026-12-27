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

export async function openRoom(code, { onMoves, onOnline }) {
  const base = `${await findDatabaseUrl()}/rooms/ct-${code}`;
  let tree = {};
  let source = null;
  const list = () => Object.keys(tree.m || {}).sort().map((k) => JSON.parse(tree.m[k]));
  const connect = () => {
    if (source) source.close();
    source = new EventSource(base + '.json');
    const on = (kind) => (event) => { tree = applyEvent(tree, kind, JSON.parse(event.data)); onOnline(true); onMoves(list()); };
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
    close() { clearInterval(watchdog); document.removeEventListener('visibilitychange', wake); source.close(); },
  };
}
