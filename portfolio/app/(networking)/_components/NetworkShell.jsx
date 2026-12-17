import Link from 'next/link';
import { profile } from '../../data/profile';
import RackNav from './RackNav';
import './networking.css';

export default function NetworkShell({ children, ...rack }) {
  return (
    <div className="networking">
      <div className="shell">
        <RackNav {...rack} />
        <main id="main" className="shell-main">
          <nav className="network-links" aria-label="Portfolio links">
            <Link href="/">← Portfolio</Link>
            <a href={profile.links.resume} target="_blank" rel="noopener">Résumé</a>
            <a href={`mailto:${profile.email}`}>Email Dheeraj</a>
          </nav>
          {children}
        </main>
      </div>
    </div>
  );
}
