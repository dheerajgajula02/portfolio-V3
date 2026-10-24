import { traits } from '../data/profile';

// The divider between two sections, drawn as a control link: a dashed wire
// with a packet in transit, and a node carrying a trait. Each hop follows the
// section that backs its claim, so scrolling the page walks the route.
export default function Hop({ id, n, of }) {
  const t = traits[id];
  return (
    <div className="hop" role="note" aria-label={`${t.claim}. ${t.note}`}>
      <div className="hop-wire" aria-hidden="true"><span className="hop-pkt" /></div>
      <p className="hop-node" aria-hidden="true">
        <span className="hop-n">hop {n}/{of}</span>
        <span className="hop-claim">{t.claim}</span>
      </p>
      <p className="hop-note" aria-hidden="true">{t.note}</p>
    </div>
  );
}
