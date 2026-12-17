import Budget from "../../_components/Budget";
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { topics } from '../../_data/ai/topics';
import { scenarios } from '../../_data/ai/scenes';
import Replay from '../../_components/Replay';

export const dynamicParams = false;
export function generateStaticParams() {
  return topics.map(t => ({topic: t.id}));
}
async function getTopic(params) {
  const {topic} = await params;
  const t = topics.find(item=>item.id === topic);
  if (!t) notFound();
  return t;
}
export async function generateMetadata({params}) {
  const t = await getTopic(params);
  return {title: t.title+' · AI Networking', description: t.question};
}
export default async function Topic({params}) {
  const t = await getTopic(params);
  const previous = topics[t.n-2], next = topics[t.n];
  return <article className="page page-wide">
    <header className="page-head">
      <p className="unit-line"><span>U{String(t.n).padStart(2,'0')}</span>{t.label}</p>
      <h1>{t.title}</h1>
      <p className="page-lede">{t.question}</p>
    </header>
    <div className="topic-top">
      <div className="topic-player">
        <Replay key={t.id} scenes={scenarios[t.id]} label={t.title}/>
        <p className="model-note">Illustrative packet walkthrough · Step through the event log to inspect each change.</p>
      </div>
      <div className="topic-side">
        <section className="learned-block">
          <h2>What I learned</h2>
          <ul className="learned-list"><li>{t.learned}</li></ul>
        </section>
        <section className="block block-side">
          <h2>How it works</h2>
          <p className="prose">{t.example}</p>
          <Budget key={t.id} id={t.id}/>
        </section>
      </div>
    </div>
    {t.notes.length > 0 && <section className="block"><h2>Technical notes</h2>
      <div className="ai-notes">{t.notes.map(note=><div className="note" key={note.title}>
        <h3>{note.title}</h3><p>{note.body}</p>
        {note.url && <a className="source-note" href={note.url} target="_blank" rel="noopener noreferrer">{note.src} ↗</a>}
      </div>)}</div>
    </section>}
    <section className="block">
      <h2>Reading and talks</h2>
      <ul className="rows rows-grid">{t.readings.map(r=><li key={r.url}>
        <a href={r.url} rel="noopener noreferrer" target="_blank" className="row row-plain">
          <span className="row-title">{r.title} ↗</span>
        </a></li>)}</ul>
    </section>
    <nav className="pager" aria-label="More concepts">
      <Link className="pager-link" href={previous ? '/ai-networking/'+previous.id : '/ai-networking'}><span>Previous</span>{previous?.title || 'AI Networking'}</Link>
      <Link className="pager-link pager-next" href={next ? '/ai-networking/'+next.id : '/ai-networking'}><span>{next ? 'Next' : 'Back to'}</span>{next?.title || 'AI Networking'}</Link>
    </nav>
  </article>;
}
