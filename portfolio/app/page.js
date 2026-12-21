import Link from 'next/link';
import { collections } from './data/collections';
import { Experience, Lab } from './components/Showcase';
import Loop from './components/Loop';
import Navigation from './components/Navigation';
import Skyline from './components/Skyline';
import {
  profile, earlier, roles, recognition, toolbox, education,
} from './data/profile';

const useCollectionGrid = collections.length > 2;

function CollectionIcon({ icon }) {
  return (
    <svg className="collection-icon" viewBox="0 0 36 30" aria-hidden="true">
      {icon === 'multipath' ? (
        <>
          <path d="M5 15 17 4h2l12 11-12 11h-2L5 15h26" />
          <path className="stations" d="M1 11h8v8H1zM27 11h8v8h-8zM15 1h6v6h-6zM15 12h6v6h-6zM15 23h6v6h-6z" />
        </>
      ) : icon === 'fabric' ? (
        <>
          <path d="M9 6 4 24 27 6 18 24 9 6 32 24 27 6" />
          <path className="stations" d="M3 3h12v6H3zM21 3h12v6H21zM0 21h8v6H0zM14 21h8v6h-8zM28 21h8v6h-8z" />
        </>
      ) : (
        <path d="M2 4h12l4 4h16v19H2zM2 12h32" />
      )}
    </svg>
  );
}

function CollectionLink({ item }) {
  return (
    <Link className="collection-link" data-icon={item.icon} href={item.href}>
      <CollectionIcon icon={item.icon} />
      <span>
        <span className="collection-title">
          <span>{item.title}</span>
          <svg viewBox="0 0 18 14" aria-hidden="true" shapeRendering="crispEdges">
            <path d="M8 0h2v2H8zM10 2h2v2h-2zM12 4h2v2h-2zM0 6h16v2H0zM12 8h2v2h-2zM10 10h2v2h-2zM8 12h2v2H8z" />
          </svg>
        </span>
        <small>{item.summary}</small>
      </span>
    </Link>
  );
}

function NetworkingLinks() {
  return (
    <nav className={useCollectionGrid ? 'collection-grid' : 'hero-networks'} aria-labelledby="learning-title">
      <h2 id="learning-title">Things I’ve been learning</h2>
      {collections.map(item => <CollectionLink key={item.href} item={item} />)}
    </nav>
  );
}

function Section({ id, title, intro, children }) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-title`}>
      <header className="section-head">
        <h2 id={`${id}-title`} className="section-title">{title}</h2>
        {intro && <p className="section-intro">{intro}</p>}
      </header>
      {children}
    </section>
  );
}

export default function Page() {
  return (
    <>
      <Navigation />
      <main id="main">
        <section id="top" className="hero" aria-labelledby="hero-title">
          <Skyline />
          <div className="wrap hero-content">
            <div className="hero-copy">
              <p className="availability">Looking for AI networking &amp; infrastructure roles</p>
              <h1 id="hero-title">{profile.name}</h1>
              <p className="profession">Network &amp; Infrastructure Engineer</p>
              <p className="hero-lede">
                I started out building services that ran on top of networks. Then I got curious about what was underneath, so I went back to school for it. Now I’m doing my master’s at CU Boulder, and I’ve worked at Meta and Versa Networks.
              </p>
              {!useCollectionGrid && <NetworkingLinks />}
              <div className="hero-actions">
                <a className="btn" href="#projects">View projects
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17m-7-7 7 7 7-7" /></svg>
                </a>
                <a className="social" aria-label="GitHub" title="GitHub" href={profile.links.github} target="_blank" rel="noopener">
                  <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                    <path d="M12 .7A11.6 11.6 0 0 0 8.3 23.3c.6.1.8-.3.8-.6v-2.2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.7.4-1.3.8-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.7.9 1.2 1.9 1.2 3.2 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.6 11.6 0 0 0 12 .7Z"/>
                  </svg>
                </a>
                <a className="social" aria-label="LinkedIn" title="LinkedIn" href={profile.links.linkedin} target="_blank" rel="noopener">
                  <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                    <path fillRule="evenodd" d="M3 1h18a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Zm1.5 8.5v10h3.2v-10ZM6.1 4.4a1.86 1.86 0 1 0 0 3.72 1.86 1.86 0 1 0 0-3.72Zm4 5.1v10h3.2v-5c0-2.9 3.4-3.1 3.4 0v5h3.2v-5.8c0-5.1-4.8-5.4-6.7-2.9V9.5Z"/>
                  </svg>
                </a>
                <a className="social" aria-label="Email Dheeraj" title="Email" href={`mailto:${profile.email}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="mail">
                    <rect x="1.5" y="4" width="21" height="16" rx="3" /><path d="m2 6 10 7 10-7" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </section>

        <div className="wrap">
          {useCollectionGrid && <NetworkingLinks />}
          <Section id="work" title="Experience" intro="Where I’ve worked. Each job has a small animation of something I built there.">
            <Experience />
          </Section>
        </div>

        <div className="lab-floor">
          <div className="wrap">
            <Section id="projects" title="Network lab" intro="Projects from my classes and a hackathon. Pick one from the rack and watch it run. You can pause on any step.">
              <Lab />
            </Section>
          </div>
        </div>

        <div className="wrap">
          <Section id="loop" title="How I work" intro="How I take a change from a design to a running network. The code in each step is an example.">
            <Loop />
          </Section>

          <Section id="toolbox" title="Skills & education">
            <div className="background">
              <div>
                <h3 className="sub-title">Tools I use</h3>
                <dl className="toolbox">
                  {toolbox.map(g => (
                    <div key={g.group}>
                      <dt>{g.group}</dt>
                      <dd>{g.items.join(' · ')}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div>
                <h3 className="sub-title">Education</h3>
                <ol className="schools">
                  {education.map(e => (
                    <li key={e.school}>
                      <p className="location">{e.window} · GPA {e.gpa}</p>
                      <h4>{e.degree}</h4>
                      <p>{e.school}</p>
                      <p className="courses">{e.courses}</p>
                    </li>
                  ))}
                </ol>
                <h3 className="sub-title">Awards &amp; paper</h3>
                <ul className="recognition">
                  {recognition.map(r => (
                    <li key={r.of}>
                      <span>{r.year}</span>
                      <div><strong>{r.what}</strong> · {r.of}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {/* Keep earlier ML work collapsed and static. Reserve walkthroughs for networking,
                infrastructure, and the Meta hackathon's Network RL Environment. */}
            <details className="archive" id="before">
              <summary>
                <span className="archive-art" aria-hidden="true" />
                <span className="archive-label">
                  Before networking
                  <small>Machine learning &amp; research · 2022–24</small>
                </span>
                <span className="archive-count">{earlier.length} projects · {roles.length} roles</span>
                <svg className="drawer-toggle" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" fill="none" />
                </svg>
              </summary>
              <div className="background">
                <div>
                  <h3 className="sub-title">Earlier projects</h3>
                  {earlier.map(e => (
                    <p key={e.name}><strong>{e.name} · {e.year}</strong>{e.note}</p>
                  ))}
                </div>
                <div>
                  <h3 className="sub-title">Research &amp; internships</h3>
                  {roles.map(r => (
                    <p key={r.org}><strong>{r.org} · {r.year}</strong>{r.title}. {r.note}</p>
                  ))}
                </div>
              </div>
            </details>
          </Section>
        </div>

        <section id="contact" className="contact" aria-labelledby="contact-title">
          <div className="wrap">
            <p className="availability">Looking for AI networking &amp; infrastructure roles</p>
            <h2 id="contact-title" className="contact-title">
              Want to talk?
            </h2>
            <p className="contact-copy">I’m looking for work on GPU fabrics, datacenter networks or network automation. If your team does any of that, email me.</p>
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
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}
