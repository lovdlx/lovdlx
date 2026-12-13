const back = document.querySelector('[data-case-back]');
if (back) {
  try {
    const saved = new URL(sessionStorage.getItem('lovdlx:archive') || back.href, location.origin);
    const root = document.querySelector('[data-case-sections]');
    const section = JSON.parse(root.dataset.caseSections).find(entry => entry.path === saved.pathname);
    if (section && saved.origin === location.origin) {
      back.href = saved.href;
      back.textContent = `← Back to ${section.label}`;
      document.querySelector('.site-nav [aria-current]')?.removeAttribute('aria-current');
      document.querySelector(`[data-nav="${section.section}"]`).setAttribute('aria-current', 'page');
      for (const direction of ['previous', 'next']) {
        const link = root.querySelector(`[data-case-neighbour="${direction}"]`);
        const neighbour = section[direction];
        link.hidden = !neighbour;
        if (neighbour) {
          link.href = neighbour.href;
          link.lastElementChild.textContent = neighbour.title;
        } else link.removeAttribute('href');
      }
    }
  } catch { /* Use the normal projects link outside an archive session. */ }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && event.target.tagName !== 'VIDEO') location.assign(back.href);
  });
}
const clips = document.querySelectorAll('video[data-src]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (clips.length) {
  const requested = new Set();
  const load = clip => {
    if (requested.has(clip)) return;
    requested.add(clip);
    clip.src = clip.dataset.src;
  };
  const near = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      load(target);
      near.unobserve(target);
    }
  }, { rootMargin: '180px' });
  const visible = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || reduced.matches) target.pause();
      else {
        load(target);
        target.muted = true;
        target.play().catch(() => { /* Keep native controls available if autoplay is denied. */ });
      }
    }
  }, { threshold: .22 });
  for (const clip of clips) { near.observe(clip); visible.observe(clip); }
  reduced.addEventListener('change', () => { if (reduced.matches) clips.forEach(clip => clip.pause()); });
}
