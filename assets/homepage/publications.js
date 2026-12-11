const section = document.getElementById('publications').closest('section');
const controls = section.querySelector('.work-sort');
const buttons = [...controls.querySelectorAll('button')];
const publications = [...section.querySelectorAll('.work')];

function byDate(a, b) {
  return b.dataset.date.localeCompare(a.dataset.date);
}

function sortPublications(button) {
  const firstAuthor = button.dataset.sort === 'author';
  const sorted = [...publications].sort((a, b) => {
    if (firstAuthor) {
      const rank = Number(b.hasAttribute('data-first-author')) - Number(a.hasAttribute('data-first-author'));
      if (rank !== 0) return rank;
    }
    return byDate(a, b);
  });

  section.append(...sorted);
  for (const control of buttons) {
    control.setAttribute('aria-pressed', String(control === button));
  }
}

for (const button of buttons) {
  button.addEventListener('click', () => sortPublications(button));
}

sortPublications(buttons[0]);
controls.hidden = false;
