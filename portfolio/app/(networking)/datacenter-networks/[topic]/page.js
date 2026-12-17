import Link from 'next/link';
import { notFound } from 'next/navigation';
import Replay from '../../_components/Replay';
import { bands, conceptLabel, topics } from '../../_data/dcn/course';
import { scenes } from '../../_data/dcn/scenes';
import { labScenes } from '../../_data/dcn/labScenes';
import { labScene } from '../../_data/dcn/labScene';
import { shortLab, topicContent } from '../../_data/dcn/content';

export const dynamicParams = false;
export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.id }));
}
export async function generateMetadata({ params }) {
  const { topic } = await params;
  const t = topics.find((x) => x.id === topic);
  return { title: t ? t.title : 'Concept', description: t?.what };
}

export default async function TopicPage({ params }) {
  const { topic } = await params;
  const i = topics.findIndex((x) => x.id === topic);
  if (i < 0) notFound();
  const t = topics[i];
  const band = bands.find((b) => b.topics.includes(t.id));
  const { labs, fromLectures, readings } = topicContent(t);
  const prev = topics[i - 1];
  const next = topics[i + 1];

  const conceptScenes = t.scenes.map((id) => scenes[id]).filter(Boolean);
  const labPlayers = labs.map((l) => labScene(l, labScenes[l.slug])).filter(Boolean)
    .map((s) => ({ ...s, tab: shortLab(s.tab), group: 'My labs' }));
  const players = labPlayers.length
    ? [...conceptScenes.map((s) => ({ ...s, group: 'How it works' })), ...labPlayers]
    : conceptScenes;

  // Show a handful of lecture notes per sub-concept; the rest sit behind "Show more".
  const visible = fromLectures.length > 1 ? 4 : 6;

  return (
    <article className="page page-wide">
      <header className="page-head">
        <p className="unit-line"><span>U{String(i + 1).padStart(2, '0')}</span>{band?.label}</p>
        <h1>{t.title}</h1>
        <p className="page-lede">{t.what}</p>
      </header>

      <div className="topic-top">
        <div className="topic-player">
          {players.length > 0 && <Replay key={t.id} scenes={players} label={t.title} />}
        </div>
        <div className="topic-side">
          <section className="learned-block" aria-labelledby="learned">
            <h2 id="learned">What I learned</h2>
            <ul className="learned-list">{t.learned.map((l) => <li key={l}>{l}</li>)}</ul>
            <ul className="chips" aria-label="Concepts covered">{t.concepts.map((c) => <li key={c}>{conceptLabel(c)}</li>)}</ul>
          </section>

          {labs.length > 0 && (
            <section className="block block-side" aria-labelledby="labs">
              <h2 id="labs">Related labs</h2>
              <ul className="rows">
                {labs.map((l) => (
                  <li key={l.slug}>
                    <Link href={`/datacenter-networks/labs/${l.slug}`} className="row">
                      <span className="row-key">{shortLab(l.number)}</span>
                      <span className="row-body">
                        <span className="row-title">{l.title}</span>
                        {l.one_liner && <span className="row-text">{l.one_liner}</span>}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      {fromLectures.length > 0 && (
        <section className="block" aria-labelledby="lectures">
          <h2 id="lectures">From the lectures</h2>
          {fromLectures.map((g) => (
            <div key={g.concept} className="notes-group">
              {fromLectures.length > 1 && <h3 className="notes-label">{g.label}</h3>}
              <ul className="notes">{g.chunks.slice(0, visible).map((c) => <Note key={c.title} c={c} />)}</ul>
              {g.chunks.length > visible && (
                <details className="notes-more">
                  <summary>Show {g.chunks.length - visible} more{fromLectures.length > 1 ? ` on ${g.label}` : ''}</summary>
                  <ul className="notes">{g.chunks.slice(visible).map((c) => <Note key={c.title} c={c} />)}</ul>
                </details>
              )}
            </div>
          ))}
        </section>
      )}

      {readings.length > 0 && (
        <section className="block" aria-labelledby="readings">
          <h2 id="readings">Readings</h2>
          <ul className="rows rows-grid">
            {readings.map((r) => (
              <li key={r.id}>
                {r.url
                  ? <a href={r.url} target="_blank" rel="noopener" className="row row-plain"><ReadingBody r={r} out /></a>
                  : <div className="row row-plain"><ReadingBody r={r} /></div>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="pager" aria-label="Concepts">
        {prev
          ? <Link href={`/datacenter-networks/${prev.id}`} className="pager-link"><span>Previous</span>{prev.title}</Link>
          : <Link href="/datacenter-networks" className="pager-link"><span>Back to</span>The course as a flow</Link>}
        {!next && <Link prefetch={false} href="/ai-networking" className="pager-link pager-next"><span>Explore next</span>AI Networking</Link>}
        {next && (
          <Link href={`/datacenter-networks/${next.id}`} className="pager-link pager-next">
            <span>Next</span>{next.title}
            {t.next && <small>{t.next}.</small>}
          </Link>
        )}
      </nav>
    </article>
  );
}

function Note({ c }) {
  return (
    <li className="note">
      <h4>{c.title}</h4>
      {c.body && <p>{c.body}</p>}
    </li>
  );
}

function ReadingBody({ r, out }) {
  return (
    <span className="row-body">
      <span className="row-title">{r.title}{out && <svg className="out" viewBox="0 0 20 20" aria-label="opens in a new tab"><path d="M5 15 15 5M6 5h9v9" /></svg>}</span>
      {r.source && <span className="row-meta">{r.source}</span>}
      {r.line && <span className="row-text">{r.line}</span>}
    </span>
  );
}
