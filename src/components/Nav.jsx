import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { profile } from '../data/profile';
import { caseStudies, labProjects } from '../data/projects';
import Mascot, { NAME } from './mascot/Mascot';
import './Nav.css';

const LINKS = [
  { to: '/work', label: 'Work', count: caseStudies.length + labProjects.length },
  { to: '/work#lab', label: 'Lab' },
  { to: '/about', label: 'About' },
  { to: '/resume', label: 'Resume' },
  { to: '/contact', label: 'Contact' },
];

/* "Lab" is a section of the Work page, so it is only current when the URL
   says so; Work is current everywhere else under /work. */
function useCurrent() {
  const { pathname, hash } = useLocation();
  return (to) => {
    const [path, h] = to.split('#');
    if (h) return pathname === path && hash === `#${h}`;
    if (path === '/work') return pathname.startsWith('/work') && hash !== '#lab';
    return pathname === path;
  };
}

function Links({ className, onPick }) {
  const isCurrent = useCurrent();
  return (
    <nav className={className} aria-label="Primary">
      {LINKS.map((link) => {
        const on = isCurrent(link.to);
        return (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={onPick}
            className={`nav-link ${on ? 'is-active' : ''}`}
            aria-current={on ? 'page' : undefined}
          >
            <i aria-hidden="true" />
            <span>{link.label}</span>
            {link.count ? <em>{link.count}</em> : null}
          </NavLink>
        );
      })}
    </nav>
  );
}

/**
 * The rail. On a wide screen it is a fixed left column: 3606 as the mark,
 * the pages, and the contact line that used to be the footer. Below 1024px it
 * folds into a top bar and a full-screen sheet.
 */
export default function Nav() {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <aside className="rail">
        <Link to="/" className="rail-brand" aria-label={`${profile.name}, home`}>
          <Mascot pose="head" px={2} animate label={NAME} />
          <span>portfolio</span>
        </Link>

        <Links className="rail-links" />

        <div className="rail-foot">
          <span>{profile.location}</span>
          <span>{profile.availability}</span>
          <a href={profile.socials.linkedin} target="_blank" rel="noreferrer">
            LinkedIn →
          </a>
          <a href={profile.socials.github} target="_blank" rel="noreferrer">
            GitHub →
          </a>
        </div>
      </aside>

      <header className={`topbar ${open ? 'is-open' : ''}`}>
        <Link to="/" className="topbar-brand" aria-label={`${profile.name}, home`}>
          <Mascot pose="head" px={1.5} label={NAME} />
          <span>portfolio</span>
        </Link>
        <button
          type="button"
          className="topbar-menu"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="sheet"
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </header>

      <div id="sheet" className={`nav-sheet ${open ? 'is-open' : ''}`} hidden={!open}>
        <Links className="sheet-links" onPick={() => setOpen(false)} />
        <div className="sheet-says">
          <p className="mascot-say mascot-say--right">{profile.availability}.</p>
          <Mascot pose="coffee" px={2} animate />
        </div>
        <div className="sheet-foot">
          <a className="sheet-mail" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <span>
            <a href={profile.socials.linkedin} target="_blank" rel="noreferrer">
              LinkedIn →
            </a>
            <a href={profile.socials.github} target="_blank" rel="noreferrer">
              GitHub →
            </a>
          </span>
        </div>
      </div>
    </>
  );
}
