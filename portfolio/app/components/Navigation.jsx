'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { profile } from '../data/profile';

const sections = [
  ['work', 'Experience'], ['projects', 'Projects'], ['loop', 'How I work'],
  ['toolbox', 'Skills'], ['contact', 'Contact'],
];

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header className="topbar" data-solid={scrolled || open}
      onKeyDown={e => {
        if (open && e.key === 'Escape') {
          setOpen(false);
          e.currentTarget.querySelector('button').focus();
        }
      }}>
      <div className="wrap topbar-inner">
        <a href="#top" className="mark" aria-label="Dheeraj Gajula, back to top" onClick={() => setOpen(false)}>
          <svg viewBox="0 0 46 32" aria-hidden="true" shapeRendering="crispEdges">
            <path fill="#ffab74" d="M28 2h8v2h2v2h2v8h-2v2h-2v2h-8v-2h-2v-2h-2V6h2V4h2z"/>
            <path fill="#859ceb" d="M16 28v-4h4v-4h4v-4h4v-4h4v4h4v4h4v4h4v4z"/>
            <path fill="#f8f5ed" d="M0 28v-4h4v-4h4v-4h4v-4h4V8h4v4h4v4h4v4h4v4h4v4H24v-4h-4v-4h-4v4h-4v4z"/>
          </svg>
        </a>
        <button className="menu-toggle" aria-expanded={open} aria-controls="links" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="links" aria-label="Sections" data-open={open}>
          <Link href="/ai-networking" onClick={() => setOpen(false)}>AI Networking</Link>
          {sections.map(([id, title]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{title}</a>)}
        </nav>
        <a className="resume" href={profile.links.resume} target="_blank" rel="noopener">
          Résumé <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11" /></svg>
        </a>
      </div>
    </header>
  );
}
