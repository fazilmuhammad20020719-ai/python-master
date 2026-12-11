// Runs Python (Pyodide) off the main thread so long or endless loops can be stopped.
const BASE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
let py = null;

const PRE = `
_stdin_lines = iter(STDIN.splitlines())
def input(prompt=''):
    print(prompt, end='')
    try:
        _v = next(_stdin_lines)
    except StopIteration:
        print()
        raise EOFError('input() needs a value: type it in the Input box (one value per line), then Run again') from None
    print(_v)
    return _v
`;

function clean(m) {
  const L = String(m).split('\n');
  const i = L.findIndex(l => l.includes('File "<exec>"'));
  if (i < 0) return L.filter(l => l.trim()).slice(-2).join('\n');
  return 'Traceback (most recent call last):\n' + L.slice(i).join('\n').trim();
}

(async () => {
  try {
    postMessage({ t: 'status', s: 'Downloading Python (about 10 MB, only the first time)…' });
    importScripts(BASE + 'pyodide.js');
    py = await loadPyodide({ indexURL: BASE });
    postMessage({ t: 'ready' });
  } catch (e) {
    postMessage({ t: 'fail', s: String(e && e.message || e) });
  }
})();

onmessage = async (e) => {
  const { id, code, stdin, tests } = e.data;
  let out = '';
  py.setStdout({ batched: s => { out += s + '\n'; postMessage({ t: 'out', id, s }); } });
  py.setStderr({ batched: s => postMessage({ t: 'out', id, s, err: true }) });
  const ns = py.globals.get('dict')();
  ns.set('STDIN', stdin || '');
  let error = null;
  const res = [];
  try {
    await py.runPythonAsync(PRE, { globals: ns });
    try { await py.loadPackagesFromImports(code, { messageCallback: s => { if (/^Loading /.test(s)) postMessage({ t: 'out', id, s: '(' + s + ', one moment…)', sys: true }); } }); } catch (_) {}
    await py.runPythonAsync(code, { globals: ns });
  } catch (err) {
    error = clean(err.message || err);
  }
  if (tests && tests.length && !error) {
    py.setStdout({ batched: () => {} });
    ns.set('OUTPUT', out);
    const chunks = [];
    for (const l of tests) {
      if (!l.trim()) continue;
      const last = chunks.length ? chunks[chunks.length - 1].split('\n').pop() : '';
      if (chunks.length && (/^\s/.test(l) || /^@/.test(last))) chunks[chunks.length - 1] += '\n' + l; else chunks.push(l);
    }
    for (const line of chunks) {
      if (!/^assert\b/.test(line)) { try { await py.runPythonAsync(line, { globals: ns }); } catch (_) {} continue; }
      const m = line.match(/,\s*"([^"]*)"\s*$/) || line.match(/,\s*'([^']*)'\s*$/);
      const msg = m ? m[1] : line.replace(/^assert\s+/, '');
      try { await py.runPythonAsync(line, { globals: ns }); res.push({ msg, pass: true }); }
      catch (err) {
        const t = clean(err.message || err);
        res.push({ msg, pass: false, err: /AssertionError/.test(t) ? '' : t.split('\n').pop() });
      }
    }
  }
  try { ns.destroy(); } catch (_) {}
  postMessage({ t: 'done', id, error, tests: res, out });
};
