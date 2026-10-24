'use client';

import { useState } from 'react';
import { stages } from '../data/profile';

const C = 200;
const R = 148;
const pos = (i) => {
  const a = (-90 + i * (360 / stages.length)) * (Math.PI / 180);
  return { x: C + R * Math.cos(a), y: C + R * Math.sin(a) };
};

export default function Loop() {
  const [active, setActive] = useState(stages[0].id);
  const idx = stages.findIndex((s) => s.id === active);
  const stage = stages[idx];

  const select = (i) => {
    const next = stages[(i + stages.length) % stages.length];
    setActive(next.id);
    return next;
  };
  const onKey = (e, i) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = select(i + step);
    e.currentTarget.parentElement.querySelector(`[data-id="${next.id}"]`)?.focus();
  };

  return (
    <div className="loop">
      <div className="loop-nav">
        {/* ring on wide screens */}
        <svg className="ring" viewBox="0 0 400 400" aria-hidden="true">
          <circle cx={C} cy={C} r={R} className="ring-track" />
          <path id="ring-path" d={`M${C},${C - R} a${R},${R} 0 1,1 -0.01,0`} fill="none" />
          <circle r="4" className="ring-dot">
            <animateMotion dur="9s" repeatCount="indefinite" rotate="auto">
              <mpath href="#ring-path" />
            </animateMotion>
          </circle>
          <text x={C} y={C - 6} textAnchor="middle" className="ring-center">intent → incident</text>
          <text x={C} y={C + 16} textAnchor="middle" className="ring-center ring-center-2">→ better intent</text>
        </svg>

        <div className="loop-tabs" role="tablist" aria-label="Stages of the loop">
          {stages.map((s, i) => {
            const p = pos(i);
            return (
              <button
                key={s.id}
                data-id={s.id}
                role="tab"
                id={`stage-${s.id}`}
                aria-selected={s.id === active}
                aria-controls="stage-panel"
                tabIndex={s.id === active ? 0 : -1}
                className="stage"
                data-active={s.id === active || undefined}
                style={{ '--x': `${(p.x / 400) * 100}%`, '--y': `${(p.y / 400) * 100}%` }}
                onClick={() => setActive(s.id)}
                onKeyDown={(e) => onKey(e, i)}
              >
                <span className="stage-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="stage-name">{s.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="loop-panel" role="tabpanel" id="stage-panel" aria-labelledby={`stage-${stage.id}`} key={stage.id}>
        <p className="kicker">{String(idx + 1).padStart(2, '0')} · {stage.where}</p>
        <h3 className="loop-title">{stage.verb}</h3>
        <p className="loop-detail">{stage.detail}</p>
        <div className="code">
          <div className="code-bar">
            <span className="code-dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="code-file">{stage.file}</span>
          </div>
          <pre><code>{stage.code}</code></pre>
        </div>
        <div className="loop-step">
          <button type="button" onClick={() => select(idx - 1)} aria-label="Previous stage">←</button>
          <button type="button" onClick={() => select(idx + 1)} aria-label="Next stage">Next: {stages[(idx + 1) % stages.length].name} →</button>
        </div>
      </div>
    </div>
  );
}
