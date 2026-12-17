'use client';

import { useState } from 'react';

// Decimal units throughout. 1 Gb/s sustained for 1 µs transfers 125 bytes.
const models = {
  incast: {
    title:'How fast does the queue fill?',
    controls:[['100G senders',1,16,4],['Burst length (µs)',1,100,10]],
    result:(count,time) => [((count-1)*100*time/8).toLocaleString('en-US')+' KB queued',
      'Excess rate of '+(count-1)*100+' Gb/s × '+time+' µs ÷ 8. Assumes an empty queue, one 100G output and no drops or feedback.'],
  },
  multiplane: {
    title:'Lose a plane',
    controls:[['Unavailable planes',0,8,1]],
    result:lost => [(8-lost)*100+' Gb/s remaining',
      (8-lost)+' of 8 independent links at 100 Gb/s each. This is the raw capacity ceiling before overhead and other bottlenecks.'],
  },
  'switch-silicon': {
    title:'Size a two-tier fabric',
    controls:[['Port speed (Gb/s)',0,3,2,1,[100,200,400,800]]],
    result:speed => {
      const ports = 2*Math.floor(51200/speed/2);
      return [ports+' ports per switch',ports/2+' downlinks and '+ports/2+' uplinks per leaf. With '+ports+' leaves, the model supports '+(ports*ports/2).toLocaleString('en-US')+' endpoints at full bisection bandwidth. Assumes a 51.2 Tb/s budget and ideal breakout.'];
    },
  },
  pfc: {
    title:'Budget pause headroom',
    controls:[['Reaction time (µs)',1,12,2]],
    result:time=>[50*time+' KB arriving','At 400 Gb/s, '+time+' µs of traffic can still arrive before the upstream port stops. Add frame and implementation margins when sizing a real buffer.'],
  },
  collectives: {
    title:'Scale a ring all-reduce',
    controls:[['GPU ranks',2,32,4]],
    result:n=>[(2*(n-1)/n).toFixed(3)+' GB sent per GPU','Two phases × '+(n-1)+' rounds × 1/'+n+' of a 1 GB tensor per round. More ranks shrink each chunk but add synchronization steps.'],
  },
};
export default function Budget({id}) {
  const model = models[id];
  const [values,setValues] = useState(()=>model?.controls.map(c=>c[3]));
  if (!model) return null;
  const [result,explanation] = model.result(...values.map((v,i)=>model.controls[i][5]?.[v] ?? v));
  return <section className="budget">
    <h2>{model.title}</h2>
    {model.controls.map(([label,min,max,,step=1,choices],i)=><label key={label}>
      {label}<b>{choices?.[values[i]] ?? values[i]}</b>
      <input type="range" min={min} max={max} step={step} value={values[i]} aria-valuetext={String(choices?.[values[i]] ?? values[i])}
        onChange={e=>setValues(values.map((v,j)=>i===j ? Number(e.target.value) : v))}/>
    </label>)}
    <output>{result}</output><p>{explanation}</p>
  </section>;
}
