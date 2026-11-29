import { PROJECTS } from './projects';

export interface DiaryItem {
  id: string;
  thumb: string;
  large: string;
  caption: string;
  projectSlug?: string;
}

const resolveUrl = (url: string): string =>
  /^https?:\/\//.test(url)
    ? url
    : `${import.meta.env.BASE_URL}${url.replace(/^\//, '')}`;

const STANDALONE_ARCHIVE: DiaryItem[] = [
  {
    id: 'archive-1',
    thumb: 'media/thumb/SNlOgMrzRCRlvxpMteFnQGIcSlg.webp',
    large: 'media/full/SNlOgMrzRCRlvxpMteFnQGIcSlg.webp',
    caption: 'Archive 01',
  },
  {
    id: 'archive-2',
    thumb: 'media/thumb/c8FjoE3lgxvN4Otz4dKdV9S9gUc.webp',
    large: 'media/full/c8FjoE3lgxvN4Otz4dKdV9S9gUc.webp',
    caption: 'Archive 02',
  },
  {
    id: 'archive-3',
    thumb: 'media/thumb/4Vj3kRcZt8yzALhTZWHm09W2058.webp',
    large: 'media/full/4Vj3kRcZt8yzALhTZWHm09W2058.webp',
    caption: 'Archive 03',
  },
  {
    id: 'archive-4',
    thumb: 'media/thumb/PvulNt14pwQe12ZuvyXwIXpjB40.webp',
    large: 'media/full/PvulNt14pwQe12ZuvyXwIXpjB40.webp',
    caption: 'Archive 04',
  },
  {
    id: 'archive-5',
    thumb: 'media/thumb/3eWYQOdpWmbqs07Mw6alZhy3tFI.webp',
    large: 'media/full/3eWYQOdpWmbqs07Mw6alZhy3tFI.webp',
    caption: 'Archive 05',
  },
  {
    id: 'archive-6',
    thumb: 'media/thumb/tTmQfJE0OloNdvANCuoLRfXGBTo.webp',
    large: 'media/full/tTmQfJE0OloNdvANCuoLRfXGBTo.webp',
    caption: 'Archive 06',
  },
  {
    id: 'archive-7',
    thumb: 'media/thumb/4hVDyKjMZXKPmLIP8D8HSF11olw.webp',
    large: 'media/full/4hVDyKjMZXKPmLIP8D8HSF11olw.webp',
    caption: 'Archive 07',
  },
  {
    id: 'archive-8',
    thumb: 'media/thumb/Wk1DHwsEuZpAl2YExcJi0yFwR8.webp',
    large: 'media/full/Wk1DHwsEuZpAl2YExcJi0yFwR8.webp',
    caption: 'Archive 08',
  },
].map((item) => ({
  ...item,
  thumb: resolveUrl(item.thumb),
  large: resolveUrl(item.large),
}));

const PROJECT_DIARY_ITEMS: DiaryItem[] = PROJECTS.flatMap((project) => {
  const imageSlots = project.slots.filter((s) => s.kind === 'image');
  const seenLarge = new Set<string>();
  const picked: DiaryItem[] = [];

  for (const slot of imageSlots) {
    const large = slot.fullSrc || slot.src;
    if (seenLarge.has(large)) continue;
    seenLarge.add(large);
    picked.push({
      id: `diary-${project.slug}-${picked.length + 1}`,
      thumb: slot.src,
      large,
      caption: `${project.client} — ${project.year}`,
      projectSlug: project.slug,
    });
    if (picked.length >= 2) break;
  }

  // If a project leads with video (only 1 image slot), grab a second image slide from slides[]
  if (picked.length < 2) {
    for (const slide of project.slides) {
      if (slide.kind !== 'image') continue;
      if (seenLarge.has(slide.src)) continue;
      seenLarge.add(slide.src);
      picked.push({
        id: `diary-${project.slug}-${picked.length + 1}`,
        thumb: slide.src,
        large: slide.src,
        caption: `${project.client} — ${project.year}`,
        projectSlug: project.slug,
      });
      if (picked.length >= 2) break;
    }
  }

  return picked;
});

export const DIARY_ITEMS: DiaryItem[] = [
  ...PROJECT_DIARY_ITEMS,
  ...STANDALONE_ARCHIVE,
];
