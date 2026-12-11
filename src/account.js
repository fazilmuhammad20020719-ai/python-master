// Name + 4-digit code accounts: continue studying on any device.
import { useSyncExternalStore } from 'react';
import { progress } from './lib.js';

const KEY = 'pymaster.account';
let account = null;               // { name, token } or null
try { account = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* none */ }

let ui = { syncing: false, error: '', welcome: null };   // welcome: { name, isNew }
let snap = { account, ...ui };
const subs = new Set();
const emit = () => { snap = { account, ...ui }; subs.forEach(f => f()); };
const setUi = patch => { ui = { ...ui, ...patch }; emit(); };

export const useAccount = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, () => snap);

async function call(body) {
  let r;
  try {
    r = await fetch('/api/account', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch (e) {
    throw new Error('No connection. Check your internet and try again.');
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Something went wrong. Please try again.'), { status: r.status });
  return j;
}

// Combine two progress records: anything done on either device counts as done.
function merge(a, b) {
  return {
    done: { ...a.done, ...b.done },
    ex: { ...a.ex, ...b.ex },
    code: { ...a.code, ...b.code },     // b (this device) wins for saved code
  };
}

function signedIn(name, token, isNew) {
  account = { name, token };
  localStorage.setItem(KEY, JSON.stringify(account));
  ui = { ...ui, error: '', welcome: { name, isNew } };
  emit();
}

export async function register(name, code) {
  const r = await call({ action: 'register', name, code, progress: progress.get() });
  signedIn(r.name, r.token, true);
}

export async function login(name, code) {
  const r = await call({ action: 'login', name, code });
  const merged = merge(r.progress || {}, progress.get());
  progress.replace(merged);
  signedIn(r.name, r.token, false);
  await saveNow();          // upload anything this device had that the account didn't
}

export async function logout() {
  const token = account?.token;
  clearTimeout(timer);
  await saveNow();
  account = null;
  localStorage.removeItem(KEY);
  progress.clear();         // this device forgets the progress; it stays in the account
  ui = { syncing: false, error: '', welcome: null };
  emit();
  if (token) call({ action: 'logout', token }).catch(() => {});
}

export const dismissWelcome = () => setUi({ welcome: null });

/* ---------- automatic sync ---------- */
let timer = null;
async function saveNow() {
  if (!account) return;
  setUi({ syncing: true });
  try {
    await call({ action: 'save', token: account.token, progress: progress.get() });
    setUi({ syncing: false, error: '' });
  } catch (e) {
    if (e.status === 401) {               // session ended on the server
      account = null; localStorage.removeItem(KEY);
      setUi({ syncing: false, error: 'Your session ended. Log in again to keep syncing.' });
    } else setUi({ syncing: false, error: 'Not synced yet: ' + e.message });
  }
}
progress.onChange(() => {
  if (!account) return;
  clearTimeout(timer);
  timer = setTimeout(saveNow, 1500);
});
addEventListener('pagehide', () => {
  if (account && timer) {
    clearTimeout(timer); timer = null;
    navigator.sendBeacon?.('/api/account', new Blob([JSON.stringify({ action: 'save', token: account.token, progress: progress.get() })], { type: 'application/json' }));
  }
});

// On page load: pull the latest progress from the account (another device may have added some).
export async function refresh() {
  if (!account) return;
  try {
    const r = await call({ action: 'load', token: account.token });
    progress.replace(merge(r.progress || {}, progress.get()));
    await saveNow();
  } catch (e) {
    if (e.status === 401) { account = null; localStorage.removeItem(KEY); setUi({ error: 'Your session ended. Log in again to continue syncing.' }); }
  }
}
