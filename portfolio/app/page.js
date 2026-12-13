import { Experience, Lab } from './components/Showcase';
import Loop from './components/Loop';
import Navigation from './components/Navigation';
import Skyline from './components/Skyline';
import {
  profile, earlier, roles, recognition, toolbox, education,
} from './data/profile';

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
              <p className="availability">Open to network &amp; infrastructure roles</p>
              <h1 id="hero-title">{profile.name}</h1>
              <p className="profession">Network &amp; Infrastructure Engineer</p>
              <p className="hero-lede">
                I build networks that automate themselves and agents that debug them.
                Previously at Meta and Versa Networks. Now pursuing my M.S. in Network Engineering at CU Boulder.
              </p>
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
          <Section id="work" title="Experience" intro="Choose a role to see the systems I worked on and follow a request, an incident or a billing run.">
            <Experience />
          </Section>
        </div>

        <div className="lab-floor">
          <div className="wrap">
            <Section id="projects" title="Network lab" intro="Select a project in the rack, then pick a scenario. Pause on any event to inspect the paths.">
              <Lab />
            </Section>
          </div>
        </div>

        <div className="wrap">
          <Section id="loop" title="How I work" intro="A change starts with a design. Follow it through testing and deployment to see how I catch problems in production.">
            <Loop />
          </Section>

          <Section id="toolbox" title="Skills & education">
            <div className="background">
              <div>
                <h3 className="sub-title">Engineering toolkit</h3>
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
                <h3 className="sub-title">Recognition</h3>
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
            <p className="availability">Open to network &amp; infrastructure roles</p>
            <h2 id="contact-title" className="contact-title">
              Let’s talk networks.
            </h2>
            <p className="contact-copy">I’m interested in datacenter infrastructure, automation and agents for network operations.</p>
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
