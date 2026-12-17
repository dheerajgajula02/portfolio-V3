import Link from 'next/link';
import { notFound } from 'next/navigation';
import Replay from '../../../_components/Replay';
import { conceptLabel, concepts } from '../../../_data/dcn/course';
import { scenes } from '../../../_data/dcn/scenes';
import { labScenes } from '../../../_data/dcn/labScenes';
import { labScene } from '../../../_data/dcn/labScene';
import { labs, getLab, labTopic, shortLab } from '../../../_data/dcn/content';

export const dynamicParams = false;
export function generateStaticParams() {
  return labs.map((l) => ({ slug: l.slug }));
}
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const lab = getLab(slug);
  return { title: lab ? `${shortLab(lab.number)}: ${lab.title}` : 'Lab', description: lab?.one_liner };
}

export default async function LabPage({ params }) {
  const { slug } = await params;
  const lab = getLab(slug);
  if (!lab) notFound();
  const topic = labTopic(lab.slug);
  const topo = labScene(lab, labScenes[lab.slug]);
  // The concept animation that matches this lab's main topic, else the topic's first.
  const concept = [...(lab.concepts || []).map((c) => concepts[c]?.scene), ...(topic?.scenes || [])].map((id) => scenes[id]).find(Boolean);
  const players = [topo && { ...topo, tab: 'My lab' }, concept && { ...concept, tab: `Concept: ${concept.tab}` }].filter(Boolean);

  return (
    <article className="page page-wide">
      <p className="crumbs">
        <Link href="/datacenter-networks">Datacenter Networks</Link>
        {topic && <> / <Link href={`/datacenter-networks/${topic.id}`}>{topic.title}</Link></>}
      </p>
      <header className="page-head">
        <p className="unit-line"><span>{shortLab(lab.number)}</span>{topic?.title}</p>
        <h1>{lab.title}</h1>
        {lab.one_liner && <p className="page-lede">{lab.one_liner}</p>}
        {lab.draft && <p className="draft-note">Summarised from the lab brief. My own write-up for this one is still being added.</p>}
        {lab.equipment?.length > 0 && (
          <ul className="chips" aria-label="Equipment">{lab.equipment.map((e) => <li key={e}>{e}</li>)}</ul>
        )}
      </header>

      <div className="detail-split">
      <div className="detail-aside">
      {players.length > 0 && <Replay key={lab.slug} scenes={players} label={lab.title} />}

      {lab.learned?.length > 0 && (
        <section className="learned-block" aria-labelledby="learned">
          <h2 id="learned">What I learned</h2>
          <ul className="learned-list">{lab.learned.map((l) => <li key={l}>{l}</li>)}</ul>
        </section>
      )}
      </div>
      <div className="detail-main">

      {lab.objective && (
        <section className="block" aria-labelledby="objective">
          <h2 id="objective">Objective</h2>
          <p className="prose">{lab.objective}</p>
        </section>
      )}

      {lab.steps?.length > 0 && (
        <section className="block" aria-labelledby="steps">
          <h2 id="steps">{lab.draft ? 'Lab procedure' : 'What I did'}</h2>
          <ol className="steps">
            {lab.steps.map((s, i) => (
              <li key={i}>
                <h3>{s.title}</h3>
                {s.detail && <p>{s.detail}</p>}
                {s.config && <pre className="code">{s.config}</pre>}
                {s.verify && <pre className="code verify">{s.verify}</pre>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {lab.results?.length > 0 && (
        <section className="block" aria-labelledby="results">
          <h2 id="results">Results</h2>
          <ul className="bullets">{lab.results.map((r) => <li key={r}>{r}</li>)}</ul>
        </section>
      )}
      {lab.challenges?.length > 0 && (
        <section className="block" aria-labelledby="problems">
          <h2 id="problems">Problems I ran into</h2>
          <ul className="bullets">{lab.challenges.map((r) => <li key={r}>{r}</li>)}</ul>
        </section>
      )}
      {(lab.skills?.length > 0 || lab.concepts?.length > 0) && (
        <section className="block" aria-labelledby="skills">
          <h2 id="skills">Skills</h2>
          <ul className="chips">{(lab.skills?.length ? lab.skills : (lab.concepts || []).map(conceptLabel)).map((s) => <li key={s}>{s}</li>)}</ul>
        </section>
      )}

      </div>
      </div>

      {topic && (
        <nav className="pager" aria-label="Back">
          <Link href={`/datacenter-networks/${topic.id}`} className="pager-link"><span>Back to</span>{topic.title}</Link>
        </nav>
      )}
    </article>
  );
}
