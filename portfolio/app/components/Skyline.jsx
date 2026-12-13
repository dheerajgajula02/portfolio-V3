'use client';

import { useEffect, useState } from 'react';

const timeInBoulder = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Denver', hour: 'numeric', minute: '2-digit',
});

export default function Skyline() {
  const [paused, setPaused] = useState(false);
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => setTime(timeInBoulder.format(new Date()));
    tick();
    const timer = setInterval(tick, 10000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <div className="panorama" aria-hidden="true" data-paused={paused}>
        <svg viewBox="0 0 640 320" preserveAspectRatio="none">
          {/* Reflections and port indicators follow the rack perspective. */}
          <path className="fiber" d="M516 319 460 242H348L292 319" />
          <path className="fiber return" d="M284 0 345 82H462L524 0" />
          {[[471, 124, 6], [481, 100, 7], [497, 88, 8], [521, 62, 10], [553, 54, 13], [605, 48, 18], [331, 119, 6], [313, 98, 8]].map(([x, y, pitch], i) => (
            <g key={x}>
              {Array.from({ length: 10 }, (_, j) => (
                <rect key={j} x={x} y={y + j * pitch} width={pitch > 9 ? 2.5 : 1.5} height="1.2"
                  className="port-light" style={{ animationDelay: `-${(j * 371 + i * 613) % 3700}ms` }} />
              ))}
            </g>
          ))}
        </svg>
      </div>
      <div className="wrap scene-tools">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.7" />
        </svg>
        Boulder, CO {time && <span> · {time}</span>}
        <button type="button" onClick={() => setPaused(!paused)}
          aria-label={paused ? 'Play datacenter animation' : 'Pause datacenter animation'}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path fill="currentColor" d={paused ? 'M5 3v14l11-7z' : 'M5 4h3v12H5zM12 4h3v12h-3z'} />
          </svg>
        </button>
      </div>
    </>
  );
}
