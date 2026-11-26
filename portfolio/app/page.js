import Fabric from './components/Fabric';
import Loop from './components/Loop';
import Replay from './components/Replay';
import * as scenes from './data/scenes';
import Hop from './components/Hop';
import {
  profile, numbers, work, projects, earlier, roles, recognition, toolbox, education,
} from './data/profile';

function Section({ id, n, label, title, intro, children }) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-title`}>
      <header className="section-head">
        <p className="kicker"><span className="kicker-n">{n}</span>{label}</p>
        <h2 id={`${id}-title`} className="section-title">{title}</h2>
        {intro && <p className="section-intro">{intro}</p>}
      </header>
      {children}
    </section>
  );
}

function Chips({ items, label = 'Tools' }) {
  return (
    <ul className="chips" aria-label={label}>
      {items.map((t) => <li key={t}>{t}</li>)}
    </ul>
  );
}

export default function Page() {
  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <a href="#top" className="mark" aria-label="Dheeraj Gajula, back to top">
            <svg viewBox="0 0 20 20" aria-hidden="true" className="mark-icon">
              <circle cx="4" cy="4" r="2.5" /><circle cx="16" cy="4" r="2.5" />
              <circle cx="10" cy="16" r="2.5" />
              <path d="M4 4L10 16M16 4L10 16M4 4H16" />
            </svg>
            dheeraj gajula
          </a>
          <nav aria-label="Sections">
            <a href="#loop">How I work</a>
            <a href="#work">Experience</a>
            <a href="#projects">Projects</a>
            <a href="#contact">Contact</a>
          </nav>
          <a className="btn btn-small" href={profile.links.resume} target="_blank" rel="noopener">Résumé</a>
        </div>
      </header>

      <main id="main">
        <section id="top" className="hero" aria-labelledby="hero-title">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="kicker"><span className="pill pill-up"><span className="pill-dot" />Open to network & infra roles</span></p>
              <h1 id="hero-title" className="hero-title">
                I build networks that <span className="hl-traffic">automate themselves</span> and
                agents that <span className="hl-agent">debug them</span>.
              </h1>
              <p className="hero-lede">
                Dheeraj Gajula, network engineer. Production Engineer intern on Meta’s network team,
                Software Engineer at Versa Networks before that, and finishing an M.S. in Network
                Engineering at CU Boulder.
              </p>
              <div className="hero-actions">
                <a className="btn" href={`mailto:${profile.email}`}>Get in touch</a>
                <a className="btn btn-ghost" href="#loop">How I work</a>
              </div>
            </div>
            <Fabric />
          </div>

          <div className="wrap">
            <dl className="numbers">
              {numbers.map((m) => (
                <div key={m.label} className="number">
                  <dt>{m.label}<span>{m.where}</span></dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <div className="wrap">
          <Hop id="deliver" n={1} of={5} />
          <Section
            id="loop"
            n="01"
            label="How I work"
            title="The loop: design, automate, observe, diagnose."
            intro="Most of what I build sits somewhere on this loop. A network gets designed, turned into code, tested, deployed and measured, and when something breaks, agents help work out why. Pick a stage to see what that work looks like."
          >
            <Loop />
          </Section>

          <Hop id="evidence" n={2} of={5} />
          <Section id="work" n="02" label="Experience" title="Where I’ve shipped.">
            <ol className="work">
              {work.map((w) => (
                <li key={w.title + w.org} className="role">
                  <div className="role-meta">
                    <p className="role-window">{w.window}</p>
                    <p className="role-place">{w.place} · {w.kind}</p>
                  </div>
                  <div className="role-body">
                    <h3 className="role-title">
                      {w.org}<span className="vh">, </span>
                      <span className="role-job">{w.title}</span>
                    </h3>
                    <p className="role-lead">{w.lead}</p>
                    <ul className="bullets">
                      {w.bullets.map((b) => <li key={b}>{b}</li>)}
                    </ul>
                    <Chips items={w.stack} label="Stack" />
                  </div>
                </li>
              ))}
            </ol>
          </Section>

          <Hop id="hard" n={3} of={5} />
          <Section id="projects" n="03" label="Projects" title="Labs I built, then broke on purpose.">
            <div className="projects">
              {projects.map((p) => (
                <article key={p.name} className="proj">
                  <div className="proj-text">
                    <p className="project-window">{p.window} · {p.course}</p>
                    <h3 className="project-name">{p.name}</h3>
                    <p className="project-summary">{p.summary}</p>
                    <ul className="bullets bullets-tight">
                      {p.bullets.map((b) => <li key={b}>{b}</li>)}
                    </ul>
                    <Chips items={p.stack} />
                    {p.repository && (
                      <p className="project-repo">
                        <a href={p.repository}>GitHub repository</a>
                      </p>
                    )}
                  </div>
                  <div className="proj-viz">
                    <Replay scenes={scenes[`${p.scenes}Scenes`]} label={p.name} />
                  </div>
                </article>
              ))}
            </div>

            <div className="before" id="before">
              <div className="before-head">
                <h3 className="sub-title">Before networking</h3>
                <p className="muted">
                  I started in machine learning: research internships, a published paper, a national
                  hackathon win. That’s why building agents came naturally later.
                </p>
              </div>
              <ul className="ledger">
                {earlier.map((e) => (
                  <li key={e.name}>
                    <span className="ledger-year">{e.year}</span>
                    <span><strong>{e.name}</strong> {e.note}</span>
                  </li>
                ))}
                {roles.map((r) => (
                  <li key={r.org}>
                    <span className="ledger-year">{r.year}</span>
                    <span><strong>{r.org}</strong> <span className="muted">{r.title}.</span> {r.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Section>

          <Hop id="learn" n={4} of={5} />
          <Section id="toolbox" n="04" label="Toolbox & training" title="What I reach for.">
            <div className="split">
              <dl className="toolbox">
                {toolbox.map((g) => (
                  <div key={g.group} className="tool-row">
                    <dt>{g.group}</dt>
                    <dd><Chips items={g.items} label={g.group} /></dd>
                  </div>
                ))}
              </dl>
              <div className="side">
                {education.map((e) => (
                  <div key={e.school} className="edu">
                    <p className="kicker">{e.window} · GPA {e.gpa}</p>
                    <h3 className="edu-degree">{e.degree}</h3>
                    <p className="edu-school">{e.school}</p>
                    <p className="edu-courses">{e.courses}</p>
                  </div>
                ))}
                <ul className="recognition" aria-label="Recognition">
                  {recognition.map((r) => (
                    <li key={r.of}>
                      <span className="rec-what">{r.what}</span>
                      <span className="rec-of">{r.of}</span>
                      <span className="rec-year">{r.year}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Section>
          <Hop id="curious" n={5} of={5} />
        </div>

        <section id="contact" className="contact" aria-labelledby="contact-title">
          <div className="wrap">
            <p className="kicker"><span className="kicker-n">05</span>Contact</p>
            <h2 id="contact-title" className="contact-title">
              Working on networks, infrastructure or agents for ops? Let’s talk.
            </h2>
            <a className="contact-email" href={`mailto:${profile.email}`}>{profile.email}</a>
            <ul className="contact-links">
              <li><a href={profile.links.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a></li>
              <li><a href={profile.links.github} target="_blank" rel="noopener">GitHub ↗</a></li>
              <li><a href={profile.links.resume} target="_blank" rel="noopener">Résumé (PDF) ↗</a></li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <p>© {new Date().getFullYear()} Dheeraj Gajula</p>
          <p>{profile.status}</p>
        </div>
      </footer>
    </>
  );
}
