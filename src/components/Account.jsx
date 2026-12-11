import { useEffect, useRef, useState } from 'react';
import { LESSONS } from '../course.js';
import { copyText, useProgress } from '../lib.js';
import { dismissWelcome, enterCode, forget, makeCode, pretty, setName, useAccount, validName } from '../account.js';

/* Header button: "My code", or the learner's name */
export function AccountButton({ onOpen }) {
  const { name } = useAccount();
  if (!name) return <button className="acct" onClick={onOpen} title="Continue on another device">My code</button>;
  return (
    <button className="acct on" onClick={onOpen} title="Your progress code">
      <span className="av" aria-hidden="true">{name[0]}</span>
      <span className="nm">{pretty(name)}</span>
    </button>
  );
}

/* The window: see your code, or enter a code from another device */
export function AccountModal({ onClose }) {
  const { name } = useAccount();
  const st = useProgress();
  const [tab, setTab] = useState(name ? 'mine' : 'start');
  const [nameIn, setNameIn] = useState('');
  const [codeIn, setCodeIn] = useState('');
  const [err, setErr] = useState('');
  const [copyLabel, setCopyLabel] = useState('Copy');
  const first = useRef(null);
  useEffect(() => { first.current?.focus(); }, [tab]);
  useEffect(() => {
    const key = e => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [onClose]);

  const code = name ? makeCode(name, st.done) : '';
  const n = LESSONS.filter(l => st.done[l.id]).length;
  const go = t => { setTab(t); setErr(''); };

  const create = e => {
    e.preventDefault();
    if (!validName(nameIn.trim())) return setErr('Use 2–12 letters or numbers, no spaces.');
    setName(nameIn);
    go('mine');
  };
  const restore = e => {
    e.preventDefault();
    try { enterCode(codeIn); onClose(); } catch (ex) { setErr(ex.message); }
  };

  return (
    <div className="modalbg" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="acct-title">
        <button type="button" className="x" aria-label="Close" onClick={onClose}>×</button>
        <h2 id="acct-title">Continue on any device</h2>
        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab !== 'enter'} onClick={() => go(name ? 'mine' : 'start')}>My code</button>
          <button type="button" role="tab" aria-selected={tab === 'enter'} onClick={() => go('enter')}>Enter a code</button>
        </div>

        {tab === 'start' && (
          <form onSubmit={create} className="stack">
            <p className="note">No sign-up and no email. Choose a name, and you’ll get a code that carries your progress to any phone or computer.</p>
            <label>Your name
              <input ref={first} value={nameIn} onChange={e => setNameIn(e.target.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 12))} autoCapitalize="off" spellCheck={false} placeholder="e.g. Fazil" />
            </label>
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn b">Get my code</button>
          </form>
        )}

        {tab === 'mine' && (
          <div className="stack">
            <p className="note">Hi <strong>{pretty(name)}</strong>! This is your code ({n} of {LESSONS.length} lessons done). On another device, choose <b>Enter a code</b> and type it in.</p>
            <div className="codebox">
              <code ref={first} tabIndex={-1}>{code}</code>
              <button type="button" className="btn y" onClick={() => copyText(code, setCopyLabel)}>{copyLabel}</button>
            </div>
            <p className="note small">The part <b>{name}-</b> always stays the same. The rest grows as you finish lessons, so copy the code again before you switch devices. An older code still works: it never removes progress.</p>
            <button type="button" className="linkbtn small" onClick={() => { if (confirm('Remove your name and progress from this device? Use your code to get them back.')) { forget(); onClose(); } }}>Remove from this device</button>
          </div>
        )}

        {tab === 'enter' && (
          <form onSubmit={restore} className="stack">
            <p className="note">Type the code from your other device to continue where you left off.</p>
            <label>Progress code
              <input ref={first} className="codein" value={codeIn} onChange={e => setCodeIn(e.target.value.toUpperCase())} autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="FAZIL-7K3Q-9XPA" />
            </label>
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn b">Continue studying</button>
          </form>
        )}
      </div>
    </div>
  );
}

/* "Welcome back" banner shown after entering a code */
export function Welcome() {
  const { welcome } = useAccount();
  const st = useProgress();
  useEffect(() => {
    if (!welcome) return;
    const t = setTimeout(dismissWelcome, 15000);
    return () => clearTimeout(t);
  }, [welcome]);
  if (!welcome) return null;
  const n = LESSONS.filter(l => st.done[l.id]).length;
  const next = LESSONS.find(l => !st.done[l.id]);
  return (
    <div className="welcome" role="status">
      <div>
        <strong>Welcome back, {pretty(welcome.name)}! 👋</strong>
        <span>{n ? `You’ve completed ${n} of ${LESSONS.length} lessons. Let’s keep going.` : 'Ready to start your first lesson?'}</span>
      </div>
      {next && <a className="btn y" href={`#${next.id}`} onClick={dismissWelcome}>{n ? `Continue: ${next.title}` : 'Start lesson 1'}</a>}
      <button className="x" aria-label="Close message" onClick={dismissWelcome}>×</button>
    </div>
  );
}
