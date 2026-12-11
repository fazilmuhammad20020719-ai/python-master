import { useEffect, useState } from 'react';
import { BY_ID } from './course.js';
import { useHash } from './lib.js';
import { Header, Sidebar } from './components/Layout.jsx';
import Home from './components/Home.jsx';
import Lesson from './components/Lesson.jsx';

export default function App() {
  const hash = useHash();
  const view = BY_ID[hash] || hash === 'cheatsheet' ? hash : 'home';
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
    document.title = view === 'home' ? 'Python Master' : `${BY_ID[view]?.title || 'Cheat sheet'} · Python Master`;
  }, [view]);

  useEffect(() => { document.body.classList.toggle('nav', menuOpen); }, [menuOpen]);

  return (
    <>
      <Header menuOpen={menuOpen} onMenu={() => setMenuOpen(o => !o)} />
      <div id="shell">
        <Sidebar current={view} />
        {menuOpen && <div id="scrim" onClick={() => setMenuOpen(false)} />}
        <main id="main">{view === 'home' ? <Home /> : <Lesson key={view} id={view} />}</main>
      </div>
    </>
  );
}
