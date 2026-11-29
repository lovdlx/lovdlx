import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../data/projects';
import { SITE } from '../data/site';
import { MediaItem } from '../components/MediaItem';
import { ContactCta } from '../components/ContactCta';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

interface HomePageProps {
  registerScrollReset: (fn: () => void) => void;
}

export function HomePage({ registerScrollReset }: HomePageProps) {
  useDocumentMeta({
    title: SITE.title,
    description: SITE.description,
  });

  const scrollerRef = useRef<HTMLDivElement>(null);
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const [backdropSrc, setBackdropSrc] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 1024 : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1024px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    registerScrollReset(() => {
      scrollerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
    });
  }, [registerScrollReset]);

  const syncScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const current = el.scrollLeft;
    setScrollProgress(maxScroll > 0 ? Math.min(1, current / maxScroll) : 0);
    setCanScrollLeft(current > 8);
    setCanScrollRight(maxScroll - current > 8);
    if (current > 24) {
      setHasScrolled(true);
    }
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || isMobile) return;

    syncScrollState();

    const handleWheel = (e: WheelEvent) => {
      if (window.innerWidth <= 1024) return;
      const deltaMultiplier =
        e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? el.clientWidth : 1;
      const dy = e.deltaY * deltaMultiplier;
      const dx = e.deltaX * deltaMultiplier;

      if (Math.abs(dy) > Math.abs(dx)) {
        e.preventDefault();
        el.scrollLeft += dy;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (window.innerWidth <= 1024) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        el.scrollBy({ left: 480, behavior: 'smooth' });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        el.scrollBy({ left: -480, behavior: 'smooth' });
      }
    };

    el.addEventListener('scroll', syncScrollState, { passive: true });
    el.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', syncScrollState);

    return () => {
      el.removeEventListener('scroll', syncScrollState);
      el.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', syncScrollState);
    };
  }, [isMobile, syncScrollState]);

  const scrollByStep = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(420, Math.round(el.clientWidth * 0.65));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  if (isMobile) {
    return (
      <main className="home-mobile" aria-label="Selected projects">
        <section className="home-mobile__intro">
          <p className="home-mobile__bio">
            {SITE.bioLines.join(' ')}
          </p>
          <ContactCta variant="drawer" />
        </section>

        <div className="home-mobile__list">
          {PROJECTS.map((project, idx) => {
            const lead = project.slots[0];
            if (!lead) return null;
            const slideCount = project.slides.length;
            return (
              <article key={project.id} className="mobile-card">
                <Link to={`/project/${project.slug}`} className="mobile-card__link">
                  <div className="mobile-card__frame">
                    <MediaItem
                      kind={lead.kind}
                      src={lead.src}
                      poster={lead.poster}
                      alt={lead.alt}
                      loading={idx < 3 ? 'eager' : 'lazy'}
                      fetchPriority={idx === 0 ? 'high' : undefined}
                      className="mobile-card__media"
                    />
                  </div>
                  <div className="mobile-card__caption">
                    <div className="mobile-card__row">
                      <span className="mobile-card__title">
                        <span className="mobile-card__num">{project.number}</span>
                        <span>{project.client}</span>
                      </span>
                      <span className="mobile-card__year">{project.year}</span>
                    </div>
                    <div className="mobile-card__subrow">
                      <span>{project.category}</span>
                      <span>
                        {slideCount} {slideCount === 1 ? 'visual' : 'visuals'}
                      </span>
                    </div>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </main>
    );
  }

  return (
    <>
      <div
        className={`fullsize-backdrop ${backdropSrc ? 'is-visible' : ''}`}
        style={
          backdropSrc ? { backgroundImage: `url(${backdropSrc})` } : undefined
        }
        aria-hidden="true"
      />

      <main
        ref={scrollerRef}
        className={`home-desktop ${hoveredProjectId ? 'has-hover' : ''}`}
        aria-label="Selected projects horizontal gallery"
      >
        <div className="home-desktop__track">
          {PROJECTS.map((project, projectIdx) => {
            const isHovered = hoveredProjectId === project.id;
            const primarySlot = project.slots[0];
            const secondarySlot = project.slots[1];
            const slideCount = project.slides.length;

            if (!primarySlot) return null;

            return (
              <article
                key={project.id}
                className={`project-card ${isHovered ? 'is-hovered' : ''}`}
                onMouseEnter={() => {
                  setHoveredProjectId(project.id);
                  setBackdropSrc(primarySlot.fullSrc || primarySlot.src);
                }}
                onMouseLeave={() => {
                  setHoveredProjectId(null);
                  setBackdropSrc(null);
                }}
              >
                <Link
                  to={`/project/${project.slug}`}
                  className="project-card__link"
                  aria-label={`${project.number} ${project.client} — ${project.category} (${project.year})`}
                >
                  <div className="project-card__stage">
                    {/* Decorative vertical year accent */}
                    <span className="project-card__vertical-tag" aria-hidden="true">
                      {project.number} · {project.year}
                    </span>

                    <div className="project-card__media-group">
                      <div className="project-card__primary">
                        <MediaItem
                          kind={primarySlot.kind}
                          src={primarySlot.src}
                          poster={primarySlot.poster}
                          alt={primarySlot.alt}
                          loading={projectIdx < 4 ? 'eager' : 'lazy'}
                          fetchPriority={projectIdx === 0 ? 'high' : undefined}
                          className="project-card__img project-card__img--primary"
                        />
                      </div>

                      {secondarySlot && (
                        <div className="project-card__secondary">
                          <MediaItem
                            kind={secondarySlot.kind}
                            src={secondarySlot.src}
                            poster={secondarySlot.poster}
                            alt={secondarySlot.alt}
                            loading={projectIdx < 4 ? 'eager' : 'lazy'}
                            className="project-card__img project-card__img--secondary"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <footer className="project-card__footer">
                    <div className="project-card__title-row">
                      <span className="project-card__num">{project.number}</span>
                      <h2 className="project-card__client">{project.client}</h2>
                      <span className="project-card__count">
                        {slideCount} {slideCount === 1 ? 'visual' : 'visuals'}
                      </span>
                    </div>
                    <p className="project-card__category">
                      {project.category}
                      {project.location ? ` · ${project.location}` : ''}
                    </p>
                  </footer>
                </Link>
              </article>
            );
          })}
        </div>
      </main>

      <div className="gallery-controls" aria-label="Gallery scroll controls">
        <div className="gallery-controls__progress" aria-hidden="true">
          <div
            className="gallery-controls__bar"
            style={{ width: `${Math.max(5, scrollProgress * 100)}%` }}
          />
        </div>

        <div className="gallery-controls__meta">
          <span
            className={`gallery-controls__hint ${hasScrolled ? 'is-hidden' : ''}`}
          >
            Scroll or use ← →
          </span>
          <div className="gallery-controls__buttons">
            <button
              type="button"
              className="gallery-controls__btn"
              onClick={() => scrollByStep(-1)}
              disabled={!canScrollLeft}
              aria-label="Scroll gallery left"
            >
              ←
            </button>
            <button
              type="button"
              className="gallery-controls__btn"
              onClick={() => scrollByStep(1)}
              disabled={!canScrollRight}
              aria-label="Scroll gallery right"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
