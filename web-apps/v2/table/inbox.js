// SHARED CARD TABLE — "Send to the designer". Puts one finished game's log in the playtest inbox.
//
// The inbox sits in the same database as the rooms, where anyone can read, so a log is locked before
// it leaves the page: only the private half of this key opens it, and that half is never in this
// repository. An entry's name is a fingerprint, so it gives away neither the table's code nor the sender.
import { findDatabaseUrl } from '../trials/net/transport-firebase.js';

const KEY = { kty: 'RSA', e: 'AQAB', alg: 'RSA-OAEP-256', ext: true, n: 'qwQwyUZ7Dvd5uHmsebiCnwB05uTrEp-PMICJRFg0BfhgLAsieM6yezHYADWFepn6xxS6MCXWcVBJkdzYzfcGsmf3vZq8m7A7Gls40mvEnNBGj3UDCXmVa6t6s0sO3Zj74HytvjRhi-hNNT0F4a9wol08gp922F-wOiNts3hDXeOSQhTpHEDI8bEBYFkW9D6GaBCkEA-_lSE8bEu_YdHB4TRYsQKsY7oheAWt1gjPCPnQ6eGnBckTDE1XTS8zaAz2X6MfJ3LLFAqZVCFD5xy1Grc8O4Epoz-g2nOgWsMZjSd90cSm0hHkoQ9X6mK5rYCwjttuSN5gC8IOWKFtquOGjvnop_98qNZZgcJMVltqWGcDqos8UGKxHzuw-KLlXOpXPz_YN8-Xt9V2-TQ7qKMokOAPdY93rCHeRalmQBQPGxV5b2LZGvEE1KAhU5LDF4cLjX5mLnS69xaqLoHT8KtfMpKD-l49GY7Bq2EDKMfUm4hMEMEY5TGDEcfT393MG-T5' };
const PLACE = 'rooms/playtest-inbox';

const text64 = (bytes) => { let s = ''; for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b); return btoa(s); };
const fingerprint = async (text) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);

/** Lock something so that only the holder of the private key can read it. */
export async function lock(data, key = KEY) {
  const publicKey = await crypto.subtle.importKey('jwk', key, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
  const once = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const body = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, once, new TextEncoder().encode(JSON.stringify(data)));
  const wrapped = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, publicKey, await crypto.subtle.exportKey('raw', once));
  return { v: 1, k: text64(wrapped), iv: text64(iv), d: text64(body) };
}

/** Send one game's log. Sending the same game again from the same browser replaces what was sent. */
export async function sendLog({ from, code, startedAt, log }) {
  const entry = await lock({ from: await fingerprint('from ' + from), code, startedAt, sentAt: Date.now(), log });
  const name = await fingerprint([from, code, startedAt].join(' '));
  const response = await fetch(`${await findDatabaseUrl()}/${PLACE}/${name}.json`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(entry), signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('network ' + response.status);
}
