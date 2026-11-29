import rawProjects from './projects.json';

export type MediaKind = 'image' | 'video';
export type ProjectSection = 'clients' | 'archive';

export interface ProjectSlot {
  id: string;
  kind: MediaKind;
  src: string;
  fullSrc?: string;
  poster?: string;
  alt: string;
  orientation?: 'vertical' | 'horizontal';
  position: 1 | 2 | 3 | 4;
}

export interface ProjectSlide {
  id: string;
  kind: MediaKind;
  src: string;
  poster?: string;
  alt: string;
  orientation?: 'vertical' | 'horizontal' | 'square';
  role?: string;
  credits?: string;
}

export interface Project {
  id: string;
  number: string;
  section: ProjectSection;
  slug: string;
  client: string;
  year: string;
  category: string;
  location?: string;
  role: string;
  credits?: string;
  summary: string;
  challenge: string;
  approach: string;
  outcome: string;
  slots: ProjectSlot[];
  slides: ProjectSlide[];
}

const resolveUrl = (url: string): string =>
  /^https?:\/\//.test(url)
    ? url
    : `${import.meta.env.BASE_URL}${url.replace(/^\//, '')}`;

const RAW_PROJECTS = rawProjects as Project[];

export const PROJECTS: Project[] = RAW_PROJECTS.map((project) => ({
  ...project,
  slots: project.slots.map((slot) => ({
    ...slot,
    src: resolveUrl(slot.src),
    fullSrc: slot.fullSrc ? resolveUrl(slot.fullSrc) : undefined,
    poster: slot.poster ? resolveUrl(slot.poster) : undefined,
  })),
  slides: project.slides.map((slide) => ({
    ...slide,
    src: resolveUrl(slide.src),
    poster: slide.poster ? resolveUrl(slide.poster) : undefined,
  })),
}));

export const CLIENT_PROJECTS: Project[] = PROJECTS.filter(
  (p) => p.section === 'clients',
);

export const ARCHIVE_PROJECTS: Project[] = PROJECTS.filter(
  (p) => p.section === 'archive',
);

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getAdjacentProjects(slug: string): {
  prev: Project;
  next: Project;
} {
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  const safeIdx = idx === -1 ? 0 : idx;
  const prev = PROJECTS[(safeIdx - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(safeIdx + 1) % PROJECTS.length];
  return { prev, next };
}
