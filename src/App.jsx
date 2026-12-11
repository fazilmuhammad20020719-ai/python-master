import { useEffect, useState } from 'react';
import { BY_ID, REFS } from './course.js';
import { useHash } from './lib.js';
import { refresh } from './account.js';
import { Header, Sidebar } from './components/Layout.jsx';
import { AccountModal, Welcome } from './components/Account.jsx';
import Home from './components/Home.jsx';
import Lesson from './components/Lesson.jsx';

export default function App() {
  const hash = useHash();
  const view = BY_ID[hash] || REFS[hash] ? hash : 'home';
  const [menuOpen, setMenuOpen] = useState(false);
  const [acctOpen, setAcctOpen] = useState(false);

  useEffect(() => { refresh(); }, []);     // pull progress saved from other devices

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
    document.title = view === 'home' ? 'Python Master' : `${(BY_ID[view] || REFS[view]).title} · Python Master`;
  }, [view]);

  useEffect(() => { document.body.classList.toggle('nav', menuOpen); }, [menuOpen]);

  return (
    <>
      <Header menuOpen={menuOpen} onMenu={() => setMenuOpen(o => !o)} onAccount={() => setAcctOpen(true)} />
      <div id="shell">
        <Sidebar current={view} />
        {menuOpen && <div id="scrim" onClick={() => setMenuOpen(false)} />}
        <main id="main">
          <Welcome />
          {view === 'home' ? <Home onAccount={() => setAcctOpen(true)} /> : <Lesson key={view} id={view} />}
        </main>
      </div>
      {acctOpen && <AccountModal onClose={() => setAcctOpen(false)} />}
    </>
  );
}
