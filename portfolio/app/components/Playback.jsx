'use client';

import { useEffect, useRef, useState } from 'react';

// One clock for the diagrams and logs. A manual seek stops on that event
// so that a reader can inspect a route or read a longer log entry.
export function usePlayback(steps, end) {
  const rootRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const [k, setK] = useState(0);
  const playing = visible && !paused && !still;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setStill(media.matches);
      if (media.matches) setK(steps.length);
    };
    update();
    const io = new IntersectionObserver(([entry]) => {
      setVisible(entry.intersectionRatio >= 0.15);
    }, { threshold: 0.15 });
    io.observe(rootRef.current);
    media.addEventListener('change', update);
    return () => {
      io.disconnect();
      media.removeEventListener('change', update);
    };
  }, [steps]);

  useEffect(() => {
    const svg = rootRef.current.querySelector('.fabric-svg');
    if (playing) svg.unpauseAnimations?.();
    else svg.pauseAnimations?.();
    if (!playing) return;
    // Give each caption time to be read, including in the faster lab replays.
    const delay = Math.max(2200, (steps[k]?.t ?? end) - (steps[k - 1]?.t ?? 0));
    const timer = setTimeout(() => setK(k === steps.length ? 0 : k + 1), delay);
    return () => clearTimeout(timer);
  }, [playing, k, steps, end]);

  function seek(next) {
    setPaused(true);
    setK(next);
  }
  function replay() {
    setK(0);
    setPaused(false);
  }

  const controls = (
    <div className="timeline">
      {!still && (
        <button type="button" onClick={() => setPaused(!paused)}>{paused ? 'Play' : 'Pause'}</button>
      )}
      <button className="jog" type="button" disabled={!k} onClick={() => seek(k - 1)} aria-label="Previous event">‹</button>
      <input aria-label="Walkthrough step" type="range" min="0" max={steps.length}
        value={k} onChange={e => seek(Number(e.target.value))} />
      <button className="jog" type="button" disabled={k === steps.length} onClick={() => seek(k + 1)} aria-label="Next event">›</button>
      <span>{k}/{steps.length}</span>
      <button type="button" onClick={still ? () => seek(0) : replay}>{still ? 'Reset' : 'Replay'}</button>
    </div>
  );
  return { rootRef, k, still, controls, paused: !playing, replay, seek };
}
