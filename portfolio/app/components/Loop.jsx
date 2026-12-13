'use client';

import { useState } from 'react';
import { stages } from '../data/profile';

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
      <div className="patch" role="tablist" aria-label="Engineering workflow">
        {stages.map((s, i) => (
          <button key={s.id} role="tab" data-id={s.id} id={`stage-${s.id}`}
            aria-selected={s.id === active} aria-controls="stage-panel"
            tabIndex={s.id === active ? 0 : -1}
            onClick={() => setActive(s.id)} onKeyDown={e => onKey(e, i)}>
            <span className="socket" aria-hidden="true" />
            {s.name}
          </button>
        ))}
      </div>
      <svg className="patch-lead" viewBox="0 0 600 56" preserveAspectRatio="none" aria-hidden="true">
        <path key={active} pathLength="1"
          d={`M${50 + idx * 100} 0 V9 Q${50 + idx * 100} 30 ${(50 + idx * 100 + 455) / 2} 30 T455 51 V56`} />
      </svg>
      <div className="loop-panel" role="tabpanel" id="stage-panel" aria-labelledby={`stage-${stage.id}`} key={stage.id}>
        <div>
          <p className="location">Step {idx + 1} of {stages.length} · {stage.where}</p>
          <h3>{stage.verb}</h3>
          <p className="summary">{stage.detail}</p>
          <div className="loop-step">
            <button type="button" onClick={() => select(idx - 1)} aria-label="Previous stage">←</button>
            <button type="button" onClick={() => select(idx + 1)}>Next · {stages[(idx + 1) % stages.length].name} →</button>
          </div>
        </div>
        <div className="code">
          <div className="code-bar">{stage.file}<span>Example</span></div>
          <pre tabIndex={0}><code>{stage.code}</code></pre>
        </div>
      </div>
    </div>
  );
}
