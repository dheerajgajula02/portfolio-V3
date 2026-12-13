'use client';

import { useId, useState } from 'react';
import { usePlayback } from './Playback';
import Autoscale from './Autoscale';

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
    // Browsers and Node can differ in the last bit of Math.hypot.
    // Keep the SVG attributes identical across engines at millisecond precision.
    const ms = Math.max(600, Math.round(1000 * len / (PX_PER_S * (f.speed || 1))));
    const n = f.n ?? 2;
    const d = `M${pts.map((p) => `${p.x},${p.y}`).join(' L')}`;
    return (
      <g key={`${f.path.join('-')}-${f.tone}-${i}`}>
        {Array.from({ length: n }, (_, j) => (
          <circle key={j} r="3.2" className={`rp-pkt rp-pkt-${f.tone || 'traffic'}`}>
            <animateMotion dur={`${ms}ms`} begin={`${-Math.round(j * ms / n) - i * 170}ms`} repeatCount="indefinite" path={d} />
          </circle>
        ))}
      </g>
    );
  });
}

function Topology({ scene, state, still }) {
  const linkState = (a, b, kind) => state.links[`${a}|${b}`] ?? state.links[`${b}|${a}`] ?? (kind === 'mgmt' ? 'mgmt' : 'up');
  return (
    <>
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

      {state.flows.map((flow, i) => (
        <polyline key={i} className={`trace trace-${flow.tone || 'traffic'}`}
          points={flow.path.map(id => `${scene.nodes[id].x},${scene.nodes[id].y}`).join(' ')} />
      ))}
      {!still && <Packets scene={scene} flows={state.flows} />}

      {Object.entries(scene.nodes).map(([id, n]) => {
        const w = nodeWidth(n);
        const device = n.kind === 'switch' || n.kind === 'router';
        const h = device ? 32 : 24;
        return (
          <g key={id} className="rp-node" data-kind={n.kind} data-state={state.nodes[id] || 'idle'}>
            {device && <path className="chassis" d={`M${n.x - w/2} ${n.y - h/2} l5 -5 h${w-10} l5 5Z`} />}
            <rect x={n.x - w / 2} y={n.y - h / 2} width={w} height={h} rx={n.kind === 'host' ? 12 : 3} />
            {device && (
              <g transform={`translate(${n.x - w / 2 + 5} ${n.y + 9})`}>
                <path d="M0 0h4m2 0h4m2 0h4m2 0h4" stroke="#020b1a" strokeWidth="4" />
                <circle cx={w - 12} r="1.65" className="device-led" />
              </g>
            )}
            <text x={n.x} y={n.y + (device ? 0 : 4)} textAnchor="middle">{n.label}</text>
          </g>
        );
      })}
    </>
  );
}

export default function Replay({ scenes, label, initialIndex = 0 }) {
  const [idx, setIdx] = useState(initialIndex);
  const scene = scenes[idx];
  const { rootRef, k, still, controls, paused, replay, seek } = usePlayback(scene.steps, scene.end);
  const gid = `g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const state = applySteps(scene, k);
  const log = [{ who: 'Start', msg: scene.idle, t: 0 }, ...scene.steps];
  const event = log[k];
  const scale = (scene.steps[k - 1] ?? scene.base).scale;

  return (
    <figure data-paused={paused} className="fabric replay" ref={rootRef} aria-label={`${label}: animated walkthrough`}>
      <div className="fabric-bar">
        <span className="fabric-title">{scene.question || scene.title}</span>
        <span className={`pill pill-${state.status.tone}`}><span className="pill-dot" />{state.status.label}</span>
      </div>

      {scenes.length > 1 && (
        <div className="rp-tabs" role="group" aria-label={`${label} scenarios`}>
          {scenes.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={i === idx}
              className="rp-tab"
              onClick={() => { setIdx(i); replay(); }}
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
            <circle cx="10" cy="10" r="0.85" fill="#283e5c" />
          </pattern>
        </defs>

        {scale
          ? <Autoscale frame={scale} still={still} />
          : <Topology scene={scene} state={state} still={still} />}
      </svg>

      <div className={`current-event tone-${event.tone || 'plain'}`}>
        <strong>{event.who}</strong><span>{event.msg}</span>
      </div>
      {controls}
      <details className="event-list" key={scene.id}>
        <summary>Event log</summary>
        {log.map((entry, i) => (
          <button key={entry.t} type="button" onClick={() => seek(i)} aria-current={k === i ? 'step' : undefined}>
            <span>{entry.who}</span>{entry.msg}
          </button>
        ))}
      </details>
      <figcaption className="fabric-cap">
        {scene.question && <strong>{scene.title} · </strong>}{scene.caption}
      </figcaption>
    </figure>
  );
}
