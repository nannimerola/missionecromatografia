const search = document.querySelector('.search');
const field = document.querySelector('#search');
const resultCount = document.querySelector('#result-count');
const noResults = document.querySelector('#no-results');
const subjects = Array.from(document.querySelectorAll('.subject'), section => {
  const details = section.querySelector('details');
  return {
    section,
    details,
    wasOpen: false,
    cards: Array.from(section.querySelectorAll('.card'), card => ({
      element: card,
      text: normalize(card.dataset.title),
      archived: details?.contains(card) ?? false,
    })),
  };
});

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

let filtering = false;
field.addEventListener('input', () => {
  const query = normalize(field.value).trim();
  const terms = query ? query.split(/\s+/) : [];
  let visible = 0;
  for (const subject of subjects) {
    const {section, details, cards} = subject;
    if (details && !filtering && query) subject.wasOpen = details.open;
    let active = 0;
    let archived = 0;
    for (const card of cards) {
      const match = terms.every(term => card.text.includes(term));
      card.element.hidden = !match;
      if (match) {
        active += 1;
        if (card.archived) archived += 1;
      }
    }
    if (details) {
      details.hidden = archived === 0;
      details.querySelector('summary span').textContent = archived;
      if (query && archived) details.open = true;
      if (!query && filtering) details.open = subject.wasOpen;
    }
    section.hidden = active === 0;
    visible += active;
  }
  filtering = Boolean(query);
  resultCount.textContent = visible === 1 ? '1 risorsa' : `${visible} risorse`;
  noResults.hidden = visible !== 0;
});
search.hidden = false;
