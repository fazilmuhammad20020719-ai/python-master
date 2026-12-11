// POST /api/account  { action, ... }
//   register { name, code, progress }  → { token, name, progress }
//   login    { name, code }            → { token, name, progress }
//   save     { token, progress }       → { ok }
//   logout   { token }                 → { ok }
// No email needed: a learner picks a name and a 4-digit code.
import crypto from 'node:crypto';
import { canUseMemory, hasDatabase, store } from './_store.js';

const SESSION_DAYS = 180;
const MAX_FAILS = 5;            // wrong codes before the account is locked…
const LOCK_MINUTES = 15;        // …for this long
const IP_LIMIT = 40;            // login/register attempts per IP per hour
const MAX_PROGRESS_BYTES = 400_000;

const NAME_RE = /^[A-Za-z0-9_]{3,20}$/;
const CODE_RE = /^\d{4}$/;

const hashCode = (code, salt) => crypto.scryptSync(code, salt, 32).toString('hex');
const sameHash = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));

function cleanProgress(p) {
  const out = { done: {}, ex: {}, code: {} };
  if (!p || typeof p !== 'object') return out;
  for (const k of ['done', 'ex']) for (const [id, v] of Object.entries(p[k] || {})) if (v === true && id.length < 60) out[k][id] = true;
  for (const [id, v] of Object.entries(p.code || {})) if (typeof v === 'string' && id.length < 60) out.code[id] = v.slice(0, 20000);
  if (JSON.stringify(out).length > MAX_PROGRESS_BYTES) throw Object.assign(new Error('Progress is too large to save.'), { status: 413 });
  return out;
}

async function newSession(name) {
  const token = crypto.randomBytes(24).toString('base64url');
  await store.set(`session:${token}`, name, SESSION_DAYS * 86400);
  return token;
}

async function limitIp(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const n = await store.hit(`ip:${ip}`, 3600);
  if (n > IP_LIMIT) throw Object.assign(new Error('Too many attempts from this network. Try again in an hour.'), { status: 429 });
}

async function handle(body, req) {
  const { action } = body;

  if (action === 'register' || action === 'login') {
    await limitIp(req);
    const display = String(body.name || '').trim();
    const code = String(body.code || '');
    if (!NAME_RE.test(display)) throw Object.assign(new Error('Name must be 3–20 letters, numbers or _ (no spaces).'), { status: 400 });
    if (!CODE_RE.test(code)) throw Object.assign(new Error('The code must be exactly 4 digits.'), { status: 400 });
    const key = `user:${display.toLowerCase()}`;

    if (action === 'register') {
      const salt = crypto.randomBytes(16).toString('hex');
      const user = { name: display, salt, hash: hashCode(code, salt), progress: cleanProgress(body.progress), fails: 0, lockUntil: 0, created: Date.now(), updated: Date.now() };
      if (!(await store.create(key, user))) throw Object.assign(new Error('That name is already taken. Choose another, or log in if it is yours.'), { status: 409 });
      return { name: display, token: await newSession(user.name), progress: user.progress, created: true };
    }

    const user = await store.get(key);
    if (!user) throw Object.assign(new Error('No account with that name. Check the spelling, or register first.'), { status: 404 });
    if (user.lockUntil > Date.now()) {
      const min = Math.ceil((user.lockUntil - Date.now()) / 60000);
      throw Object.assign(new Error(`Too many wrong codes. This account is locked for ${min} more minute${min > 1 ? 's' : ''}.`), { status: 423 });
    }
    if (!sameHash(hashCode(code, user.salt), user.hash)) {
      user.fails = (user.fails || 0) + 1;
      if (user.fails >= MAX_FAILS) { user.fails = 0; user.lockUntil = Date.now() + LOCK_MINUTES * 60000; }
      await store.set(key, user);
      const left = user.lockUntil > Date.now() ? 0 : MAX_FAILS - user.fails;
      throw Object.assign(new Error(left ? `Wrong code. ${left} tr${left > 1 ? 'ies' : 'y'} left before a ${LOCK_MINUTES}-minute lock.` : `Wrong code. The account is now locked for ${LOCK_MINUTES} minutes.`), { status: 401 });
    }
    user.fails = 0; user.lockUntil = 0; user.lastLogin = Date.now();
    await store.set(key, user);
    return { name: user.name, token: await newSession(user.name), progress: user.progress };
  }

  if (action === 'save' || action === 'logout' || action === 'load') {
    const token = String(body.token || '');
    const name = token.length > 20 ? await store.get(`session:${token}`) : null;
    if (!name) throw Object.assign(new Error('Your session has ended. Please log in again.'), { status: 401 });
    if (action === 'logout') { await store.del(`session:${token}`); return { ok: true }; }
    const key = `user:${name.toLowerCase()}`;
    const user = await store.get(key);
    if (!user) throw Object.assign(new Error('Account not found.'), { status: 404 });
    if (action === 'load') return { name: user.name, progress: user.progress };
    user.progress = cleanProgress(body.progress);
    user.updated = Date.now();
    await store.set(key, user);
    return { ok: true };
  }

  throw Object.assign(new Error('Unknown action.'), { status: 400 });
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(JSON.stringify({ error: 'Use POST.' })); }
  if (!hasDatabase && !canUseMemory) {
    res.statusCode = 503;
    return res.end(JSON.stringify({ error: 'Accounts are not set up yet: the site owner needs to connect a Redis database in Vercel.' }));
  }
  let body = req.body;
  try {
    if (typeof body === 'string') body = JSON.parse(body);
    const out = await handle(body || {}, req);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(out));
  } catch (e) {
    res.statusCode = e.status || 500;
    res.setHeader('Content-Type', 'application/json');
    if (!e.status) console.error(e);
    res.end(JSON.stringify({ error: e.status ? e.message : 'Server error. Please try again.' }));
  }
}
