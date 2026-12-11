// Turns a lesson .md file into a list of segments:
//   { type: 'html', html }                 prose (headings, lists, tables, tips)
//   { type: 'run', code, stdin, pre }      editable, runnable Python
//   { type: 'static', lang, code }         display-only code
//   { type: 'ex', id, title, text, ... }   auto-checked exercise
//   { type: 'quiz', qs }                   multiple-choice quiz
import { esc } from './lib.js';

export const slug = t => 's-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function inline(t) {
  const codes = [];
  t = t.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
  t = esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*(?!\s)(.+?)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+|#[\w-]+)\)/g, (_, a, h) => `<a href="${h}">${a}</a>`);
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + esc(codes[i]) + '</code>');
}

function parseEx(body) {
  const parts = body.split(/^---(\w+)\s*$/m);
  const ex = { type: 'ex', starter: '', hint: '', solution: '', tests: [], stdin: '' };
  const text = [];
  for (const l of parts[0].split('\n')) {
    const m = l.match(/^(id|title):\s*(.*)$/);
    if (m) ex[m[1]] = m[2].trim(); else text.push(l);
  }
  ex.text = text.join('\n').trim();
  for (let k = 1; k < parts.length; k += 2) {
    const v = parts[k + 1].replace(/^\n/, '').replace(/\s+$/, '');
    if (parts[k] === 'tests') ex.tests = v.split('\n'); else ex[parts[k]] = v;
  }
  return ex;
}

function parseQuiz(body) {
  const qs = [];
  for (const l of body.split('\n')) {
    const m = l.match(/^([?+=-])\s?(.*)$/);
    if (!m) {
      if (l.trim() && qs.length) { const q = qs[qs.length - 1]; if (q.why) q.why += ' ' + l.trim(); else q.q += ' ' + l.trim(); }
      continue;
    }
    if (m[1] === '?') qs.push({ q: m[2], o: [], why: '' });
    else if (m[1] === '=') qs[qs.length - 1].why = m[2];
    else qs[qs.length - 1].o.push({ t: m[2], ok: m[1] === '+' });
  }
  return { type: 'quiz', qs };
}

export function parse(src) {
  const segs = [];
  const named = {};
  let html = '';
  const para = [];
  const flush = () => { if (para.length) { html += '<p>' + inline(para.join(' ')) + '</p>'; para.length = 0; } };
  const push = seg => { flush(); if (html) { segs.push({ type: 'html', html }); html = ''; } segs.push(seg); };
  const lines = src.replace(/\r/g, '').split('\n');
  let i = 0;
  while (i < lines.length) {
    const ln = lines[i];
    const f = ln.match(/^```\s*([\w-]*)/);
    if (f) {
      const body = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) body.push(lines[i++]);
      i++;
      const lang = f[1] || 'text';
      let code = body.join('\n');
      if (lang === 'python') {
        let stdin = null, name = null, uses = null;
        code = code.replace(/^#! input: (.*)\n?/m, (_, s) => { stdin = s.split('|').join('\n'); return ''; });
        code = code.replace(/^#! name: (\S+)\n?/m, (_, s) => { name = s; return ''; });
        code = code.replace(/^#! uses: (\S+)\n?/m, (_, s) => { uses = s; return ''; });
        const pre = uses ? (named[uses] || '') : '';
        if (name) named[name] = (pre ? pre + '\n' : '') + code;
        push({ type: 'run', code, stdin, pre });
      } else if (lang === 'exercise') push(parseEx(code));
      else if (lang === 'quiz') push(parseQuiz(code));
      else push({ type: 'static', lang, code });
      continue;
    }
    if (/^#{2,4}\s/.test(ln)) {
      flush();
      const n = ln.match(/^#+/)[0].length, t = ln.slice(n).trim();
      html += `<h${n}${n === 2 ? ` id="${slug(t)}"` : ''}>${inline(t)}</h${n}>`;
      i++; continue;
    }
    if (/^>\s?/.test(ln)) {
      flush();
      const q = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''));
      const first = q[0] || '';
      const cls = /^\*\*(Warning|Common mistake|Careful)/i.test(first) ? 'warn' : /^\*\*(Automation|Real world|In automation)/i.test(first) ? 'auto' : '';
      html += `<div class="tip ${cls}">` + q.join('\n').split(/\n\s*\n/).map(p => '<p>' + inline(p.replace(/\n/g, ' ')) + '</p>').join('') + '</div>';
      continue;
    }
    if (/^\|/.test(ln)) {
      flush();
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = r => r.replace(/^\||\|\s*$/g, '').split(/(?<!\\)\|/).map(c => inline(c.trim().replace(/\\\|/g, '|')));
      html += '<div class="tbl"><table><thead><tr>' + cells(rows[0]).map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>' +
        rows.slice(2).map(cells).map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>';
      continue;
    }
    if (/^(\s*)([-*]|\d+\.)\s+/.test(ln)) {
      flush();
      const ordered = /^\s*\d/.test(ln);
      const items = [];
      while (i < lines.length) {
        const m = lines[i].match(/^(\s*)([-*]|\d+\.)\s+(.*)/);
        if (m) { items.push(m[3]); i++; }
        else if (/^\s{2,}\S/.test(lines[i]) && items.length) { items[items.length - 1] += ' ' + lines[i].trim(); i++; }
        else break;
      }
      const tag = ordered ? 'ol' : 'ul';
      html += `<${tag}>` + items.map(x => '<li>' + inline(x) + '</li>').join('') + `</${tag}>`;
      continue;
    }
    if (!ln.trim()) { flush(); i++; continue; }
    para.push(ln.trim());
    i++;
  }
  flush();
  if (html) segs.push({ type: 'html', html });
  return segs;
}
