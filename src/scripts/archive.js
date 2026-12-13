import { disciplineNames } from '../data/taxonomy';

const index = document.querySelector('[data-index]');
if (index) connectArchive(index);

function connectArchive(index) {
  const isAll = index.dataset.section === 'all';
  const projects = JSON.parse(index.querySelector('#archive-data').textContent);
  const rows = new Map(Array.from(index.querySelectorAll('[data-entry]'), row => [row.dataset.entry, row]));
  const tiles = new Map(Array.from(index.querySelectorAll('[data-tile]'), tile => [tile.dataset.tile, tile]));
  const controls = Array.from(index.querySelectorAll('[data-key]'));
  const rowsContent = index.querySelector('[data-rows]');
  const grid = index.querySelector('[data-grid]');
  const resultCount = index.querySelector('[data-result-count]');
  const clearFilters = index.querySelector('[data-clear-filters]');
  const preview = index.querySelector('[data-preview]');
  const frameArea = preview.querySelector('[data-frames]');
  const previewImage = preview.querySelector('[data-preview-image]');
  const previewPlaceholder = preview.querySelector('[data-preview-placeholder]');
  const previewTitle = preview.querySelector('[data-preview-title]');
  const previewMeta = preview.querySelector('[data-preview-meta]');
  const counter = preview.querySelector('[data-counter]');
  const open = preview.querySelector('[data-open]');
  const frameButtons = Array.from(preview.querySelectorAll('[data-step]'));
  const frameControls = preview.querySelector('[data-frame-controls]');
  const filterGroups = Array.from(index.querySelectorAll('[data-filter-group]'));
  const archivePath = document.body.dataset.archivePath;
  const desktop = matchMedia('(min-width: 900px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const cache = new Map();
  const filters = { discipline: 'all', context: 'all', year: 'all', source: 'all' };
  const defaults = { view: 'index', sort: 'year', ...filters };
  const options = Object.fromEntries(Object.keys(defaults).map(key => [key, new Set(controls.filter(item => item.dataset.key === key).map(item => item.dataset.value))]));
  options.source.add('archive');
  const oldTags = new Map([
    ['sound', ['context', 'music']], ['music', ['context', 'music']],
    ['identity', ['discipline', 'identity']], ['art', ['discipline', 'art-direction']],
    ['archive', ['source', 'archive']],
  ]);
  let state = readState();
  let visibleProjects = [];
  let activeProject;
  let activeFrame = 0;
  let drawRequest = 0;

  function expandFilter(group, expanded) {
    group.toggleAttribute('data-expanded', expanded);
    group.querySelector('[data-filter-toggle]').setAttribute('aria-expanded', String(expanded));
    group.querySelector('.control-options-shell').inert = !desktop.matches && !expanded;
  }

  function syncFilterLayout() {
    for (const group of filterGroups) {
      if (!desktop.matches && group.querySelector('.control-options-shell').contains(document.activeElement)) {
        group.querySelector('[data-filter-toggle]').focus();
      }
      expandFilter(group, false);
    }
  }

  function readState() {
    const url = new URL(location.href);
    const query = url.searchParams;
    if (query.has('tag')) {
      const previousFilter = oldTags.get(query.get('tag'));
      if (previousFilter && !query.has(previousFilter[0])) query.set(...previousFilter);
      query.delete('tag');
      history.replaceState(history.state, '', url);
    }
    return Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => {
      const value = query.get(key);
      return [key, options[key].has(value) ? value : fallback];
    }));
  }

  function storeArchive() {
    try { sessionStorage.setItem('lovdlx:archive', location.pathname + location.search); }
    catch { /* Navigation still works when storage is disabled. */ }
  }

  function setState(next) {
    state = next;
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(state)) {
      if (value === defaults[key]) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    if (url.href !== location.href) history.pushState(null, '', url);
    render();
  }

  function groupItems(items) {
    const grouped = new Map();
    for (const project of items) {
      const name = state.sort === 'group' ? projectDiscipline(project) : project.year;
      if (!grouped.has(name)) grouped.set(name, []);
      grouped.get(name).push(project);
    }
    if (state.sort !== 'group') return grouped;
    return new Map(Object.keys(disciplineNames).filter(key => grouped.has(key)).map(key => [key, grouped.get(key)]));
  }

  function projectDiscipline(project) {
    return state.discipline === 'all' ? project.disciplines[0] : state.discipline;
  }

  function paintGroups(container, isGrid, groups) {
    const fragment = document.createDocumentFragment();
    if (!groups.size) {
      const message = document.createElement('p');
      message.className = 'empty-state';
      message.textContent = 'No projects match these filters.';
      fragment.append(message);
    }
    for (const [key, group] of groups) {
      const label = disciplineNames[key] ?? key ?? 'Undated';
      const section = document.createElement('section');
      const heading = document.createElement('h2');
      const items = document.createElement(isGrid ? 'div' : 'ul');
      section.className = isGrid ? 'grid-group' : '';
      section.setAttribute('aria-label', `Projects · ${label}`);
      heading.className = isGrid ? 'metadata' : 'project-group metadata';
      heading.textContent = label;
      items.className = isGrid ? 'grid-group-items' : 'project-list';
      for (const project of group) {
        const item = (isGrid ? tiles : rows).get(project.slug);
        if (isGrid) hydrateTile(item);
        else item.querySelector('[data-row-discipline]').textContent = disciplineNames[projectDiscipline(project)];
        items.append(item);
      }
      section.append(heading, items);
      fragment.append(section);
    }
    container.replaceChildren(fragment);
  }

  function hydrateTile(tile) {
    const frame = tile.querySelector('[data-tile-image]');
    if (frame.firstElementChild || !frame.dataset.src) return;
    const { src, alt, width, height } = frame.dataset;
    const image = new Image(Number(width), Number(height));
    image.alt = alt;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = src;
    frame.append(image);
  }

  function prime(source) {
    if (cache.has(source)) return cache.get(source);
    const image = new Image();
    image.src = source;
    const entry = { image, ready: null };
    entry.ready = image.decode().then(() => true, () => false);
    cache.set(source, entry);
    return entry;
  }

  function drawPreview(project, frameIndex) {
    if (!project || !desktop.matches || state.view !== 'index') return;
    const id = ++drawRequest;
    const frame = project.frames[frameIndex];
    const apply = ok => {
      if (!ok || id !== drawRequest) return;
      previewImage.hidden = !frame;
      previewPlaceholder.hidden = Boolean(frame);
      frameControls.hidden = !frame;
      if (frame) {
        previewImage.width = frame.width;
        previewImage.height = frame.height;
        previewImage.alt = frame.alt;
        previewImage.src = frame.src;
      } else {
        previewPlaceholder.textContent = project.mediaStatus || 'Video';
      }
      previewTitle.textContent = project.title;
      previewMeta.textContent = `${project.code}${project.year ? ` — ${project.year}` : ''} [${disciplineNames[projectDiscipline(project)]}]`;
      counter.textContent = `${String(frameIndex + 1).padStart(2, '0')} / ${String(project.frames.length).padStart(2, '0')}`;
      open.href = project.href;
      frameButtons.forEach(button => { button.disabled = project.frames.length < 2; });
    };
    if (!frame) {
      apply(true);
      return;
    }
    if (previewImage.getAttribute('src') === frame.src && previewImage.complete) {
      apply(true);
      return;
    }
    const entry = prime(frame.src);
    if (entry.image.complete && entry.image.naturalWidth) apply(true);
    else entry.ready.then(apply);
  }

  function activate(project, force = false) {
    if (!project || (!force && activeProject === project)) return;
    activeProject = project;
    activeFrame = 0;
    for (const [slug, row] of rows) row.querySelector('a').toggleAttribute('data-active', slug === project.slug);
    drawPreview(project, 0);
  }

  function render() {
    index.dataset.view = state.view;
    grid.hidden = state.view !== 'grid';
    const matches = projects.filter(project =>
      (state.discipline === 'all' || (isAll ? project.disciplines.includes(state.discipline) : project.disciplines[0] === state.discipline)) &&
      (state.context === 'all' || project.contexts.includes(state.context)) &&
      (state.year === 'all' || String(project.year) === state.year) &&
      (state.source === 'all' || project.source === state.source));
    const groups = groupItems(matches);
    visibleProjects = [...groups.values()].flat();
    paintGroups(state.view === 'grid' ? grid : rowsContent, state.view === 'grid', groups);
    for (const button of controls) button.setAttribute('aria-pressed', String(state[button.dataset.key] === button.dataset.value));
    for (const group of filterGroups) {
      const selected = controls.find(button => button.dataset.key === group.dataset.filterGroup && button.dataset.value === state[group.dataset.filterGroup]);
      group.querySelector('[data-filter-value]').textContent = selected.textContent;
    }
    const count = visibleProjects.length;
    resultCount.textContent = `${count} ${count === 1 ? 'project' : 'projects'}${state.source === 'archive' ? ' from the archive' : ''}`;
    clearFilters.hidden = Object.keys(filters).every(key => state[key] === 'all');
    preview.hidden = count === 0;
    if (count) activate(visibleProjects.includes(activeProject) ? activeProject : visibleProjects[0], true);
    else { activeProject = undefined; drawRequest++; }
    storeArchive();
  }

  function changeFrame(value) {
    if (!activeProject?.frames.length) return;
    const count = activeProject.frames.length;
    const frame = (value + count) % count;
    if (frame === activeFrame) return;
    activeFrame = frame;
    drawPreview(activeProject, frame);
  }

  index.querySelector('[data-controls]').addEventListener('click', event => {
    const toggle = event.target.closest('[data-filter-toggle]');
    if (toggle) {
      const selectedGroup = toggle.closest('[data-filter-group]');
      const expanded = toggle.getAttribute('aria-expanded') !== 'true';
      for (const group of filterGroups) expandFilter(group, group === selectedGroup && expanded);
      return;
    }
    const button = event.target.closest('[data-key]');
    if (button) {
      setState({ ...state, [button.dataset.key]: button.dataset.value });
      if (!desktop.matches) {
        const group = button.closest('[data-filter-group]');
        group.querySelector('[data-filter-toggle]').focus();
        expandFilter(group, false);
      }
    }
  });
  index.querySelector('[data-controls]').addEventListener('keydown', event => {
    if (event.key !== 'Escape' || desktop.matches) return;
    const group = event.target.closest('[data-expanded]');
    if (!group) return;
    event.preventDefault();
    group.querySelector('[data-filter-toggle]').focus();
    expandFilter(group, false);
  });
  clearFilters.addEventListener('click', () => {
    setState({ ...state, ...filters });
    const group = index.querySelector('[data-filter-group="discipline"]');
    (desktop.matches ? group.querySelector('[data-value="all"]') : group.querySelector('[data-filter-toggle]')).focus();
  });
  for (const project of projects) {
    const link = rows.get(project.slug).querySelector('a');
    link.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch' && desktop.matches) activate(project);
    });
    link.addEventListener('focus', () => activate(project));
  }
  document.addEventListener('keydown', event => {
    if (state.view !== 'index' || !['ArrowUp', 'ArrowDown'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target !== document.body && !event.target.matches?.('[data-project]')) return;
    const offset = event.key === 'ArrowDown' ? 1 : -1;
    const selected = Math.max(0, Math.min(visibleProjects.length - 1, visibleProjects.indexOf(activeProject) + offset));
    const project = visibleProjects[selected];
    if (!project) return;
    event.preventDefault();
    activate(project);
    rows.get(project.slug).querySelector('a').focus();
  });
  for (const button of frameButtons) button.addEventListener('click', () => changeFrame(activeFrame + Number(button.dataset.step)));
  frameArea.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches || !activeProject || activeProject.frames.length < 2) return;
    const bounds = frameArea.getBoundingClientRect();
    const fraction = Math.min(.999, Math.max(0, (event.clientX - bounds.left) / bounds.width));
    changeFrame(Math.floor(fraction * activeProject.frames.length));
  });
  document.querySelector('[data-reset]')?.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || location.pathname !== archivePath) return;
    event.preventDefault();
    activeProject = undefined;
    setState({ ...defaults });
    window.scrollTo({ top: 0 });
  });
  window.addEventListener('popstate', () => { state = readState(); render(); });
  desktop.addEventListener('change', () => {
    syncFilterLayout();
    drawPreview(activeProject, activeFrame);
  });
  index.setAttribute('data-filter-ready', '');
  syncFilterLayout();
  render();
  const tools = index.querySelector('.rail-tools');
  new ResizeObserver(() => document.documentElement.style.setProperty('--rail-h', `${tools.offsetHeight}px`)).observe(tools);
  const preload = () => {
    if (desktop.matches) projects.filter(project => project.frames.length).slice(0, 12).forEach(project => prime(project.frames[0].src));
  };
  if ('requestIdleCallback' in window) requestIdleCallback(preload, { timeout: 500 });
  else setTimeout(preload, 160);
}
