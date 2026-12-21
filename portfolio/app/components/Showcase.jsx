'use client';

import { useRef, useState } from 'react';
import { projects, work } from '../data/profile';
import * as scenarios from '../data/scenes';
import { workScenes } from '../data/workScenes';
import Replay from './Replay';

function Notes({ entry }) {
  return (
    <div className="notes">
      <ul className="bullets">
        {entry.bullets.map(b => <li key={b}>{b}</li>)}
      </ul>
      <p className="stack">{entry.stack.join('  /  ')}</p>
    </div>
  );
}

const outcomes = [
  ['50%', 'less time spent on incident triage'],
  ['30k', 'requests per second at peak'],
  ['7d → <1h', 'billing turnaround'],
];

export function Experience() {
  const [role, select] = useState(0);
  return (
    <>
      <div className="jobs" role="group" aria-label="Select an experience">
        {work.map((w, i) => (
          <button key={w.title} aria-pressed={role === i} onClick={() => select(i)}>
            <span>{w.window}</span>
            <strong>{w.org}</strong>
            <small>{i === 0 ? 'Production Engineer Intern' : w.title}</small>
          </button>
        ))}
      </div>
      {work.map((w, i) => (
        <article hidden={i !== role} key={w.title}>
          <div className="story">
            <div>
              <h3>{w.title}</h3>
              <p className="location">{w.org} · {w.place} · {w.kind}</p>
              <p className="impact"><strong>{outcomes[i][0]}</strong> {outcomes[i][1]}</p>
              <p className="role-intro">{w.lead}</p>
              <Notes entry={w} />
            </div>
            {role === i && <Replay scenes={[workScenes[i]]} label={w.org} />}
          </div>
        </article>
      ))}
    </>
  );
}

// Keep the dataset order independent of the physical order in the rack.
const bays = [
  ['dcn', 'Datacenter networks'],
  ['networkRl', 'Network RL Environment'],
  ['automation', 'Automation & AI'],
  ['aiSdn', 'SDN control loop'],
  ['openflow', 'OpenFlow'],
  ['netman', 'Network management'],
  ['routing', 'Routing & policy'],
  ['proxy', 'Network apps in C/C++'],
];

function Project({ project, active }) {
  const { name, scenes, notes, stack } = project;
  const demos = scenarios[`${scenes}Scenes`];
  const player = useRef(null);
  // Restart even when the chosen note points to the current scenario.
  const [launch, setLaunch] = useState({ index: 0, run: 0 });

  function playNote(index) {
    setLaunch(prev => ({ index, run: prev.run + 1 }));
    player.current.focus({ preventScroll: true });
    player.current.scrollIntoView({ block: 'start' });
  }

  return (
    <article id={`lab-${scenes}`} hidden={!active}>
      <p className="location">{project.course} · {project.window}</p>
      <h3>{name}</h3>
      <p className="summary">{project.summary}</p>
      <div ref={player} className="project-player" tabIndex={-1} role="group" aria-label={`${name} player`}>
        {active && <Replay key={launch.run} scenes={demos} label={name} initialIndex={launch.index} />}
      </div>

      <details className="more">
        <summary>
          <svg className="drawer-icon" viewBox="0 0 32 32" aria-hidden="true">
            {[4, 18].map(y => (
              <g key={y} transform={`translate(1 ${y})`}>
                <rect width="30" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
                <path d="M5 5h11" stroke="currentColor" strokeWidth="2" />
                <circle cx="24" cy="5" r="2" />
              </g>
            ))}
          </svg>
          <span className="drawer-label">
            Engineering details &amp; tools
            <small>{notes.length} notes · {stack.length} tools &amp; technologies</small>
          </span>
          <span className="vents" aria-hidden="true" />
          <svg className="drawer-toggle" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" fill="none" />
          </svg>
        </summary>

        <div className="drawer-body">
          <ul className="engineering-notes">
            {notes.map(({ topic, demo, body }) => {
              const index = demos.findIndex(scene => scene.id === demo);
              return (
                <li key={topic}>
                  <div className="note-heading">
                    <h4>{topic}</h4>
                    {index >= 0 && (
                      <button type="button" onClick={() => playNote(index)}
                        aria-label={`Play ${demos[index].tab} scenario`}>
                        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1v10l9-5z" fill="currentColor" /></svg>
                        Play scenario
                      </button>
                    )}
                  </div>
                  <p>{body}</p>
                </li>
              );
            })}
          </ul>
          <div className="tool-bank">
            <h4>Tools &amp; technologies</h4>
            <ul>{stack.map(tool => <li key={tool}>{tool}</li>)}</ul>
          </div>
        </div>
      </details>
      {project.repository && <a className="repo" href={project.repository}>View on GitHub ↗</a>}
    </article>
  );
}

export function Lab() {
  const [selected, select] = useState(bays[0][0]);
  return (
    <div className="lab">
      <div className="rack" role="group" aria-label="Choose a project">
        <div className="rail" aria-hidden="true"><i />Lab rack<i /></div>
        {bays.map(([id, title], i) => (
          <button key={id} aria-pressed={id === selected} aria-controls={`lab-${id}`}
            onClick={() => select(id)}>
            <span className="unit" aria-hidden="true">{String(bays.length - i).padStart(2,'0')}</span>
            <span className="rack-title">{title}</span>
            <span className="ports" aria-hidden="true"><i /><i /><i /><i /></span>
          </button>
        ))}
        <div className="rail" aria-hidden="true"><i /><span className="vents" /><i /></div>
      </div>
      {projects.map(p => <Project key={p.scenes} project={p} active={p.scenes === selected} />)}
    </div>
  );
}
