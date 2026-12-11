import { useEffect, useState, useSyncExternalStore } from 'react';
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
import bash from 'highlight.js/lib/languages/bash';
import powershell from 'highlight.js/lib/languages/powershell';
import json from 'highlight.js/lib/languages/json';
import ini from 'highlight.js/lib/languages/ini';
import { LESSONS } from './course.js';

hljs.registerLanguage('python', python);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('powershell', powershell);
hljs.registerLanguage('json', json);
hljs.registerLanguage('ini', ini);

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function highlight(code, lang) {
  if (hljs.getLanguage(lang)) {
    try { return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value; } catch (e) { /* fall through */ }
  }
  return esc(code);
}

export function copyText(text, setLabel) {
  const done = ok => { setLabel(ok ? 'Copied' : 'Select and copy'); setTimeout(() => setLabel('Copy'), 1400); };
  try { navigator.clipboard.writeText(text).then(() => done(true), () => done(false)); } catch (e) { done(false); }
}

/* ---------- progress store (this browser only) ---------- */
const KEY = 'pymaster.v1';
let state = { done: {}, ex: {}, code: {} };
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* no storage */ }
const subs = new Set();
const changeSubs = new Set();     // told about every change (used for account sync)
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  changeSubs.forEach(f => f());
}
function commit(next) {
  state = next;
  persist();
  subs.forEach(f => f());
}
export const progress = {
  get: () => state,
  subscribe: f => { subs.add(f); return () => subs.delete(f); },
  onChange: f => { changeSubs.add(f); return () => changeSubs.delete(f); },
  // Replace everything without triggering a sync (used after loading from the account)
  replace: next => {
    state = { done: {}, ex: {}, code: {}, ...next };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
    subs.forEach(f => f());
  },
  clear: () => progress.replace({}),
  toggleLesson: id => commit({ ...state, done: { ...state.done, [id]: !state.done[id] } }),
  solve: (exId, lessonId, allIds) => {
    const ex = { ...state.ex, [exId]: true };
    const done = allIds.length && allIds.every(x => ex[x]) ? { ...state.done, [lessonId]: true } : state.done;
    commit({ ...state, ex, done });
  },
  saveCode: (exId, code) => {           // saved quietly: no re-render needed
    state = { ...state, code: { ...state.code, [exId]: code } };
    persist();
  },
};
export const useProgress = () => useSyncExternalStore(progress.subscribe, progress.get);
export const percent = st => Math.round(100 * LESSONS.filter(l => st.done[l.id]).length / LESSONS.length);

/* ---------- hash routing (#lesson-id) ---------- */
export function useHash() {
  const [hash, setHash] = useState(() => location.hash.slice(1));
  useEffect(() => {
    const on = () => setHash(location.hash.slice(1));
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return hash;
}
