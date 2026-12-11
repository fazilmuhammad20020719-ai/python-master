import { useState } from 'react';
import Editor from './Editor.jsx';
import { CopyButton, Output, StdinBox, useRunner } from './CodeBlocks.jsx';
import { highlight, progress, useProgress } from '../lib.js';
import { inline, parse } from '../markdown.js';

export default function Exercise({ ex, lessonId, allIds }) {
  const st = useProgress();
  const [code, setCode] = useState(() => progress.get().code[ex.id] ?? ex.starter);
  const [input, setInput] = useState(ex.stdin || '');
  const [panel, setPanel] = useState(null);       // null | 'hint' | 'solution' | {results}
  const { lines, setLines, busy, run } = useRunner();
  const needsInput = !!ex.stdin || /\binput\s*\(/.test(ex.starter + ex.solution);
  const solved = !!st.ex[ex.id];
  const promptHtml = parse(ex.text).map(s => s.html || '').join('');

  const change = v => { setCode(v); progress.saveCode(ex.id, v); };
  const exec = async check => {
    setPanel(null);
    const r = await run(code, { stdin: input, tests: check ? ex.tests : null });
    if (!check) return;
    if (r.error) { setPanel({ error: true }); return; }
    const all = r.tests.length > 0 && r.tests.every(t => t.pass);
    setPanel({ results: r.tests, all });
    if (all) progress.solve(ex.id, lessonId, allIds);
  };

  return (
    <section className="ex" id={ex.id}>
      <h3><small>Exercise</small>{ex.title} {solved && <span className="badge">Solved</span>}</h3>
      <div className="prompt" dangerouslySetInnerHTML={{ __html: promptHtml }} />
      <div className="box">
        <div className="bar"><span>Your code</span><CopyButton text={code} /></div>
        <Editor value={code} onChange={change} onRun={() => !busy && exec(false)} />
        {needsInput && <StdinBox value={input} onChange={setInput} />}
        <Output lines={lines} />
      </div>
      <div className="exbtns">
        <button className="chk" disabled={busy} onClick={() => exec(true)}>Check answer</button>
        <button className="run" disabled={busy} onClick={() => exec(false)}>Run ▶</button>
        {ex.hint && <button disabled={busy} onClick={() => setPanel('hint')}>Hint</button>}
        <button disabled={busy} onClick={() => setPanel('solution')}>Show solution</button>
        <button disabled={busy} onClick={() => { change(ex.starter); setPanel(null); setLines(null); }}>Start over</button>
      </div>

      {panel === 'hint' && (
        <div className="tip hint"><p><strong>Hint:</strong> <span dangerouslySetInnerHTML={{ __html: inline(ex.hint) }} /></p></div>
      )}
      {panel === 'solution' && (
        <div className="box">
          <div className="bar"><span>Solution: try it yourself first!</span><button onClick={() => change(ex.solution)}>Put in editor</button></div>
          <pre className="static"><code dangerouslySetInnerHTML={{ __html: highlight(ex.solution, 'python') }} /></pre>
        </div>
      )}
      {panel?.error && (
        <ul className="res"><li className="f">✗ Your code stopped with an error before the checks could run. Read the red message above.</li></ul>
      )}
      {panel?.results && (
        <>
          <ul className="res">
            {panel.results.map((t, i) => (
              <li key={i} className={t.pass ? 'p' : 'f'}>
                <span>{t.pass ? '✓' : '✗'}</span>
                <div>{t.msg}{t.err && <pre>{t.err}</pre>}</div>
              </li>
            ))}
          </ul>
          {panel.all && <div className="win">All checks passed. Nice work!</div>}
        </>
      )}
    </section>
  );
}
