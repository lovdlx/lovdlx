import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const templatePath = path.join(distDir, 'index.html');
const projectsPath = path.resolve('src/data/projects.json');
const cnamePath = path.resolve('public/CNAME');

const template = fs.readFileSync(templatePath, 'utf8');
const projects = JSON.parse(fs.readFileSync(projectsPath, 'utf8'));

function resolveSiteUrl() {
  if (process.env.SITE_URL) {
    return process.env.SITE_URL.replace(/\/+$/, '');
  }
  if (fs.existsSync(cnamePath)) {
    const domain = fs.readFileSync(cnamePath, 'utf8').trim();
    if (domain) return `https://${domain}`;
  }
  const basePath = (process.env.BASE_PATH || '/').replace(/\/+$/, '');
  return `https://lovdlx.github.io${basePath}`;
}

const siteUrl = resolveSiteUrl();

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toAbsoluteUrl(relativePath) {
  const clean = String(relativePath || '').replace(/^\/+/, '');
  return clean ? `${siteUrl}/${clean}` : `${siteUrl}/`;
}

function getCoverImage(project) {
  const firstSlot = project.slots?.[0];
  if (firstSlot) {
    if (firstSlot.fullSrc) return toAbsoluteUrl(firstSlot.fullSrc);
    if (firstSlot.poster) return toAbsoluteUrl(firstSlot.poster);
    if (firstSlot.kind === 'image' && firstSlot.src) {
      return toAbsoluteUrl(firstSlot.src);
    }
  }
  const firstSlide = project.slides?.[0];
  if (firstSlide) {
    if (firstSlide.poster) return toAbsoluteUrl(firstSlide.poster);
    if (firstSlide.kind === 'image' && firstSlide.src) {
      return toAbsoluteUrl(firstSlide.src);
    }
  }
  return toAbsoluteUrl('favicon.png');
}

function renderHtml({ title, description, url, image, noscriptHtml }) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeUrl = escapeHtml(url);
  const safeImage = escapeHtml(image);

  const metaTags = [
    `<title>${safeTitle}</title>`,
    `<meta name="description" content="${safeDesc}" />`,
    `<link rel="canonical" href="${safeUrl}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="SEMYON SHVETSOV" />`,
    `<meta property="og:title" content="${safeTitle}" />`,
    `<meta property="og:description" content="${safeDesc}" />`,
    `<meta property="og:url" content="${safeUrl}" />`,
    `<meta property="og:image" content="${safeImage}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${safeTitle}" />`,
    `<meta name="twitter:description" content="${safeDesc}" />`,
    `<meta name="twitter:image" content="${safeImage}" />`,
  ].join('\n    ');

  let html = template
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[^>]*\/?>/gi, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*\/?>/gi, '')
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*\/?>/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*\/?>/gi, '');

  html = html.replace('</head>', `    ${metaTags}\n  </head>`);

  if (noscriptHtml) {
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root"></div>\n    <noscript>${noscriptHtml}</noscript>`,
    );
  }

  return html;
}

const siteTitle = 'SEMYON SHVETSOV — Art Direction & Design';
const siteDescription =
  'Editorial portfolio of Semyon Shvetsov — Brand & Visual Designer specializing in Art Direction, Visual Identity, and Packaging.';
const homeCover = projects[0] ? getCoverImage(projects[0]) : toAbsoluteUrl('favicon.png');

// 1. Update Home index.html
const homeLinks = projects
  .map(
    (p) =>
      `<li><a href="project/${escapeHtml(p.slug)}/">${escapeHtml(p.number)} ${escapeHtml(p.client)} (${escapeHtml(p.year)})</a></li>`,
  )
  .join('');

const homeHtml = renderHtml({
  title: siteTitle,
  description: siteDescription,
  url: `${siteUrl}/`,
  image: homeCover,
  noscriptHtml: `<main><h1>SEMYON SHVETSOV</h1><p>${escapeHtml(siteDescription)}</p><p>Contact: <a href="mailto:cvteau17@gmail.com">cvteau17@gmail.com</a></p><ul>${homeLinks}</ul></main>`,
});

fs.writeFileSync(templatePath, homeHtml, 'utf8');
// Keep 404.html as SPA fallback for unknown routes
fs.writeFileSync(path.join(distDir, '404.html'), homeHtml, 'utf8');

// 2. Generate Visual Diary static page
const diaryDir = path.join(distDir, 'visual-diary');
fs.mkdirSync(diaryDir, { recursive: true });
fs.writeFileSync(
  path.join(diaryDir, 'index.html'),
  renderHtml({
    title: 'Visual Diary — SEMYON SHVETSOV',
    description:
      'Visual archive and contact sheet — studies, fragments, and process imagery by Semyon Shvetsov.',
    url: `${siteUrl}/visual-diary/`,
    image: homeCover,
    noscriptHtml: `<main><h1>Visual Diary — SEMYON SHVETSOV</h1><p>Visual archive and contact sheet by Semyon Shvetsov.</p></main>`,
  }),
  'utf8',
);

// 3. Generate static HTML with unique OG metadata for every project route (HTTP 200 OK on GitHub Pages)
const sitemapUrls = [`${siteUrl}/`, `${siteUrl}/visual-diary/`];

for (const project of projects) {
  const projectUrl = `${siteUrl}/project/${project.slug}/`;
  sitemapUrls.push(projectUrl);

  const projectDir = path.join(distDir, 'project', project.slug);
  fs.mkdirSync(projectDir, { recursive: true });

  const projectHtml = renderHtml({
    title: `${project.client} — SEMYON SHVETSOV`,
    description: project.summary || siteDescription,
    url: projectUrl,
    image: getCoverImage(project),
    noscriptHtml: `<main><h1>${escapeHtml(project.number)} ${escapeHtml(project.client)} (${escapeHtml(project.year)})</h1><p>${escapeHtml(project.role)}</p><p>${escapeHtml(project.summary)}</p><p>${escapeHtml(project.challenge)} ${escapeHtml(project.approach)} ${escapeHtml(project.outcome)}</p></main>`,
  });

  fs.writeFileSync(path.join(projectDir, 'index.html'), projectHtml, 'utf8');
}

// 4. Generate sitemap.xml and robots.txt
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapUrls.map((u) => `  <url><loc>${escapeHtml(u)}</loc></url>`),
  '</urlset>',
  '',
].join('\n');

fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap, 'utf8');
fs.writeFileSync(
  path.join(distDir, 'robots.txt'),
  `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`,
  'utf8',
);

console.log(
  `Prerendered metadata for ${projects.length} projects + home + visual-diary (SITE_URL=${siteUrl})`,
);
