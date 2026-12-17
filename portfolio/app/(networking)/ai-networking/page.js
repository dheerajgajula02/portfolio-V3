import Link from 'next/link';
import Barrier from '../_components/Barrier';
import { bands, topics } from '../_data/ai/topics';

export default function Home() {
  return <div className="page page-wide">
    <div className="ai-intro">
      <header className="page-head">
        <h1>AI Networking</h1>
        <p className="page-sub">Dheeraj Gajula · Network engineering at CU Boulder</p>
        <p className="page-lede">When one transfer slows down, an entire group of GPUs can sit idle. Change the last link’s speed to see the cost, then follow a training job from collective communication down to the switch silicon.</p>
        <div className="jump">
          <Link className="btn" href="/ai-networking/mrc">Explore OpenAI MRC</Link>
          <Link href="/ai-networking/uec">Ultra Ethernet</Link>
        </div>
      </header>
      <Barrier/>
    </div>
    <section className="block">
      <h2>From training to the fabric</h2>
      <p className="prose">Each walkthrough traces one decision or failure. Pause the animation and step through the packets to see what changes.</p>
      <div className="ai-path">
      {bands.map(b=><section className="flow" key={b.label}>
        <h3>{b.label}</h3>
        <ol>{b.units.map(({id,n,title})=><li key={id} className="flow-step">
          <Link className="flow-link" href={'/ai-networking/'+id}>
            <span className="flow-n">U{String(n).padStart(2,'0')}</span>
            <span className="flow-body"><span className="flow-title">{title}</span>
            <span className="flow-what">{topics[n-1].question}</span></span>
          </Link>
        </li>)}</ol>
      </section>)}
      </div>
    </section>
  </div>;
}
