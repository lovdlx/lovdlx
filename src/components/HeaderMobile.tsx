import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ARCHIVE_PROJECTS, CLIENT_PROJECTS } from '../data/projects';
import { SITE } from '../data/site';
import { ContactCta } from './ContactCta';

export function HeaderMobile() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  const isDiaryActive = normalizedPath === '/visual-diary';

  return (
    <>
      <header className="header-mobile">
        <Link to="/" className="header-mobile__brand">
          {SITE.name}
        </Link>
        <div className="header-mobile__actions">
          <a href={`mailto:${SITE.email}`} className="header-mobile__contact">
            Contact
          </a>
          <button
            type="button"
            className="header-mobile__menu-btn"
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            onClick={() => setOpen(true)}
          >
            Menu
          </button>
        </div>
      </header>

      <div
        id="mobile-nav-drawer"
        className={`mobile-drawer ${open ? 'is-open' : ''}`}
        aria-hidden={!open}
      >
        <div className="mobile-drawer__top">
          <Link
            to="/"
            className="header-mobile__brand"
            onClick={() => setOpen(false)}
          >
            {SITE.name}
          </Link>
          <button
            type="button"
            className="header-mobile__menu-btn"
            onClick={() => setOpen(false)}
          >
            Close
          </button>
        </div>

        <section className="mobile-drawer__section">
          <p className="mobile-drawer__bio">
            {SITE.bioLines.map((line, i) => (
              <span key={line}>
                {line}
                {i < SITE.bioLines.length - 1 && <br />}
              </span>
            ))}
          </p>
          <ContactCta variant="drawer" />
        </section>

        <section className="mobile-drawer__section">
          <h2 className="mobile-drawer__label">Selected Clients</h2>
          <ul className="mobile-drawer__clients">
            {CLIENT_PROJECTS.map((project) => {
              const to = `/project/${project.slug}`;
              const isActive = normalizedPath === to;
              return (
                <li key={project.id}>
                  <Link
                    to={to}
                    className={isActive ? 'is-active' : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <span className="mobile-drawer__num">{project.number}</span>
                    <span>{project.client}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mobile-drawer__section">
          <h2 className="mobile-drawer__label">Collections &amp; Research</h2>
          <ul className="mobile-drawer__clients">
            {ARCHIVE_PROJECTS.map((project) => {
              const to = `/project/${project.slug}`;
              const isActive = normalizedPath === to;
              return (
                <li key={project.id}>
                  <Link
                    to={to}
                    className={isActive ? 'is-active' : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <span className="mobile-drawer__num">{project.number}</span>
                    <span>{project.client}</span>
                  </Link>
                </li>
              );
            })}
            <li className="mobile-drawer__diary">
              <Link
                to="/visual-diary"
                className={isDiaryActive ? 'is-active' : undefined}
                aria-current={isDiaryActive ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                <span>{SITE.visualDiaryLabel} →</span>
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
