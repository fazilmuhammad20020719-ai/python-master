import { useEffect, useRef, useState } from 'react';
import Editor from './Editor.jsx';
import { copyText, highlight } from '../lib.js';
import { runPy } from '../runner.js';

/* Shared: run code and collect output lines */
export function useRunner() {
  const [lines, setLines] = useState(null);
  const [busy, setBusy] = useState(false);
  const run = async (code, opts = {}) => {
    setBusy(true);
    setLines([{ s: 'Starting Python…', c: 's' }]);
    let started = false;
    const add = (s, c) => setLines(prev => [...(prev || []), { s, c }]);
    const r = await runPy(code, {
      ...opts,
      status: s => add(s, 's'),
      out: (s, err, sys) => {
        if (!started) { started = true; setLines([]); }
        add(s, err ? 'e' : sys ? 's' : '');
      },
    });
    if (!started) setLines([]);
    if (r.error) add(r.error, 'e');
    else if (!started) add('(no output: the code ran but printed nothing)', 's');
    setBusy(false);
    return r;
  };
  return { lines, setLines, busy, run };
}

export function Output({ lines }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight; }, [lines]);
  if (!lines) return null;
  return (
    <pre className="out" ref={ref}>
      {lines.map((l, i) => <span key={i} className={l.c || undefined}>{l.s + '\n'}</span>)}
    </pre>
  );
}

export function StdinBox({ value, onChange }) {
  return (
    <label className="stdin">
      <span>Input: what you would type, one value per line</span>
      <textarea rows={2} spellCheck={false} value={value} onChange={e => onChange(e.target.value)} />
    </label>
  );
}

export function CopyButton({ text }) {
  const [label, setLabel] = useState('Copy');
  return <button onClick={() => copyText(typeof text === 'function' ? text() : text, setLabel)}>{label}</button>;
}

/* Editable, runnable example */
export function RunBox({ code, stdin, pre }) {
  const [value, setValue] = useState(code);
  const [input, setInput] = useState(stdin || '');
  const { lines, setLines, busy, run } = useRunner();
  const needsInput = stdin != null || /\binput\s*\(/.test(code);
  const go = () => { if (!busy) run((pre ? pre + '\n' : '') + value, { stdin: input }); };
  return (
    <div className="box">
      <div className="bar">
        <span>Python · editable{pre ? ' · uses the code above' : ''}</span>
        <button className="run" onClick={go} disabled={busy}>{busy ? 'Running…' : 'Run ▶'}</button>
        <CopyButton text={value} />
        <button onClick={() => { setValue(code); setLines(null); }}>Reset</button>
      </div>
      <Editor value={value} onChange={setValue} onRun={go} />
      {needsInput && <StdinBox value={input} onChange={setInput} />}
      <Output lines={lines} />
    </div>
  );
}

/* Display-only code (terminal commands, run-on-your-PC Python, output) */
const LABELS = { 'py-local': 'Python · run this on your computer', powershell: 'PowerShell', bash: 'Terminal', text: 'Output', output: 'Output', json: 'JSON', env: '.env file', toml: 'TOML', ini: 'Config' };
export function StaticCode({ lang, code }) {
  const hlang = lang === 'py-local' ? 'python' : lang === 'env' ? 'ini' : lang;
  return (
    <div className="box">
      <div className="bar"><span>{LABELS[lang] || lang}</span><CopyButton text={code} /></div>
      <pre className="static"><code dangerouslySetInnerHTML={{ __html: highlight(code, hlang) }} /></pre>
      {lang === 'py-local' && <div className="local">Needs your own PC (network, real files or extra packages). Copy it into VS Code and run it there.</div>}
    </div>
  );
}
