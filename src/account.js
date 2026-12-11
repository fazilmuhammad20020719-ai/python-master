// Continue on any device with a progress code. No server, no database.
// The code holds the learner's name and which lessons are done, e.g. FAZIL-7K3Q-9XPA.
//   NAME  - the name they chose (never changes)
//   rest  - one bit per lesson + an 8-bit checksum, in base 32 (no I, L, O, U to avoid typos)
import { useSyncExternalStore } from 'react';
import { LESSONS } from './course.js';
import { progress } from './lib.js';

const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const NAME_RE = /^[A-Za-z0-9]{2,12}$/;
const KEY = 'pymaster.name';

function checksum(name, bits) {
  let h = 2166136261;                       // FNV-1a hash
  for (const ch of name + ':' + bits.toString(36)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return BigInt(h & 255);
}

export function makeCode(name, done) {
  const N = name.toUpperCase();
  let bits = 0n;
  LESSONS.forEach((l, i) => { if (done[l.id]) bits |= 1n << BigInt(i); });
  let v = (bits << 8n) | checksum(N, bits);
  const len = Math.ceil((LESSONS.length + 8) / 5);
  let s = '';
  for (let i = 0; i < len; i++) { s = ABC[Number(v & 31n)] + s; v >>= 5n; }
  return N + '-' + s.match(/.{1,4}/g).join('-');
}

export function readCode(code) {
  const parts = code.trim().toUpperCase().replace(/\s+/g, '').split('-').filter(Boolean);
  const name = parts.shift() || '';
  const body = parts.join('').replace(/O/g, '0').replace(/[IL]/g, '1');
  if (!NAME_RE.test(name) || !body || [...body].some(c => !ABC.includes(c))) throw new Error('That doesn’t look like a progress code. It should look like FAZIL-7K3Q-9XPA.');
  let v = 0n;
  for (const c of body) v = (v << 5n) | BigInt(ABC.indexOf(c));
  const bits = v >> 8n;
  if ((v & 255n) !== checksum(name, bits)) throw new Error('This code has a typo. Check each character and try again.');
  const done = {};
  LESSONS.forEach((l, i) => { if (bits & (1n << BigInt(i))) done[l.id] = true; });
  return { name, done };
}

export const validName = n => NAME_RE.test(n);
export const pretty = n => n.charAt(0) + n.slice(1).toLowerCase();

/* ---------- state: the learner's name on this device + welcome message ---------- */
let state = { name: localStorage.getItem(KEY) || '', welcome: null };
const subs = new Set();
const set = patch => { state = { ...state, ...patch }; subs.forEach(f => f()); };
export const useAccount = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, () => state);

export function setName(name) {
  const N = name.trim().toUpperCase();
  localStorage.setItem(KEY, N);
  set({ name: N });
}

// Enter a code: adds its lessons to this device (never removes any) and says welcome back.
export function enterCode(code) {
  const { name, done } = readCode(code);
  const cur = progress.get();
  progress.replace({ ...cur, done: { ...cur.done, ...done } });
  localStorage.setItem(KEY, name);
  set({ name, welcome: { name } });
}

export function forget() {
  localStorage.removeItem(KEY);
  progress.clear();
  set({ name: '', welcome: null });
}

export const dismissWelcome = () => set({ welcome: null });
