import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DIARY_ITEMS, type DiaryItem } from '../data/diary';
import { SITE } from '../data/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function VisualDiaryPage() {
  useDocumentMeta({
    title: `Visual Diary — ${SITE.name}`,
    description:
      'Visual archive and contact sheet — studies, fragments, and process imagery by Semyon Shvetsov.',
  });

  const [hovered, setHovered] = useState<DiaryItem | null>(null);
  const [selected, setSelected] = useState<DiaryItem | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  return (
    <main className="diary-page" aria-label="Visual Diary">
      <header className="diary-header">
        <h1 className="diary-header__title">Visual Diary</h1>
        <p className="diary-header__count">{DIARY_ITEMS.length} fragments</p>
      </header>

      <div
        className={`diary-preview ${hovered && !selected ? 'is-visible' : ''}`}
        aria-hidden="true"
      >
        {hovered && <img src={hovered.large} alt={hovered.caption} />}
      </div>

      <div className="diary-grid">
        {DIARY_ITEMS.map((item) => (
          <figure key={item.id} className="diary-tile">
            <button
              type="button"
              className="diary-tile__btn"
              onMouseEnter={() => setHovered(item)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => setSelected(item)}
              aria-label={`View ${item.caption}`}
            >
              <img
                src={item.thumb}
                alt={item.caption}
                loading="lazy"
                decoding="async"
              />
            </button>
          </figure>
        ))}
      </div>

      {selected && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selected.caption}
          onClick={() => setSelected(null)}
        >
          <div
            className="lightbox__inner"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lightbox__topbar">
              <span className="lightbox__counter">{selected.caption}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {selected.projectSlug && (
                  <Link
                    to={`/project/${selected.projectSlug}`}
                    className="lightbox__btn"
                    onClick={() => setSelected(null)}
                  >
                    Open project →
                  </Link>
                )}
                <button
                  type="button"
                  className="lightbox__btn"
                  onClick={() => setSelected(null)}
                >
                  (Close)
                </button>
              </div>
            </div>
            <div className="lightbox__stage">
              <img
                src={selected.large}
                alt={selected.caption}
                className="lightbox__media"
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
