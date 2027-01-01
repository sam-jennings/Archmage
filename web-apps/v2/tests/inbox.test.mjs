// "Send to the designer": what leaves the page can be opened with the private key and by nobody else.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lock } from '../table/inbox.js';

const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

test('a locked log opens with the private key, and shows nothing without it', async () => {
  const pair = await crypto.subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']);
  const data = { code: 'ABCDEF', log: 'Ana 12 · “très bien” '.repeat(2000) };
  const entry = await lock(data, await crypto.subtle.exportKey('jwk', pair.publicKey));
  assert.ok(!JSON.stringify(entry).includes('ABCDEF'));
  const raw = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, pair.privateKey, bytes(entry.k));
  const once = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const open = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(entry.iv) }, once, bytes(entry.d));
  assert.deepEqual(JSON.parse(new TextDecoder().decode(open)), data);
  await assert.rejects(crypto.subtle.decrypt({ name: 'RSA-OAEP' }, (await crypto.subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt'])).privateKey, bytes(entry.k)));
});

test('the real key is usable, and only its public half is in the page', async () => {
  assert.equal((await lock({ log: 'x' })).v, 1);
  const { readFileSync } = await import('node:fs');
  assert.doesNotMatch(readFileSync(new URL('../table/inbox.js', import.meta.url), 'utf8'), /\bd: '[A-Za-z0-9_-]{100}/);
});
