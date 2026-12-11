import { useMemo, useRef } from 'react';
import { highlight } from '../lib.js';

// A code editor: a transparent <textarea> on top of a syntax-highlighted <pre>.
// Tab indents, Enter keeps indentation (adds 4 spaces after a colon), Ctrl+Enter runs.
export default function Editor({ value, onChange, onRun }) {
  const ta = useRef(null);
  const pre = useRef(null);
  const escaped = useRef(false);
  const html = useMemo(() => highlight(value, 'python') + '\n', [value]);

  const put = s => {
    const el = ta.current;
    if (!document.execCommand('insertText', false, s)) {
      el.setRangeText(s, el.selectionStart, el.selectionEnd, 'end');
      onChange(el.value);
    }
  };

  const onKeyDown = e => {
    const el = ta.current;
    if (e.key === 'Escape') { escaped.current = true; return; }
    if (e.key === 'Tab' && !escaped.current) {
      e.preventDefault();
      if (!e.shiftKey) { put('    '); return; }
      const v = el.value, p = el.selectionStart, ls = v.lastIndexOf('\n', p - 1) + 1;
      if (v.slice(ls, ls + 4) === '    ') { el.setSelectionRange(ls, ls + 4); put(''); el.setSelectionRange(p - 4, p - 4); }
      return;
    }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); onRun && onRun(); return; }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const v = el.value, p = el.selectionStart, ls = v.lastIndexOf('\n', p - 1) + 1, line = v.slice(ls, p);
      let ind = line.match(/^\s*/)[0];
      if (/:\s*(#.*)?$/.test(line)) ind += '    ';
      put('\n' + ind);
      return;
    }
    escaped.current = false;
  };

  return (
    <div className="ed">
      <pre ref={pre} aria-hidden="true"><code dangerouslySetInnerHTML={{ __html: html }} /></pre>
      <textarea
        ref={ta}
        value={value}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        aria-label="Python code editor. Press Escape, then Tab, to leave."
        onChange={e => onChange(e.target.value)}
        onScroll={e => { pre.current.scrollLeft = e.target.scrollLeft; }}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
