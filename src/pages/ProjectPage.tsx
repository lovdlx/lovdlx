import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  getAdjacentProjects,
  getProjectBySlug,
  PROJECTS,
} from '../data/projects';
import { SITE } from '../data/site';
import { MediaItem } from '../components/MediaItem';
import { ContactCta } from '../components/ContactCta';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function ProjectPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = (slug ? getProjectBySlug(slug) : undefined) ?? PROJECTS[0];
  const { prev: prevProject, next: nextProject } = getAdjacentProjects(
    project.slug,
  );

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);

  useDocumentMeta({
    title: `${project.client} — ${SITE.name}`,
    description: project.summary,
  });

  useEffect(() => {
    setLightboxIndex(null);
    window.scrollTo(0, 0);
  }, [project.slug]);

  const total = project.slides.length;

  const nextSlide = useCallback(() => {
    setLightboxIndex((i) => (i === null ? null : (i + 1) % total));
  }, [total]);

  const prevSlide = useCallback(() => {
    setLightboxIndex((i) => (i === null ? null : (i - 1 + total) % total));
  }, [total]);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  // Keyboard navigation in lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextSlide();
      else if (e.key === 'ArrowLeft') prevSlide();
      else if (e.key === 'Escape') closeLightbox();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, nextSlide, prevSlide, closeLightbox]);

  // Preload adjacent slides when lightbox is open
  useEffect(() => {
    if (lightboxIndex === null || total <= 1) return;
    const neighbors = [
      (lightboxIndex + 1) % total,
      (lightboxIndex - 1 + total) % total,
    ];
    for (const idx of neighbors) {
      const slide = project.slides[idx];
      if (slide && slide.kind === 'image') {
        const img = new Image();
        img.src = slide.src;
      }
    }
  }, [lightboxIndex, total, project.slides]);

  const scrollToSlide = (idx: number) => {
    slideRefs.current[idx]?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(diff) < 40) return;
    if (diff > 0) nextSlide();
    else prevSlide();
  };

  const activeLightboxSlide =
    lightboxIndex !== null ? project.slides[lightboxIndex] : null;

  return (
    <main className="project-page">
      <div className="project-layout">
        {/* Main editorial visual stack */}
        <section
          className="project-gallery"
          aria-label={`${project.client} visuals`}
        >
          {project.slides.map((slide, idx) => (
            <figure
              key={slide.id}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              className="project-slide"
            >
              <button
                type="button"
                className="project-slide__trigger"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`Open slide ${idx + 1} of ${total} fullscreen`}
              >
                <MediaItem
                  kind={slide.kind}
                  src={slide.src}
                  poster={slide.poster}
                  alt={slide.alt}
                  loading={idx < 2 ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : undefined}
                  className="project-slide__media"
                />
              </button>
              <figcaption className="project-slide__caption">
                <span>
                  Slide {String(idx + 1).padStart(2, '0')} /{' '}
                  {String(total).padStart(2, '0')}
                </span>
                {slide.role && slide.role !== project.role && (
                  <span className="project-slide__note">{slide.role}</span>
                )}
              </figcaption>
            </figure>
          ))}
        </section>

        {/* Sticky case study details */}
        <aside className="project-details">
          <div className="project-details__topbar">
            <Link to="/" className="project-back-link">
              ← All projects
            </Link>
            <span className="project-details__slide-count">
              {total} {total === 1 ? 'visual' : 'visuals'}
            </span>
          </div>

          <header className="project-details__header">
            <div className="project-details__title-row">
              <span className="project-details__num">{project.number}</span>
              <h1 className="project-details__title">{project.client}</h1>
            </div>
            <div className="project-details__meta-tags">
              <span>{project.year}</span>
              {project.location && <span>{project.location}</span>}
              <span>{project.category}</span>
            </div>
          </header>

          <dl className="project-details__specs">
            <div className="project-details__spec-row">
              <dt>Role</dt>
              <dd>{project.role}</dd>
            </div>
            {project.credits && (
              <div className="project-details__spec-row">
                <dt>Credits</dt>
                <dd>{project.credits}</dd>
              </div>
            )}
          </dl>

          <div className="project-details__story">
            <div className="project-story-block">
              <h2 className="project-story-block__label">[CHALLENGE]</h2>
              <p>{project.challenge}</p>
            </div>
            <div className="project-story-block">
              <h2 className="project-story-block__label">[APPROACH]</h2>
              <p>{project.approach}</p>
            </div>
            <div className="project-story-block">
              <h2 className="project-story-block__label">[OUTCOME]</h2>
              <p>{project.outcome}</p>
            </div>
          </div>

          {total > 1 && (
            <div className="project-thumbs" aria-label="Jump to visual">
              <span className="project-thumbs__label">
                [SLIDES · {String(total).padStart(2, '0')}]
              </span>
              <div className="project-thumbs__grid">
                {project.slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    className="project-thumbs__item"
                    onClick={() => scrollToSlide(idx)}
                    aria-label={`Jump to slide ${idx + 1}`}
                  >
                    <img
                      src={
                        slide.kind === 'video'
                          ? slide.poster || slide.src
                          : slide.src
                      }
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="project-thumbs__index">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <ContactCta variant="footer" heading="INQUIRIES" />
        </aside>
      </div>

      {/* Bottom project-to-project navigation */}
      <nav className="project-footer-nav" aria-label="Project navigation">
        <Link
          to={`/project/${prevProject.slug}`}
          className="project-footer-nav__link"
        >
          <span className="project-footer-nav__dir">← Previous project</span>
          <span className="project-footer-nav__name">
            <span className="project-footer-nav__num">[{prevProject.number}]</span>{' '}
            {prevProject.client}
          </span>
        </Link>

        <Link to="/" className="project-footer-nav__all">
          All projects
        </Link>

        <Link
          to={`/project/${nextProject.slug}`}
          className="project-footer-nav__link project-footer-nav__link--next"
        >
          <span className="project-footer-nav__dir">Next project →</span>
          <span className="project-footer-nav__name">
            <span className="project-footer-nav__num">[{nextProject.number}]</span>{' '}
            {nextProject.client}
          </span>
        </Link>
      </nav>

      {/* Fullscreen Lightbox with keyboard & touch swipe */}
      {activeLightboxSlide && lightboxIndex !== null && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.client} — Slide ${lightboxIndex + 1} of ${total}`}
          onClick={closeLightbox}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="lightbox__inner"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lightbox__topbar">
              <span className="lightbox__counter">
                Slide {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(total).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="lightbox__btn"
                onClick={closeLightbox}
                aria-label="Close fullscreen view"
              >
                (Close)
              </button>
            </div>

            <div className="lightbox__stage">
              <MediaItem
                key={activeLightboxSlide.id}
                kind={activeLightboxSlide.kind}
                src={activeLightboxSlide.src}
                poster={activeLightboxSlide.poster}
                alt={activeLightboxSlide.alt}
                loading="eager"
                fetchPriority="high"
                className="lightbox__media"
              />
            </div>

            {total > 1 && (
              <div className="lightbox__controls">
                <button
                  type="button"
                  className="lightbox__btn"
                  onClick={prevSlide}
                  aria-label="Previous slide"
                >
                  ← Prev
                </button>
                <span className="lightbox__hint">Swipe or use ← → keys</span>
                <button
                  type="button"
                  className="lightbox__btn"
                  onClick={nextSlide}
                  aria-label="Next slide"
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
