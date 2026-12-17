import Link from 'next/link';
import { bands, course, topics } from '../_data/dcn/course';
import { courseCounts, topicContent } from '../_data/dcn/content';

export const metadata = {
  title: `${course.title} (${course.code})`,
  description: course.lede,
};

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export default function DcnOverview() {
  const counts = courseCounts;
  const index = Object.fromEntries(topics.map((t, i) => [t.id, i]));

  return (
    <div className="page page-wide overview">
      <header className="page-head overview-head">
        <h1>{course.title}</h1>
        <p className="page-sub">{course.code} at the {course.school}, part of my {course.program}.</p>
        <p className="page-lede">{course.lede}</p>
        <p className="page-note">
          Explore {topics.length} animated concepts drawn from {counts.lectures} lectures, {counts.labs} labs and projects, and {counts.readings} readings.
        </p>
        <Link className="btn" href={`/datacenter-networks/${topics[0].id}`}>Explore fundamentals</Link>
        <p className="page-note">For GPU fabrics and RDMA, explore <Link prefetch={false} href="/ai-networking">AI Networking</Link>.</p>
      </header>

      <div className="flow" aria-label="The course as a flow">
        {bands.map((b) => (
          <section key={b.label} className="flow-band" aria-labelledby={`band-${index[b.topics[0]]}`}>
            <h2 id={`band-${index[b.topics[0]]}`} className="flow-band-label">{b.label}</h2>
            <ol>
              {b.topics.map((id) => {
                const t = topics[index[id]];
                const n = index[id] + 1;
                const { labs, lectureCount } = topicContent(t);
                const proof = [labs.length && plural(labs.length, 'lab'), lectureCount && `covered in ${plural(lectureCount, 'lecture')}`].filter(Boolean).join(', ');
                return (
                  <li key={id} className="flow-step">
                    <Link href={`/datacenter-networks/${id}`} className="flow-link">
                      <span className="flow-n">U{String(n).padStart(2, '0')}</span>
                      <span className="flow-body">
                        <span className="flow-title">{t.title}</span>
                        <span className="flow-what">{t.what}</span>
                        {proof && <span className="flow-proof">{proof}</span>}
                      </span>
                    </Link>
                    {t.next && <p className="flow-next">{t.next}.</p>}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
