/**
 * Activation Premium hors ligne : codes signés ECDSA P-256.
 * L'application ne contient que la clé publique.
 * Format : TCF1.<données base64url>.<signature base64url>
 */
export const PLANS = Object.freeze({ '1M': 30, '3M': 90 });
export const EXAMS = Object.freeze(['canada', 'quebec', 'irn', 'public']);
const DAY = 86_400_000;
const KEYS = { device: 'tcf.premium.device', codes: 'tcf.premium.codes', seen: 'tcf.premium.lastSeen' };

const fromB64u = (s) =>
  Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export class PremiumLicense {
  constructor({ storage, publicKeyJwk, now = () => Date.now(), subtle = globalThis.crypto?.subtle }) {
    this.storage = storage;
    this.publicKeyJwk = publicKeyJwk;
    this.clock = now;
    this.subtle = subtle;
  }

  deviceId() {
    let id = this.storage.getItem(KEYS.device);
    if (!id) {
      const bytes = globalThis.crypto.getRandomValues(new Uint8Array(8));
      id = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
      this.storage.setItem(KEYS.device, id);
    }
    return id;
  }

  /** Heure de référence : ne recule jamais, même si la date du téléphone est reculée. */
  now() {
    const value = Math.max(this.clock(), Number(this.storage.getItem(KEYS.seen)) || 0);
    this.storage.setItem(KEYS.seen, String(value));
    return value;
  }

  codes() {
    try {
      const list = JSON.parse(this.storage.getItem(KEYS.codes) || '[]');
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  async verify(code) {
    if (!this.publicKeyJwk) throw new Error('L’activation n’est pas encore configurée dans cette version.');
    const invalid = new Error('Code invalide.');
    const parts = String(code).replace(/\s+/g, '').split('.');
    if (parts.length !== 3 || parts[0] !== 'TCF1') throw invalid;
    let data;
    let ok = false;
    try {
      const key = await this.subtle.importKey('jwk', this.publicKeyJwk,
        { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      ok = await this.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key,
        fromB64u(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
      if (ok) data = JSON.parse(new TextDecoder().decode(fromB64u(parts[1])));
    } catch {
      throw invalid;
    }
    if (!ok || !data?.id || !PLANS[data.plan] || !EXAMS.includes(data.exam) || !Number.isFinite(data.iat)) throw invalid;
    if (data.dev !== this.deviceId()) throw new Error('Ce code appartient à un autre téléphone.');
    return data;
  }

  /** Fin d'accès par examen. Un renouvellement anticipé ajoute ses jours à la suite. */
  async expirations() {
    const valid = new Map();
    for (const code of this.codes()) {
      try {
        const data = await this.verify(code);
        valid.set(data.id, data);
      } catch { /* code altéré : ignoré */ }
    }
    const end = {};
    for (const data of [...valid.values()].sort((a, b) => a.iat - b.iat)) {
      end[data.exam] = Math.max(end[data.exam] || 0, data.iat) + PLANS[data.plan] * DAY;
    }
    return end;
  }

  async activate(code) {
    const clean = String(code).replace(/\s+/g, '');
    const data = await this.verify(clean);
    for (const old of this.codes()) {
      const previous = await this.verify(old).catch(() => null);
      if (previous?.id === data.id) throw new Error('Ce code a déjà été utilisé.');
    }
    const now = this.now();
    if (data.iat > now + DAY) throw new Error('Vérifiez la date de votre téléphone.');
    if (data.iat + PLANS[data.plan] * DAY <= now) throw new Error('Ce code est expiré.');
    this.storage.setItem(KEYS.codes, JSON.stringify([...this.codes(), clean]));
    return { exam: data.exam, expiresAt: (await this.expirations())[data.exam] };
  }

  async activeExams() {
    const now = this.now();
    const end = await this.expirations();
    return new Map(Object.entries(end).filter(([, date]) => date > now));
  }
}
