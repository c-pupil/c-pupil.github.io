const section = document.getElementById('publications').closest('section');
const controls = section.querySelector('.work-sort');
const buttons = [...controls.querySelectorAll('button')];
const publications = [...section.querySelectorAll('.work')];
const authorRank = { first: 0, 'co-author': 2 };

function byDate(a, b) {
  return b.dataset.date.localeCompare(a.dataset.date);
}

function byAuthorship(a, b) {
  const rankA = authorRank[a.dataset.authorship] ?? 1;
  const rankB = authorRank[b.dataset.authorship] ?? 1;
  return rankA - rankB || byDate(a, b);
}

function sortPublications(button) {
  const firstAuthor = button.dataset.sort === 'author';
  const sorted = [...publications].sort(firstAuthor ? byAuthorship : byDate);

  section.append(...sorted);
  section.classList.toggle('first-author-view', firstAuthor);
  for (const control of buttons) {
    control.setAttribute('aria-pressed', String(control === button));
  }
}

for (const button of buttons) {
  button.addEventListener('click', () => sortPublications(button));
}

controls.hidden = false;
