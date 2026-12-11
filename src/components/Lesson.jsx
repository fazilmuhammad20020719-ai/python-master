import { useEffect, useMemo, useState } from 'react';
import { BY_ID, LESSONS, REFS, STAGES } from '../course.js';
import { parse, slug } from '../markdown.js';
import { progress, useProgress } from '../lib.js';
import { RunBox, StaticCode } from './CodeBlocks.jsx';
import Exercise from './Exercise.jsx';
import Quiz from './Quiz.jsx';

const cache = {};

export default function Lesson({ id }) {
  const st = useProgress();
  const [src, setSrc] = useState(cache[id] || null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    setError(null);
    if (cache[id]) { setSrc(cache[id]); return; }
    setSrc(null);
    fetch(`/lessons/${id}.md`)
      .then(r => { if (!r.ok) throw new Error('Lesson file missing'); return r.text(); })
      .then(t => { cache[id] = t; if (alive) setSrc(t); })
      .catch(e => alive && setError(e.message));
    return () => { alive = false; };
  }, [id]);

  const segs = useMemo(() => (src ? parse(src) : []), [src]);
  const exIds = segs.filter(s => s.type === 'ex').map(s => s.id);
  const headings = src ? [...src.matchAll(/^## (.+)$/gm)].map(m => m[1]) : [];

  const l = BY_ID[id];
  const ref = REFS[id];
  const isRef = !!ref;
  const i = l ? LESSONS.indexOf(l) : -1;
  const prev = LESSONS[i - 1], next = LESSONS[i + 1];
  const done = !!st.done[id];

  if (error) return <div className="lesson"><h1>Couldn't load this lesson</h1><p>{error}. <a href="#home">Back to the course</a></p></div>;
  if (!src) return <p className="loading">Loading lesson…</p>;

  return (
    <article className="lesson" key={id}>
      <div className="crumb">{isRef ? 'Reference' : `Stage ${l.si + 1}: ${STAGES[l.si].name} · Lesson ${i + 1} of ${LESSONS.length}`}</div>
      <h1>{isRef ? ref.title : l.title}</h1>
      {!isRef && <div className="meta"><span>About {l.min} minutes</span><span>{l.desc}</span></div>}
      <nav className="toc" aria-label="On this page">
        {headings.map(t => (
          <a key={t} href={`#${id}`} onClick={e => { e.preventDefault(); document.getElementById(slug(t))?.scrollIntoView(); }}>
            {t.replace(/`/g, '')}
          </a>
        ))}
      </nav>

      {segs.map((s, k) => {
        if (s.type === 'html') return <div key={k} dangerouslySetInnerHTML={{ __html: s.html }} />;
        if (s.type === 'run') return <RunBox key={k} code={s.code} stdin={s.stdin} pre={s.pre} />;
        if (s.type === 'static') return <StaticCode key={k} lang={s.lang} code={s.code} />;
        if (s.type === 'ex') return <Exercise key={s.id} ex={s} lessonId={id} allIds={exIds} />;
        if (s.type === 'quiz') return <Quiz key={k} qs={s.qs} />;
        return null;
      })}

      {!isRef && (
        <div className="endbar">
          <button className={`btn ${done ? '' : 'b'}`} onClick={() => progress.toggleLesson(id)}>
            {done ? '✓ Lesson complete (undo)' : 'Mark lesson complete'}
          </button>
          <div className="nav">
            {prev && <a className="btn" href={`#${prev.id}`}>← {prev.title}</a>}
            {next && <a className="btn y" href={`#${next.id}`}>{next.title} →</a>}
          </div>
        </div>
      )}
    </article>
  );
}
