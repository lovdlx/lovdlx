import projects from './projects.json';
import allOrder from './all-order.json';

export { projects };
export const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const assetPath = source => `${base}${source}`;
export const archivePath = `${base}projects/`;
export const projectPath = slug => `${archivePath}${slug}/`;
export const sections = {
  all: { label: 'All', path: base },
  design: { label: 'Design', path: archivePath },
  'a-dir': { label: 'A-Dir', path: `${base}a-dir/` },
  video: { label: 'Video', path: `${base}video/` },
  info: { label: 'Info', path: `${base}info/` },
};
const projectBySlug = new Map(projects.map(project => [project.slug, project]));
const sectionByDiscipline = { 'art-direction': 'a-dir', video: 'video' };
export const projectSection = project => sectionByDiscipline[project.disciplines[0]] ?? 'design';
export const projectsBySection = section => section === 'all'
  ? allOrder.map(slug => projectBySlug.get(slug))
  : projects.filter(project => projectSection(project) === section).sort((a, b) => b.year - a.year);
export const yearLabel = year => year ?? 'Undated';
export const contacts = [
  ['Telegram', 'https://t.me/hss_hss_as'],
  ['Instagram', 'https://www.instagram.com/lovdeluxe_/'],
  ['Email', 'mailto:cvteau17@gmail.com'],
];
