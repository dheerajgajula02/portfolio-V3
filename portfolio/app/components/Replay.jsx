'use client';

import { useEffect, useId, useRef, useState } from 'react';

// Plays the scenes in data/scenes.js: a topology, a status pill, packets
// moving along flows, and a log. It runs only while on screen, and shows the
// finished state without animation when reduced motion is requested.

const PX_PER_S = 110;

const nodeWidth = (n) => n.w ?? Math.max(n.kind === 'host' ? 38 : 46, n.label.length * 6.9 + 20);

function applySteps(scene, k) {
  const s = { status: scene.base.status, flows: scene.base.flows || [], links: {}, nodes: {} };
  for (const st of scene.steps.slice(0, k)) {
    if (st.status) s.status = st.status;
    if (st.flows) s.flows = st.flows;
    if (st.links) Object.assign(s.links, st.links);
    if (st.nodes) Object.assign(s.nodes, st.nodes);
  }
  return s;
}

function Packets({ scene, flows }) {
  return flows.map((f, i) => {
    const pts = f.path.map((id) => scene.nodes[id]);
    let len = 0;
    for (let j = 1; j < pts.length; j++) len += Math.hypot(pts[j].x - pts[j - 1].x, pts[j].y - pts[j - 1].y);
    const dur = Math.max(0.6, len / (PX_PER_S * (f.speed || 1)));
    const n = f.n ?? 2;
    const d = `M${pts.map((p) => `${p.x},${p.y}`).join(' L')}`;
    return (
      <g key={`${f.path.join('-')}-${f.tone}-${i}`}>
        {Array.from({ length: n }, (_, j) => (
          <circle key={j} r="3.2" className={`rp-pkt rp-pkt-${f.tone || 'traffic'}`}>
            <animateMotion dur={`${dur}s`} begin={`${-((j * dur) / n) - i * 0.17}s`} repeatCount="indefinite" path={d} />
          </circle>
        ))}
      </g>
    );
  });
}

export default function Replay({ scenes, label }) {
  const [idx, setIdx] = useState(0);
  const [k, setK] = useState(0);
  const [run, setRun] = useState(0);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(false);
  const rootRef = useRef(null);
  const logRef = useRef(null);
  const scene = scenes[idx];
  const gid = `g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setStill(true);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    if (rootRef.current) io.observe(rootRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (still) {
      setK(scene.steps.length);
      return;
    }
    setK(0);
    if (!visible) return;
    const timers = scene.steps.map((st, i) => setTimeout(() => setK(i + 1), st.t));
    timers.push(setTimeout(() => setRun((r) => r + 1), scene.end));
    return () => timers.forEach(clearTimeout);
  }, [scene, run, visible, still]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [k]);

  const state = applySteps(scene, k);
  const log = scene.steps.slice(0, k);
  const linkState = (a, b, kind) => state.links[`${a}|${b}`] ?? state.links[`${b}|${a}`] ?? (kind === 'mgmt' ? 'mgmt' : 'up');

  return (
    <figure className="fabric replay" ref={rootRef} aria-label={`${label}: animated walkthrough`}>
      <div className="fabric-bar">
        <span className="fabric-title">{scene.title}</span>
        <span className={`pill pill-${state.status.tone}`}><span className="pill-dot" />{state.status.label}</span>
        <button type="button" className="fabric-replay" onClick={() => setRun((r) => r + 1)} disabled={still}>
          Replay
        </button>
      </div>

      {scenes.length > 1 && (
        <div className="rp-tabs" role="tablist" aria-label={`${label} scenarios`}>
          {scenes.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === idx}
              className="rp-tab"
              onClick={() => { setIdx(i); setRun((r) => r + 1); }}
            >
              {s.tab}
            </button>
          ))}
        </div>
      )}

      <svg className="fabric-svg" viewBox="0 0 520 300" aria-hidden="true">
        <rect width="520" height="300" fill={`url(#${gid})`} />
        <defs>
          <pattern id={gid} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" className="grid-line" />
          </pattern>
        </defs>

        {scene.links.map(([a, b, kind = 'data']) => {
          const A = scene.nodes[a];
          const B = scene.nodes[b];
          return (
            <line
              key={`${a}|${b}`}
              x1={A.x} y1={A.y} x2={B.x} y2={B.y}
              className="rp-link"
              data-kind={kind}
              data-state={linkState(a, b, kind)}
            />
          );
        })}

        {!still && <Packets scene={scene} flows={state.flows} />}

        {Object.entries(scene.nodes).map(([id, n]) => {
          const w = nodeWidth(n);
          const h = n.kind === 'host' ? 22 : 26;
          return (
            <g key={id} className="rp-node" data-kind={n.kind} data-state={state.nodes[id] || 'idle'}>
              <rect x={n.x - w / 2} y={n.y - h / 2} width={w} height={h} rx={n.kind === 'host' ? 11 : 6} />
              <text x={n.x} y={n.y + 4} textAnchor="middle">{n.label}</text>
            </g>
          );
        })}
      </svg>

      <div className="fabric-log" ref={logRef} aria-live="polite">
        <p className="log-idle">{scene.idle}</p>
        {log.map((l) => (
          <p key={l.t} className={`log-line log-${l.tone || 'plain'}`}>
            <span className="log-who">{l.who}</span>
            <span className="log-msg">{l.msg}</span>
          </p>
        ))}
      </div>
      <figcaption className="fabric-cap">{scene.caption}</figcaption>
    </figure>
  );
}
