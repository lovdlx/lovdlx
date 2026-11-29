import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ARCHIVE_PROJECTS,
  CLIENT_PROJECTS,
  type Project,
} from '../data/projects';
import { SITE } from '../data/site';
import { ContactCta } from './ContactCta';

interface SidebarDesktopProps {
  onHomeReset?: () => void;
}

type SectionKey = 'contacts' | 'clients' | 'collections';

function CollapsibleProjectList({
  title,
  items,
  pathname,
  isOpen,
  onToggle,
}: {
  title: string;
  items: Project[];
  pathname: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <section className="sidebar-group" aria-label={title}>
      <button
        type="button"
        className={`sidebar-toggle ${isOpen ? 'is-open' : ''}`}
        aria-expanded={isOpen}
        onClick={onToggle}
      >
        <span>[{title}]</span>
        <span className="sidebar-toggle__icon" aria-hidden="true">
          {isOpen ? '−' : '+'}
        </span>
      </button>

      <div
        className={`sidebar-collapse ${isOpen ? 'is-open' : ''}`}
        aria-hidden={!isOpen}
      >
        <div className="sidebar-collapse__inner">
          <ul className="sidebar-list">
            {items.map((project) => {
              const to = `/project/${project.slug}`;
              const isActive = pathname === to;
              return (
                <li key={project.id} className="sidebar-list__item">
                  <Link
                    to={to}
                    tabIndex={isOpen ? 0 : -1}
                    className={`sidebar-list__link ${isActive ? 'is-active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span className="sidebar-list__num">{project.number}</span>
                    <span className="sidebar-list__name">{project.client}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function SidebarDesktop({ onHomeReset }: SidebarDesktopProps) {
  const { pathname } = useLocation();
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  const isDiaryActive = normalizedPath === '/visual-diary';

  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>(
    {
      contacts: false,
      clients: false,
      collections: false,
    },
  );

  const toggleSection = (key: SectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <aside className="sidebar-desktop" aria-label="Primary navigation">
      <div className="sidebar-desktop__inner">
        <header className="sidebar-desktop__top">
          <Link
            to="/"
            className="sidebar-brand"
            onClick={() => {
              if (normalizedPath === '/' && onHomeReset) {
                onHomeReset();
              }
            }}
          >
            <span className="sidebar-brand__stretch">[{SITE.name}]</span>
          </Link>
          <p className="sidebar-bio">
            {SITE.bioLines.map((line, i) => (
              <span key={line}>
                {line}
                {i < SITE.bioLines.length - 1 && <br />}
              </span>
            ))}
          </p>
        </header>

        <nav className="sidebar-desktop__nav" aria-label="Site sections">
          <section className="sidebar-group" aria-label="Contacts">
            <button
              type="button"
              className={`sidebar-toggle ${openSections.contacts ? 'is-open' : ''}`}
              aria-expanded={openSections.contacts}
              onClick={() => toggleSection('contacts')}
            >
              <span>[CONTACTS]</span>
              <span className="sidebar-toggle__icon" aria-hidden="true">
                {openSections.contacts ? '−' : '+'}
              </span>
            </button>

            <div
              className={`sidebar-collapse ${openSections.contacts ? 'is-open' : ''}`}
              aria-hidden={!openSections.contacts}
            >
              <div className="sidebar-collapse__inner">
                <div className="sidebar-group__body">
                  <ContactCta variant="sidebar" hideLabel />
                </div>
              </div>
            </div>
          </section>

          <CollapsibleProjectList
            title="CLIENTS"
            items={CLIENT_PROJECTS}
            pathname={normalizedPath}
            isOpen={openSections.clients}
            onToggle={() => toggleSection('clients')}
          />

          <CollapsibleProjectList
            title="COLLECTIONS"
            items={ARCHIVE_PROJECTS}
            pathname={normalizedPath}
            isOpen={openSections.collections}
            onToggle={() => toggleSection('collections')}
          />

          <div className="sidebar-group sidebar-group--extra">
            <Link
              to="/visual-diary"
              className={`sidebar-diary-link ${isDiaryActive ? 'is-active' : ''}`}
              aria-current={isDiaryActive ? 'page' : undefined}
            >
              <span>[{SITE.visualDiaryLabel.toUpperCase()}]</span>
              <span className="sidebar-toggle__icon" aria-hidden="true">
                →
              </span>
            </Link>
          </div>
        </nav>
      </div>
    </aside>
  );
}
