'use client';

import { useState } from 'react';

export default function Barrier() {
  const [rate, setRate] = useState(50);
  // Each rank transfers 50 MB = 400 Mb. At 100 Gb/s this takes 4 ms.
  const last = 400 / rate;
  const wait = 3 * (last - 4);
  return (
    <figure className="fabric barrier">
      <div className="fabric-bar">
        <strong className="fabric-title">One training round</strong>
        <span className="barrier-time">{last} ms</span>
      </div>
      <div className="race" key={rate}>
        {[0,1,2,3].map(i => {
          const t = i === 3 ? last : 4;
          return <div className="lane" key={i}>
            <span>GPU {i}</span>
            <div className="track">
              <div className="transfer" style={{width: t/last*100+'%', animationDuration:t*240+'ms'}} />
              {t < last && <div className="waiting">{last-t} ms idle</div>}
            </div>
            <span>{t} ms</span>
          </div>;
        })}
      </div>
      <div className="speed">
        <span>GPU 3 link</span>
        <div role="group" aria-label="GPU 3 link speed">
          {[25,50,100].map(n=><button key={n} aria-pressed={rate===n} onClick={()=>setRate(n)}>{n}G</button>)}
        </div>
      </div>
      <figcaption aria-live="polite">
        <strong>{wait ? wait+' GPU-ms spent waiting' : 'All four GPUs finish together'}</strong>
        <p>{wait ? 'Three GPUs wait '+(last-4)+' ms each for GPU 3 before the next step can start.' : 'Matching the other links removes the wait at the barrier.'}</p>
        <small>Illustration with 50 MB per GPU, three fixed 100 Gb/s links and no compute overlap.</small>
      </figcaption>
    </figure>
  );
}
