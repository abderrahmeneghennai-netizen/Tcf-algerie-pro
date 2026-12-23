import assert from 'node:assert/strict';
import { PremiumLicense } from '../src/v4/services/PremiumLicense.js';

const { subtle } = globalThis.crypto;
const pair = await subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const publicKeyJwk = await subtle.exportKey('jwk', pair.publicKey);
const b64u = (v) => Buffer.from(v).toString('base64url');
const DAY = 86_400_000;
let time = Date.UTC(2027, 0, 1);
const map = new Map();
const storage = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) };
const lic = new PremiumLicense({ storage, publicKeyJwk, now: () => time });

async function code(over = {}) {
  const head = 'TCF1.' + b64u(JSON.stringify({ id: crypto.randomUUID(), dev: lic.deviceId(), exam: 'canada', plan: '1M', iat: time, ...over }));
  const sig = await subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, pair.privateKey, new TextEncoder().encode(head));
  return head + '.' + b64u(sig);
}

const first = await code();
assert.equal((await lic.activate(first)).expiresAt, time + 30 * DAY);
await assert.rejects(lic.activate(first), /déjà été utilisé/);
await assert.rejects(lic.activate(await code({ dev: 'AUTRE' })), /autre téléphone/);
const forged = (await code()).split('.');
forged[1] = b64u(JSON.stringify({ id: 'x', dev: lic.deviceId(), exam: 'canada', plan: '3M', iat: time }));
await assert.rejects(lic.activate(forged.join('.')), /invalide/);
assert.equal((await lic.activate(await code({ plan: '3M' }))).expiresAt, time + 120 * DAY);
assert.deepEqual([...(await lic.activeExams()).keys()], ['canada']);
time += 121 * DAY;
assert.equal((await lic.activeExams()).size, 0);
time -= 100 * DAY;
assert.equal((await lic.activeExams()).size, 0, 'reculer la date ne réactive pas');
await assert.rejects(new PremiumLicense({ storage, publicKeyJwk: null }).activate(first), /configurée/);
console.log('Licence Premium : tous les tests passent');
