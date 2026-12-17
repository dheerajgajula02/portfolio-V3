'use client';

import { useId, useState } from 'react';
import { usePlayback } from './Playback';
import Queues from './Queues';

// Plays a scene: a topology (or a queue view), a status pill, packets moving
// along flows, badges on devices, marks on ports, and an event log.
// Built on the same engine as the replays on dheerajgajula.com.
// A scene lives in a 520 × 300 viewBox. Steps are cumulative.

const PX_PER_S = 110;
const DEVICES = new Set(['switch', 'router', 'lb']);

const nodeWidth = (n) => n.w ?? Math.max(n.kind === 'host' ? 38 : 46, n.label.length * 6.9 + 20);

function applySteps(scene, k) {
  const b = scene.base || {};
  const s = {
    status: b.status || { label: 'Steady', tone: 'up' },
    flows: b.flows || [],
    links: { ...(b.links || {}) },
    nodes: { ...(b.nodes || {}) },
    badges: { ...(b.badges || {}) },
    marks: b.marks || [],
    frame: b.frame,
  };
  for (const st of scene.steps.slice(0, k)) {
    if (st.status) s.status = st.status;
    if (st.flows) s.flows = st.flows;
    if (st.links) Object.assign(s.links, st.links);
    if (st.nodes) Object.assign(s.nodes, st.nodes);
    if (st.badges) Object.assign(s.badges, st.badges);
    if (st.marks) s.marks = st.marks;
    if (st.frame) s.frame = { ...s.frame, ...st.frame };
  }
  return s;
}

function Packets({ scene, flows }) {
  return flows.map((f, i) => {
    const pts = f.path.map((id) => scene.nodes[id]);
    let len = 0;
    for (let j = 1; j < pts.length; j++) len += Math.hypot(pts[j].x - pts[j - 1].x, pts[j].y - pts[j - 1].y);
    const ms = Math.max(600, Math.round(1000 * len / (PX_PER_S * (f.speed || 1))));
    const n = f.n ?? 2;
    const d = `M${pts.map((p) => `${p.x},${p.y}`).join(' L')}`;
    return (
      <g key={`${f.path.join('-')}-${f.tone}-${i}`}>
        {Array.from({ length: n }, (_, j) => {
          const motion = (
            <animateMotion dur={`${ms}ms`} begin={`${-Math.round(j * ms / n) - i * 170}ms`}
              repeatCount="indefinite" path={d} rotate={f.shape === 'frame' ? 'auto' : undefined} />
          );
          return f.shape === 'frame'
            ? <rect key={j} x="-8" y="-4" width="16" height="8" rx="2" className={`rp-pkt rp-pkt-${f.tone || 'traffic'}`}>{motion}</rect>
            : <circle key={j} r={f.r || 3.2} className={`rp-pkt rp-pkt-${f.tone || 'traffic'}`}>{motion}</circle>;
        })}
      </g>
    );
  });
}

function Topology({ scene, state, still }) {
  const linkState = (a, b, kind) =>
    state.links[`${a}|${b}`] ?? state.links[`${b}|${a}`] ?? (kind === 'mgmt' ? 'mgmt' : 'up');
  return (
    <>
      {(scene.groups || []).map((g) => (
        <g key={g.label} className="rp-group" data-tone={g.tone || 'plain'}>
          <rect x={g.x} y={g.y} width={g.w} height={g.h} rx="10" />
          <text x={g.x + 10} y={g.y + 15}>{g.label}</text>
        </g>
      ))}

      {scene.links.map(([a, b, kind = 'data', label]) => {
        const A = scene.nodes[a];
        const B = scene.nodes[b];
        return (
          <g key={`${a}|${b}`}>
            <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} className="rp-link"
              data-kind={kind} data-state={linkState(a, b, kind)} />
            {label && (
              <text className="rp-link-label" x={(A.x + B.x) / 2 + (scene.labelDx ?? 0)} y={(A.y + B.y) / 2 - 5}
                textAnchor="middle">{label}</text>
            )}
          </g>
        );
      })}

      {state.flows.map((flow, i) => (
        <polyline key={i} className={`trace trace-${flow.tone || 'traffic'}`}
          points={flow.path.map((id) => `${scene.nodes[id].x},${scene.nodes[id].y}`).join(' ')} />
      ))}
      {!still && <Packets scene={scene} flows={state.flows} />}

      {state.marks.map((m, i) => {
        const A = scene.nodes[m.near];
        const B = scene.nodes[m.to];
        const f = m.at ?? 0.3;
        const x = A.x + (B.x - A.x) * f;
        const y = A.y + (B.y - A.y) * f;
        const w = m.text.length * 6.6 + 10;
        return (
          <g key={`${m.near}-${m.to}-${i}`} className="rp-mark" data-tone={m.tone || 'plain'}>
            <rect x={x - w / 2} y={y - 8} width={w} height="16" rx="4" />
            <text x={x} y={y + 3.5} textAnchor="middle">{m.text}</text>
          </g>
        );
      })}

      {Object.entries(scene.nodes).map(([id, n]) => {
        const w = nodeWidth(n);
        const device = DEVICES.has(n.kind);
        const h = device ? 32 : 24;
        const badge = state.badges[id];
        const b = typeof badge === 'string' ? { text: badge } : badge;
        return (
          <g key={id} className="rp-node" data-kind={n.kind} data-state={state.nodes[id] || 'idle'}>
            {device && <path className="chassis" d={`M${n.x - w / 2} ${n.y - h / 2} l5 -5 h${w - 10} l5 5Z`} />}
            <rect x={n.x - w / 2} y={n.y - h / 2} width={w} height={h}
              rx={n.kind === 'host' || n.kind === 'client' ? 12 : 3} />
            {device && (
              <g transform={`translate(${n.x - w / 2 + 5} ${n.y + 9})`}>
                <path d="M0 0h4m2 0h4m2 0h4m2 0h4" stroke="#020b1a" strokeWidth="4" />
                <circle cx={w - 12} r="1.65" className="device-led" />
              </g>
            )}
            <text x={n.x} y={n.y + (device ? 0 : 4)} textAnchor="middle">{n.label}</text>
            {b && (
              <g className="rp-badge" data-tone={b.tone || 'plain'}>
                <rect x={n.x - (b.text.length * 6.2 + 12) / 2} y={n.y + (n.badgeBelow ? h / 2 + 4 : -h / 2 - 22)}
                  width={b.text.length * 6.2 + 12} height="16" rx="8" />
                <text x={n.x} y={n.y + (n.badgeBelow ? h / 2 + 15.5 : -h / 2 - 10.5)} textAnchor="middle">{b.text}</text>
              </g>
            )}
          </g>
        );
      })}
    </>
  );
}

// Consecutive scenes that share a group label become one row of tabs.
function groupRuns(scenes) {
  const runs = [];
  scenes.forEach((s, i) => {
    const last = runs[runs.length - 1];
    if (last && last.group === s.group) last.items.push(s);
    else runs.push({ group: s.group, start: i, items: [s] });
  });
  return runs;
}

export default function Replay({ scenes, label, initialIndex = 0, showLog = true }) {
  const [idx, setIdx] = useState(initialIndex);
  const scene = scenes[idx];
  const { rootRef, k, still, controls, paused, replay, seek } = usePlayback(scene.steps, scene.end);
  const gid = `g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const state = applySteps(scene, k);
  const log = [{ who: 'Start', msg: scene.idle, t: 0 }, ...scene.steps];
  const event = log[k];

  return (
    <figure data-paused={paused} className="fabric replay" ref={rootRef} aria-label={`${label}: animated walkthrough`}>
      <div className="fabric-bar">
        <span className="fabric-title">{scene.question || scene.title}</span>
        <span className={`pill pill-${state.status.tone}`}><span className="pill-dot" />{state.status.label}</span>
      </div>

      {scenes.length > 1 && (
        <div className="rp-tabs" role="group" aria-label={`${label} scenarios`}>
          {groupRuns(scenes).map((run) => (
            <div key={run.start} className="rp-tab-row">
              {run.group && <span className="rp-tab-group">{run.group}</span>}
              {run.items.map((s, j) => {
                const i = run.start + j;
                return (
                  <button key={s.id} type="button" aria-pressed={i === idx} className="rp-tab"
                    onClick={() => { setIdx(i); replay(); }}>
                    {s.tab}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}

      <svg className="fabric-svg" viewBox="0 0 520 300" aria-hidden="true">
        <defs>
          <pattern id={gid} width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="0.85" fill="#283e5c" />
          </pattern>
        </defs>
        <rect width="520" height="300" fill={`url(#${gid})`} />
        {scene.view === 'queues'
          ? <Queues frame={state.frame} still={still} />
          : <Topology scene={scene} state={state} still={still} />}
      </svg>

      <div className={`current-event tone-${event.tone || 'plain'}`}>
        <strong>{event.who}</strong><span>{event.msg}</span>
      </div>
      {controls}
      {showLog && (
        <details className="event-list" key={scene.id}>
          <summary>Event log</summary>
          {log.map((entry, i) => (
            <button key={`${entry.t}-${i}`} type="button" onClick={() => seek(i)} aria-current={k === i ? 'step' : undefined}>
              <span>{entry.who}</span>{entry.msg}
            </button>
          ))}
        </details>
      )}
      {scene.caption && (
        <figcaption className="fabric-cap">
          {scene.question && <strong>{scene.title}. </strong>}{scene.caption}
        </figcaption>
      )}
    </figure>
  );
}
