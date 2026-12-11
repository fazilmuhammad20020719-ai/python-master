import { useEffect, useRef, useState } from 'react';
import { LESSONS, REFS, STAGES } from '../course.js';
import { percent, useProgress } from '../lib.js';
import { AccountButton } from './Account.jsx';

const Logo = () => (
  <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
    <path d="M15.8 2C9 2 9.4 5 9.4 5v3.1h6.6V9H6.6S2 8.5 2 15.6s4 6.8 4 6.8h2.4V19s-.1-4 4-4h6.8s3.8.1 3.8-3.7V5.5S23.6 2 15.8 2Zm-3.7 2.2a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" fill="#3776ab" />
    <path d="M16.2 30c6.8 0 6.4-3 6.4-3v-3.1H16V23h9.4s4.6.5 4.6-6.6-4-6.8-4-6.8h-2.4V13s.1 4-4 4h-6.8s-3.8-.1-3.8 3.7v5.8S8.4 30 16.2 30Zm3.7-2.2a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4Z" fill="#ffd43b" />
  </svg>
);

function Search() {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const box = useRef(null);
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hits = words.length
    ? [...LESSONS, ...Object.values(REFS)].filter(l => words.every(w => (l.title + ' ' + l.desc).toLowerCase().includes(w))).slice(0, 8)
    : [];
  const go = id => { location.hash = id; setQ(''); };

  useEffect(() => {
    const close = e => { if (!box.current?.contains(e.target)) setQ(''); };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  const onKey = e => {
    if (e.key === 'ArrowDown' && hits.length) { e.preventDefault(); setSel((sel + 1) % hits.length); }
    if (e.key === 'ArrowUp' && hits.length) { e.preventDefault(); setSel((sel + hits.length - 1) % hits.length); }
    if (e.key === 'Enter' && hits[sel]) { go(hits[sel].id); e.target.blur(); }
    if (e.key === 'Escape') setQ('');
  };

  return (
    <div id="find" ref={box}>
      <input id="q" type="search" placeholder="Search lessons" aria-label="Search lessons" autoComplete="off"
        value={q} onChange={e => { setQ(e.target.value); setSel(0); }} onKeyDown={onKey} />
      {words.length > 0 && (
        <div id="hits">
          {hits.length ? hits.map((l, i) => (
            <a key={l.id} href={`#${l.id}`} className={i === sel ? 'on' : ''} onClick={() => setQ('')}>
              {l.title}<small>{l.desc}</small>
            </a>
          )) : <p className="note" style={{ padding: '8px 12px', margin: 0 }}>No lesson matches. Try a word like “loop” or “json”.</p>}
        </div>
      )}
    </div>
  );
}

export function Header({ onMenu, menuOpen, onAccount }) {
  const st = useProgress();
  const p = percent(st);
  return (
    <header id="top">
      <button id="menu" className="icon" aria-label="Open lesson list" aria-expanded={menuOpen} onClick={onMenu}>
        <svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      </button>
      <a href="#home" id="brand"><Logo /><span>Python Master</span></a>
      <Search />
      <a href="#error-types" className="toplink">Errors</a>
      <a href="#cheatsheet" className="toplink">Cheat sheet</a>
      <div id="meter" title="Course progress"><span id="meterbar" style={{ width: `${0.9 * p}px` }} /><b id="meterpct">{p}%</b></div>
      <AccountButton onOpen={onAccount} />
    </header>
  );
}

export function Sidebar({ current }) {
  const st = useProgress();
  const navRef = useRef(null);
  useEffect(() => { navRef.current?.querySelector('a.on')?.scrollIntoView({ block: 'nearest' }); }, [current]);
  return (
    <nav id="side" aria-label="Lessons" ref={navRef}>
      {STAGES.map((s, si) => (
        <div key={s.name}>
          <h4>{si + 1}. {s.name}</h4>
          {LESSONS.filter(l => l.si === si).map(l => (
            <a key={l.id} href={`#${l.id}`} className={`${l.id === current ? 'on ' : ''}${st.done[l.id] ? 'done' : ''}`}>
              <i>{st.done[l.id] ? '' : LESSONS.indexOf(l) + 1}</i><span>{l.title}</span>
            </a>
          ))}
        </div>
      ))}
      <h4>Reference</h4>
      {Object.values(REFS).map(r => (
        <a key={r.id} href={`#${r.id}`} className={current === r.id ? 'on' : ''}><i>{r.icon}</i><span>{r.title}</span></a>
      ))}
    </nav>
  );
}
