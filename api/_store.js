// Tiny key-value store.
// On Vercel: Upstash Redis over its REST API (connect "Upstash for Redis" in the
// Vercel dashboard; it adds KV_REST_API_URL and KV_REST_API_TOKEN for you).
// On your computer (npm run dev / preview): an in-memory store, reset on restart.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const hasDatabase = Boolean(URL_ && TOKEN);
export const canUseMemory = !process.env.VERCEL;   // never fake a database in production

async function redis(...cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

const mem = globalThis.__pmStore || (globalThis.__pmStore = new Map());
const memGet = k => { const e = mem.get(k); if (!e) return null; if (e.exp && e.exp < Date.now()) { mem.delete(k); return null; } return e.v; };

export const store = {
  async get(key) {
    if (hasDatabase) { const v = await redis('GET', key); return v == null ? null : JSON.parse(v); }
    return memGet(key);
  },
  async set(key, value, ttlSeconds) {
    if (hasDatabase) return ttlSeconds ? redis('SET', key, JSON.stringify(value), 'EX', ttlSeconds) : redis('SET', key, JSON.stringify(value));
    mem.set(key, { v: value, exp: ttlSeconds ? Date.now() + ttlSeconds * 1000 : 0 });
  },
  // Only sets if the key doesn't exist yet. Returns true if it was set.
  async create(key, value) {
    if (hasDatabase) return (await redis('SET', key, JSON.stringify(value), 'NX')) === 'OK';
    if (memGet(key) != null) return false;
    mem.set(key, { v: value, exp: 0 });
    return true;
  },
  async del(key) {
    if (hasDatabase) return redis('DEL', key);
    mem.delete(key);
  },
  // Counter with an expiry window, used for rate limiting.
  async hit(key, windowSeconds) {
    if (hasDatabase) {
      const n = await redis('INCR', key);
      if (n === 1) await redis('EXPIRE', key, windowSeconds);
      return n;
    }
    const n = (memGet(key) || 0) + 1;
    const old = mem.get(key);
    mem.set(key, { v: n, exp: old && old.exp > Date.now() ? old.exp : Date.now() + windowSeconds * 1000 });
    return n;
  },
};
