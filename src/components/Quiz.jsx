import { useState } from 'react';
import { inline } from '../markdown.js';

const H = s => ({ __html: inline(s) });

function Question({ q, n }) {
  const [picked, setPicked] = useState(null);
  const ok = picked != null && q.o[picked].ok;
  return (
    <div className="qq">
      <p>{n}. <span dangerouslySetInnerHTML={H(q.q)} /></p>
      <div className="opts">
        {q.o.map((o, i) => {
          const cls = picked == null ? '' : o.ok ? 'right' : i === picked ? 'wrong' : '';
          return <button key={i} className={cls} onClick={() => setPicked(i)} dangerouslySetInnerHTML={H(o.t)} />;
        })}
      </div>
      {picked != null && (
        <div className="why"><strong>{ok ? 'Correct.' : 'Not quite.'}</strong> <span dangerouslySetInnerHTML={H(q.why || '')} /></div>
      )}
    </div>
  );
}

export default function Quiz({ qs }) {
  return (
    <div className="quiz">
      <h3>Quick quiz</h3>
      {qs.map((q, i) => <Question key={i} q={q} n={i + 1} />)}
    </div>
  );
}
