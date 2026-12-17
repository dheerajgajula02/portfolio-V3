'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

// The course's side navigation, drawn as a server rack: each concept is one
// rack unit, and the open one lights up. On small screens it becomes a drawer.
export default function RackNav({ title, bands, owner = {}, base }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);

  const [, , topic, slug] = path.split('/');
  const active = topic === 'labs' ? owner[slug] : topic;
  const rack = useRef(null);
  const toggle = useRef(null);
  useEffect(() => {
    const current = rack.current.querySelector('[aria-current=page]');
    if (!current?.getClientRects().length) return;
    // Scroll only the rack, leaving the reading position on the page alone.
    const scroller = open ? rack.current : rack.current.parentElement;
    const bounds = scroller.getBoundingClientRect();
    const item = current.getBoundingClientRect();
    if (!topic) scroller.scrollTop = 0;
    else if (item.top < bounds.top || item.bottom > bounds.bottom) {
      scroller.scrollTop += item.top - bounds.top - bounds.height / 2;
    }
  }, [path, topic, open]);
  const all = bands.flatMap((b) => b.units);
  const current = all.find((u) => u.id === active);

  return (
    <aside className="side" data-open={open} onKeyDown={e => {
      if (open && e.key === 'Escape') {
        setOpen(false);
        toggle.current.focus();
      }
    }}>
      <div className="side-head">
        <Link href="/" className="mark" aria-label="Dheeraj Gajula, portfolio home">
          <svg viewBox="0 0 46 32" aria-hidden="true" shapeRendering="crispEdges">
            <path fill="#ffab74" d="M28 2h8v2h2v2h2v8h-2v2h-2v2h-8v-2h-2v-2h-2V6h2V4h2z" />
            <path fill="#859ceb" d="M16 28v-4h4v-4h4v-4h4v-4h4v4h4v4h4v4h4v4z" />
            <path fill="#f8f5ed" d="M0 28v-4h4v-4h4v-4h4v-4h4V8h4v4h4v4h4v4h4v4h4v4H24v-4h-4v-4h-4v4h-4v4z" />
          </svg>
        </Link>
        <Link href={base} className="side-course" onClick={() => setOpen(false)}>
          <strong>{title}</strong>
          <span>Dheeraj Gajula</span>
        </Link>
        <button ref={toggle} type="button" className="side-toggle" aria-expanded={open} aria-controls="rack"
          onClick={() => setOpen(!open)}>
          {open ? 'Close' : current ? `${current.n}/${all.length}` : 'Concepts'}
        </button>
      </div>

      <nav ref={rack} onClick={e => { if (e.target.closest('a')) setOpen(false); }} id="rack" className="side-rack" aria-label="Concepts">
        <Link href={base} className="side-flow" aria-current={path === base ? 'page' : undefined}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 2.5h6v4H7zM7 13.5h6v4H7zM10 6.5v7" /></svg>
          {base === '/datacenter-networks' ? 'Datacenter overview' : 'AI networking overview'}
        </Link>
        <div className="rack-frame">
          <div className="rail" aria-hidden="true"><i /><span className="vents" /><i /></div>
          {bands.map((b) => (
            <div key={b.label} className="rack-band">
              <p className="rack-band-label">{b.label}</p>
              <ul>
                {b.units.map((u) => (
                  <li key={u.id}>
                    <Link href={`${base}/${u.id}`} className="rack-unit" aria-current={u.id === active ? 'page' : undefined}>
                      <span className="unit-n">U{String(u.n).padStart(2, '0')}</span>
                      <span className="unit-title">{u.title}</span>
                      <span className="ports" aria-hidden="true"><i /><i /><i /><i /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="rail" aria-hidden="true"><i /><span className="vents" /><i /></div>
        </div>
        <Link prefetch={false} className="side-flow" href={base === '/datacenter-networks' ? '/ai-networking' : '/datacenter-networks'}>
          {base === '/datacenter-networks' ? 'AI Networking' : 'Datacenter Networks'}
        </Link>
      </nav>
    </aside>
  );
}
