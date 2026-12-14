import { useLayoutEffect, useRef, useState } from 'react';
import { LESSONS, STAGES } from '../course.js';
import { percent, useProgress } from '../lib.js';
import { pretty, useAccount } from '../account.js';

/* The snake-shaped learning path, drawn at the SVG's real width */
function LearningPath({ st }) {
  const svg = useRef(null);
  const prog = useRef(null);
  const [w, setW] = useState(800);
  const [head, setHead] = useState(null);
  const p = percent(st);

  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => setW(svg.current.clientWidth || 800));
    ro.observe(svg.current);
    return () => ro.disconnect();
  }, []);

  const wide = w >= 640, n = STAGES.length;
  const pts = [];
  let H;
  if (wide) { H = 250; for (let i = 0; i < n; i++) pts.push([40 + i * (w - 80) / (n - 1), i % 2 ? 165 : 85]); }
  else { H = n * 62 + 30; for (let i = 0; i < n; i++) pts.push([i % 2 ? 62 : 34, 34 + i * 62]); }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < n; i++) {
    const [a, b] = pts[i - 1], [c, e] = pts[i];
    d += wide ? ` C${(a + c) / 2},${b} ${(a + c) / 2},${e} ${c},${e}` : ` C${a},${(b + e) / 2} ${c},${(b + e) / 2} ${c},${e}`;
  }

  useLayoutEffect(() => {
    const path = prog.current;
    if (!path) return;
    const pt = path.getPointAtLength(path.getTotalLength() * Math.max(p, 1) / 100);
    setHead({ x: pt.x, y: pt.y });
  }, [d, p]);

  return (
    <svg id="path" ref={svg} viewBox={`0 0 ${w} ${H}`} height={H} role="img" aria-label={`Learning path through ${STAGES.length} stages`}>
      <path d={d} fill="none" stroke="#ffffff33" strokeWidth="16" strokeLinecap="round" />
      <path ref={prog} d={d} fill="none" stroke="#ffd43b" strokeWidth="16" strokeLinecap="round" pathLength="100" strokeDasharray={`${p} 100`} />
      {head && <g><circle cx={head.x} cy={head.y} r="14" fill="#ffd43b" stroke="#1d4f7a" strokeWidth="3" /><circle cx={head.x + 4} cy={head.y - 4} r="3" fill="#1d4f7a" /></g>}
      {pts.map(([x, y], i) => {
        const ls = LESSONS.filter(l => l.si === i), dn = ls.filter(l => st.done[l.id]).length;
        return (
          <g key={i}>
            <a href={`#${ls[0].id}`}>
              <circle cx={x} cy={y} r="17" fill={dn === ls.length ? '#ffd43b' : '#fff'} stroke="#1d4f7a" strokeWidth="3" />
              <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d4f7a">{i + 1}</text>
            </a>
            {wide ? (
              <>
                <text x={x} y={i % 2 ? y + 48 : y - 34} textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800">{STAGES[i].short}</text>
                <text x={x} y={i % 2 ? y + 66 : y - 16} textAnchor="middle" fill="#cfe2f3" fontSize="13">{dn}/{ls.length}</text>
              </>
            ) : (
              <>
                <text x="104" y={y + 5} fill="#fff" fontSize="16" fontWeight="800">{w >= 480 ? STAGES[i].name : STAGES[i].short}</text>
                <text x={w - 8} y={y + 5} textAnchor="end" fill="#cfe2f3" fontSize="13">{dn}/{ls.length}</text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const STEPS = [
  ['Read', 'Each idea in plain words with a small example.'],
  ['Run and change', 'Every grey Python box is editable. Press Run (or Ctrl+Enter).'],
  ['Practise', 'Exercises check your answer automatically, with hints.'],
  ['Quiz', 'Three quick questions to lock it in.'],
];

export default function Home({ onAccount }) {
  const st = useProgress();
  const { name } = useAccount();
  const doneN = LESSONS.filter(l => st.done[l.id]).length;
  const nx = LESSONS.find(l => !st.done[l.id]) || LESSONS[0];
  return (
    <>
      <section className="band hero">
        <div className="wrap">
          <h1>Python Master</h1>
          <p>Learn Python from your very first line of code to building AI automations. Read short explanations, edit and run real Python right on the page, and prove it with exercises that check your code.</p>
          <div className="row">
            <a className="btn y" href={`#${nx.id}`}>{doneN === LESSONS.length ? 'Review from lesson 1' : doneN ? `Continue: ${nx.title}` : 'Start lesson 1'}</a>
            <span className="stat">{doneN} of {LESSONS.length} lessons done · {percent(st)}%</span>
          </div>
          <p className="sync">
            {name
              ? <>Hi <strong>{pretty(name)}</strong>! Switching devices? <button className="linkbtn" onClick={onAccount}>Copy your progress code</button> and enter it on the other one.</>
              : <>Study on more than one device? <button className="linkbtn" onClick={onAccount}>Get a progress code</button> or enter one to continue where you left off.</>}
          </p>
          <LearningPath st={st} />
        </div>
      </section>
      <section className="band how">
        <ol>{STEPS.map(([b, t]) => <li key={b}><b>{b}</b><span>{t}</span></li>)}</ol>
      </section>
      <section className="band">
        <div className="wrap">
          <h2>The full course: {STAGES.length} stages, {LESSONS.length} lessons</h2>
          <p className="note">Stages 1–6 teach the Python language. Stages 7–8 turn it into the AI Automation Engineer job skills. Your progress is saved in this browser.</p>
          <div className="stages">
            {STAGES.map((s, si) => {
              const ls = LESSONS.filter(l => l.si === si), d = ls.filter(l => st.done[l.id]).length;
              return (
                <div className="stage" key={s.name}>
                  <h3>{si + 1}. {s.name} <span>{d}/{ls.length}</span></h3>
                  <div className="bar"><span style={{ width: `${100 * d / ls.length}%` }} /></div>
                  <p>{s.about}</p>
                  <ul>
                    {ls.map(l => <li key={l.id}><a href={`#${l.id}`}><em>{st.done[l.id] ? '✓' : ''}</em><span>{l.title}</span></a></li>)}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <footer>Python Master · Code runs in your browser with Pyodide (Python compiled to WebAssembly). Lessons marked “run this on your computer” need Python installed locally.</footer>
    </>
  );
}
