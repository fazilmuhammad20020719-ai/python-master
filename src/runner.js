// Runs Python with Pyodide inside a Web Worker (public/worker.js).
// The worker can be terminated if code runs too long (endless loops).
let wk = null, ready = null, seq = 0;
const pend = {};
const statusSubs = new Set();

function boot() {
  wk = new Worker('/worker.js');
  ready = new Promise((res, rej) => {
    wk.onmessage = e => {
      const m = e.data;
      if (m.t === 'status') statusSubs.forEach(f => f(m.s));
      else if (m.t === 'ready') res();
      else if (m.t === 'fail') rej(new Error(m.s));
      else {
        const p = pend[m.id];
        if (!p) return;
        if (m.t === 'out') p.out(m.s, m.err, m.sys);
        else if (m.t === 'done') { clearTimeout(p.timer); delete pend[m.id]; p.res(m); }
      }
    };
    wk.onerror = e => rej(new Error(e.message || 'Python could not start.'));
  });
  ready.catch(() => { wk = null; });
}

export async function runPy(code, { stdin = '', tests = null, out = () => {}, status = () => {} } = {}) {
  if (!wk) boot();
  statusSubs.add(status);
  try { await ready; } catch (e) {
    statusSubs.delete(status); wk = null;
    return { error: 'Python could not load: ' + e.message + '\nCheck your internet connection and try again.' };
  }
  statusSubs.delete(status);
  const id = ++seq;
  return new Promise(res => {
    pend[id] = { out, res };
    pend[id].timer = setTimeout(() => {
      wk.terminate(); wk = null;
      for (const k in pend) {
        clearTimeout(pend[k].timer);
        pend[k].res({ error: Number(k) === id ? 'Stopped after 15 seconds. Is there a loop that never ends (for example a while loop whose condition never becomes False)?' : 'Stopped.' });
        delete pend[k];
      }
    }, 15000);
    wk.postMessage({ id, code, stdin, tests });
  });
}
