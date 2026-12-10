const sections = [...document.querySelectorAll('.project-section')];
const filters = [...document.querySelectorAll('[data-filter]')];
const search = document.querySelector('.search');
const count = document.querySelector('#count');
const empty = document.querySelector('.empty');
const dialog = document.querySelector('dialog');
const detailTitle = dialog.querySelector('#detail-title');
const detailDescription = dialog.querySelector('.detail-description');
const detailActions = dialog.querySelector('.detail-actions');

const projects = sections.flatMap(section => [...section.querySelectorAll('.project')].map(card => ({
  card,
  title: card.querySelector('.project-open').textContent,
  detailsButton: card.querySelector('.project-details, button.project-open'),
  description: card.querySelector('.caption p').textContent,
  details: card.querySelector('template').content,
  section,
  category: section.dataset.category,
})));
let category = 'all';

function updateProjects() {
  const query = search.value.trim().toLowerCase();
  const visibleSections = new Set();
  let visible = 0;
  for (const project of projects) {
    const text = [project.title, project.description, project.details.textContent];
    const matches = (category === 'all' || category === project.category) &&
      text.join(' ').toLowerCase().includes(query);
    project.card.hidden = !matches;
    if (matches) {
      visibleSections.add(project.section);
      visible += 1;
    }
  }
  for (const section of sections) {
    section.hidden = !visibleSections.has(section);
  }
  count.textContent = `${visible} 個作品`;
  empty.hidden = visible > 0;
}

for (const filter of filters) {
  const total = document.createElement('span');
  total.className = 'filter-count';
  total.textContent = projects.filter(project =>
    filter.dataset.filter === 'all' || project.category === filter.dataset.filter
  ).length;
  filter.append(total);
  filter.addEventListener('click', () => {
    category = filter.dataset.filter;
    for (const button of filters) {
      button.setAttribute('aria-pressed', String(button === filter));
    }
    updateProjects();
  });
}
search.addEventListener('input', updateProjects);
updateProjects();

for (const project of projects) {
  project.detailsButton.addEventListener('click', () => {
    detailTitle.textContent = project.title;
    detailDescription.textContent = project.description;
    detailActions.replaceChildren(project.details.cloneNode(true));
    dialog.showModal();
  });
}

dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

const theme = document.querySelector('.theme');
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
  theme.textContent = dark ? '☀' : '☾';
}
try {
  applyTheme(localStorage.getItem('sahua-lab-theme') === 'dark');
} catch {
  applyTheme(false);
}
theme.addEventListener('click', () => {
  const dark = theme.getAttribute('aria-pressed') !== 'true';
  applyTheme(dark);
  try {
    localStorage.setItem('sahua-lab-theme', dark ? 'dark' : 'light');
  } catch {
    // The current page still honors the selected theme.
  }
});
