import { useEffect, useRef, useState } from 'react';
import { LESSONS } from '../course.js';
import { useProgress } from '../lib.js';
import { dismissWelcome, login, logout, register, useAccount } from '../account.js';

/* Header button: "Sign in", or the learner's name with a small menu */
export function AccountButton({ onOpen }) {
  const { account, syncing, error } = useAccount();
  const [menu, setMenu] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    const close = e => { if (!box.current?.contains(e.target)) setMenu(false); };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  if (!account) {
    return (
      <button className="acct" onClick={onOpen} title={error || 'Save your progress and continue on any device'}>
        {error ? '⚠ ' : ''}Sign in
      </button>
    );
  }
  return (
    <div className="acctwrap" ref={box}>
      <button className="acct on" aria-expanded={menu} onClick={() => setMenu(m => !m)}>
        <span className="av" aria-hidden="true">{account.name[0].toUpperCase()}</span>
        <span className="nm">{account.name}</span>
      </button>
      {menu && (
        <div className="acctmenu">
          <p><strong>{account.name}</strong><br />
            <small>{error ? `⚠ ${error}` : syncing ? 'Saving…' : '✓ Progress saved to your account'}</small></p>
          <p className="note">On another device, sign in with the same name and 4-digit code to continue.</p>
          <button className="btn" onClick={() => { setMenu(false); logout(); }}>Log out</button>
        </div>
      )}
    </div>
  );
}

/* The register / log in window */
export function AccountModal({ onClose }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [code2, setCode2] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const first = useRef(null);
  useEffect(() => { first.current?.focus(); }, [mode]);
  useEffect(() => {
    const key = e => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [onClose]);

  const digits = v => v.replace(/\D/g, '').slice(0, 4);
  const submit = async e => {
    e.preventDefault();
    setErr('');
    if (!/^[A-Za-z0-9_]{3,20}$/.test(name.trim())) return setErr('Name must be 3–20 letters, numbers or _ (no spaces).');
    if (!/^\d{4}$/.test(code)) return setErr('The code must be exactly 4 digits.');
    if (mode === 'register' && code !== code2) return setErr('The two codes don’t match.');
    setBusy(true);
    try {
      await (mode === 'register' ? register(name.trim(), code) : login(name.trim(), code));
      onClose();
    } catch (ex) {
      setErr(ex.message);
      setBusy(false);
    }
  };
  const switchTo = m => { setMode(m); setErr(''); setCode(''); setCode2(''); };

  return (
    <div className="modalbg" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="modal" onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="acct-title">
        <button type="button" className="x" aria-label="Close" onClick={onClose}>×</button>
        <h2 id="acct-title">{mode === 'register' ? 'Create your study account' : 'Welcome back'}</h2>
        <p className="note">
          {mode === 'register'
            ? 'No email needed. Pick a name and a 4-digit code, then use them on any phone or computer to continue where you left off.'
            : 'Enter your name and 4-digit code to continue studying.'}
        </p>
        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={mode === 'login'} onClick={() => switchTo('login')}>Log in</button>
          <button type="button" role="tab" aria-selected={mode === 'register'} onClick={() => switchTo('register')}>Register</button>
        </div>
        <label>Name
          <input ref={first} value={name} onChange={e => setName(e.target.value)} autoComplete="username" autoCapitalize="off" spellCheck={false} maxLength={20} placeholder="e.g. fazil_learns" />
        </label>
        <label>4-digit code
          <input className="pin" value={code} onChange={e => setCode(digits(e.target.value))} inputMode="numeric" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} type="password" maxLength={4} placeholder="••••" />
        </label>
        {mode === 'register' && (
          <label>Type the code again
            <input className="pin" value={code2} onChange={e => setCode2(digits(e.target.value))} inputMode="numeric" autoComplete="new-password" type="password" maxLength={4} placeholder="••••" />
          </label>
        )}
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn b" disabled={busy}>{busy ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Log in and continue'}</button>
        {mode === 'register'
          ? <p className="note small">Your progress on this device is added to the new account. Remember your name and code: there is no email to reset it.</p>
          : <p className="note small">New here? <button type="button" className="linkbtn" onClick={() => switchTo('register')}>Register</button> with a name and code.</p>}
      </form>
    </div>
  );
}

/* "Welcome back" banner shown after signing in */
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
        <strong>{welcome.isNew ? `Account created. Welcome, ${welcome.name}!` : `Welcome back, ${welcome.name}! 👋`}</strong>
        <span>
          {welcome.isNew
            ? 'Your progress now saves to your account. Use the same name and code on any device.'
            : n ? `You’ve completed ${n} of ${LESSONS.length} lessons. Let’s keep going.` : 'Ready to start your first lesson?'}
        </span>
      </div>
      {next && <a className="btn y" href={`#${next.id}`} onClick={dismissWelcome}>{n ? `Continue: ${next.title}` : 'Start lesson 1'}</a>}
      <button className="x" aria-label="Close message" onClick={dismissWelcome}>×</button>
    </div>
  );
}
