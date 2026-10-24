'use client';

import { useEffect, useRef, useState } from 'react';

// A small spine-leaf fabric that plays out one incident: a link degrades,
// agents investigate over MCP, the link is drained and traffic reroutes.
// It is an illustration of the kind of triage built at Meta, not real data.

const SPINES = [
  { id: 'spine-1', x: 160, y: 46 },
  { id: 'spine-2', x: 360, y: 46 },
];
const LEAVES = [
  { id: 'leaf-1', x: 70, y: 168 },
  { id: 'leaf-2', x: 200, y: 168 },
  { id: 'leaf-3', x: 320, y: 168 },
  { id: 'leaf-4', x: 450, y: 168 },
];
const FAULT = 'spine-2|leaf-3';

const LINKS = SPINES.flatMap((s) => LEAVES.map((l) => ({ id: `${s.id}|${l.id}`, s, l })));

const SCRIPT = [
  { t: 2200, phase: 'fault', who: 'monitor', tone: 'down', msg: 'packet loss 3.1% on leaf-3 uplinks' },
  { t: 3300, who: 'orchestrator', msg: 'incident opened · dispatching 3 agents' },
  { t: 4400, who: 'telemetry', tone: 'agent', msg: 'get_interface_counters(spine-2, et3) → CRC errors rising' },
  { t: 5500, who: 'topology', tone: 'agent', msg: 'get_ecmp_paths(leaf-3) → 1 of 2 uplinks affected' },
  { t: 6600, who: 'rca', tone: 'agent', msg: 'root cause: degraded optic, spine-2:et3 ↔ leaf-3' },
  { t: 7800, phase: 'drained', who: 'orchestrator', tone: 'up', msg: 'drain spine-2:et3 · traffic shifts to spine-1' },
  { t: 9000, phase: 'resolved', who: 'orchestrator', tone: 'up', msg: 'loss 0.0% · RCA report filed for on-call' },
];
const LOOP_MS = 14500;

const STATUS = {
  ok: { label: 'Healthy', tone: 'up' },
  fault: { label: 'Incident', tone: 'down' },
  drained: { label: 'Mitigating', tone: 'warn' },
  resolved: { label: 'Resolved', tone: 'up' },
};

export default function Fabric() {
  const [phase, setPhase] = useState('ok');
  const [log, setLog] = useState([]);
  const [run, setRun] = useState(0);
  const [still, setStill] = useState(false);
  const logRef = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setStill(true);
      setPhase('resolved');
      setLog(SCRIPT);
      return;
    }
    setPhase('ok');
    setLog([]);
    const timers = SCRIPT.map((step) =>
      setTimeout(() => {
        if (step.phase) setPhase(step.phase);
        setLog((l) => [...l, step]);
      }, step.t),
    );
    timers.push(setTimeout(() => setRun((r) => r + 1), LOOP_MS));
    return () => timers.forEach(clearTimeout);
  }, [run]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log]);

  const linkState = (id) => {
    if (id !== FAULT || phase === 'ok') return 'up';
    return phase === 'fault' ? 'down' : 'drained';
  };
  const status = STATUS[phase];

  return (
    <figure className="fabric" aria-label="Animated illustration: agents diagnosing a failing link in a spine-leaf network">
      <div className="fabric-bar">
        <span className="fabric-title">dc-fabric-01</span>
        <span className={`pill pill-${status.tone}`}><span className="pill-dot" />{status.label}</span>
        <button type="button" className="fabric-replay" onClick={() => setRun((r) => r + 1)} disabled={still}>
          Replay
        </button>
      </div>

      <svg className="fabric-svg" viewBox="0 0 520 300" role="img" aria-hidden="true">
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" className="grid-line" />
          </pattern>
        </defs>
        <rect width="520" height="300" fill="url(#grid)" />

        {LEAVES.map((l) =>
          [-26, 26].map((dx) => (
            <g key={`${l.id}${dx}`}>
              <line x1={l.x} y1={l.y + 14} x2={l.x + dx} y2={250} className="link link-host" />
              <rect x={l.x + dx - 13} y={250} width="26" height="18" rx="3" className="host" />
              <line x1={l.x + dx - 7} y1={256} x2={l.x + dx + 7} y2={256} className="host-slot" />
              <line x1={l.x + dx - 7} y1={261} x2={l.x + dx + 7} y2={261} className="host-slot" />
            </g>
          )),
        )}

        {LINKS.map(({ id, s, l }) => {
          const st = linkState(id);
          return <line key={id} x1={s.x} y1={s.y + 14} x2={l.x} y2={l.y - 14} className={`link link-${st}`} />;
        })}

        {!still &&
          LINKS.map(({ id, s, l }, i) => {
            const st = linkState(id);
            if (st !== 'up') return null;
            // after the drain, spine-1 ↔ leaf-3 carries the rerouted load
            const heavy = phase !== 'ok' && phase !== 'fault' && id === 'spine-1|leaf-3';
            const up = `M${l.x},${l.y - 14} L${s.x},${s.y + 14}`;
            const down = `M${s.x},${s.y + 14} L${l.x},${l.y - 14}`;
            const dur = 1.7 + (i % 3) * 0.35;
            return (
              <g key={`p-${id}-${phase}`}>
                {[0, 1, heavy ? 2 : null].filter((n) => n !== null).map((n) => (
                  <circle key={n} r="3" className={heavy ? 'packet packet-hot' : 'packet'}>
                    <animateMotion dur={`${dur}s`} begin={`${(i * 0.23 + n * dur * 0.5) % dur}s`} repeatCount="indefinite" path={n % 2 ? down : up} />
                  </circle>
                ))}
              </g>
            );
          })}

        {phase === 'fault' && (
          <g className="fault-mark">
            <circle cx={(SPINES[1].x + LEAVES[2].x) / 2} cy={(SPINES[1].y + LEAVES[2].y) / 2} r="11" />
            <text x={(SPINES[1].x + LEAVES[2].x) / 2} y={(SPINES[1].y + LEAVES[2].y) / 2 + 4} textAnchor="middle">!</text>
          </g>
        )}

        {[...SPINES, ...LEAVES].map((n) => {
          const hot = phase !== 'ok' && (n.id === 'spine-2' || n.id === 'leaf-3');
          return (
            <g key={n.id}>
              <rect x={n.x - 36} y={n.y - 14} width="72" height="28" rx="6" className={`node${hot ? ' node-hot' : ''}`} />
              <text x={n.x} y={n.y + 4} textAnchor="middle" className="node-label">{n.id}</text>
            </g>
          );
        })}
      </svg>

      <div className="fabric-log" ref={logRef} aria-live="polite">
        {log.length === 0 && <p className="log-idle">all links up · 8/8 ECMP paths healthy</p>}
        {log.map((l) => (
          <p key={l.t} className={`log-line log-${l.tone || 'plain'}`}>
            <span className="log-who">{l.who}</span>
            <span className="log-msg">{l.msg}</span>
          </p>
        ))}
      </div>
      <figcaption className="fabric-cap">
        Illustration of the incident triage I built at Meta: agents read telemetry over MCP, find the cause, and act.
      </figcaption>
    </figure>
  );
}
