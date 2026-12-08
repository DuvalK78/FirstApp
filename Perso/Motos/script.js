document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);

  const searchInput = $('search-input');
  const brandSelect = $('brand-select');
  const resetBtn = $('reset-filters-btn');
  const grid = $('moto-grid');
  const filterButtons = [...document.querySelectorAll('.filter-btn')];

  // Minuscules et sans accents
  const normalize = (text) =>
    text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // Sans espaces ni tirets : "s1000 rr" trouve "S1000RR"
  const compact = (text) => normalize(text).replace(/[\s\-]/g, '');

  // Lit la valeur d'une caractéristique ("197/207 ch" donne 197, "?" donne NaN)
  function readSpec(card, label) {
    const item = [...card.querySelectorAll('.specs li')].find((li) =>
      normalize(li.querySelector('strong').textContent).startsWith(label)
    );
    if (!item) return NaN;
    const value = item.textContent.slice(item.querySelector('strong').textContent.length);
    return parseFloat(value.replace(',', '.'));
  }

  // Chaque carte est analysée une seule fois au chargement
  const motos = [...document.querySelectorAll('.card')].map((card, index) => {
    const name = card.querySelector('h2').textContent.trim();
    const brandLine = card.querySelector('.brand').textContent.trim();
    const power = readSpec(card, 'puissance');
    const weight = readSpec(card, 'poids');

    const img = card.querySelector('img');
    img.alt = `${brandLine.split('—')[0].trim()} ${name}`;
    const showFallback = () => card.querySelector('.card-image').classList.add('image-error');
    img.addEventListener('error', showFallback);
    if (img.complete && img.naturalWidth === 0 && img.loading !== 'lazy') showFallback();

    return {
      card,
      index,
      name,
      category: card.dataset.category,
      brand: card.dataset.brand,
      text: normalize(card.textContent),
      title: compact(`${brandLine.split('—')[0]}${name}`),
      power,
      weight,
      ratio: weight / power, // calculé, utilisé pour le tri uniquement
      seat: readSpec(card, 'selle'),
    };
  });

  /* --- Éléments ajoutés à la page --- */
  const sortSelect = document.createElement('select');
  sortSelect.id = 'sort-select';
  sortSelect.setAttribute('aria-label', 'Trier les motos');
  sortSelect.innerHTML = `
    <option value="default">Tri par défaut</option>
    <option value="name">Nom (A → Z)</option>
    <option value="power">Puissance (décroissante)</option>
    <option value="weight">Poids (croissant)</option>
    <option value="ratio">Poids/puissance (meilleur d'abord)</option>
    <option value="seat">Selle (la plus basse d'abord)</option>`;
  resetBtn.before(sortSelect);

  const emptyMessage = document.createElement('p');
  emptyMessage.className = 'empty-message';
  emptyMessage.textContent = 'Aucune moto ne correspond à ces critères.';
  emptyMessage.hidden = true;
  grid.after(emptyMessage);

  searchInput.type = 'search';
  searchInput.setAttribute('aria-label', 'Rechercher un modèle ou une marque');
  brandSelect.setAttribute('aria-label', 'Filtrer par marque');
  document.querySelector('.stats-bar').setAttribute('aria-live', 'polite');

  /* --- Filtrage, tri et compteurs --- */
  let activeCategory = 'all';

  const sorters = {
    default: (a, b) => a.index - b.index,
    name: (a, b) => a.name.localeCompare(b.name, 'fr', { numeric: true }),
    power: (a, b) => compare(b.power, a.power, a, b),
    weight: (a, b) => compare(a.weight, b.weight, a, b),
    ratio: (a, b) => compare(a.ratio, b.ratio, a, b),
    seat: (a, b) => compare(a.seat, b.seat, a, b),
  };

  // Les valeurs inconnues sont toujours placées à la fin
  function compare(x, y, a, b) {
    const xMissing = Number.isNaN(x);
    const yMissing = Number.isNaN(y);
    if (xMissing || yMissing) {
      const aMissing = [a.power, a.weight, a.seat].some(Number.isNaN);
      const bMissing = [b.power, b.weight, b.seat].some(Number.isNaN);
      return Number(aMissing) - Number(bMissing) || a.index - b.index;
    }
    return x - y || a.index - b.index;
  }

  function update() {
    const terms = normalize(searchInput.value).split(/\s+/).filter(Boolean);
    const wholeQuery = compact(searchInput.value);
    const brand = brandSelect.value;
    const counts = {};
    let total = 0;

    motos.forEach((moto) => {
      const matchesSearch =
        terms.every((term) => moto.text.includes(term)) ||
        (wholeQuery !== '' && moto.title.includes(wholeQuery));
      const visible =
        matchesSearch &&
        (activeCategory === 'all' || moto.category === activeCategory) &&
        (brand === 'all' || moto.brand === brand);

      moto.card.hidden = !visible;
      if (visible) {
        total++;
        counts[moto.category] = (counts[moto.category] || 0) + 1;
        counts[moto.brand] = (counts[moto.brand] || 0) + 1;
      }
    });

    // Tous les compteurs "count-xxx" sont mis à jour automatiquement
    document.querySelectorAll('[id^="count-"]').forEach((el) => {
      const key = el.id.replace('count-', '');
      el.textContent = key === 'total' ? total : counts[key] || 0;
    });

    filterButtons.forEach((btn) => {
      const active = btn.dataset.category === activeCategory;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active);
    });

    emptyMessage.hidden = total > 0;
  }

  function sortCards() {
    const sorter = sorters[sortSelect.value];
    grid.append(...[...motos].sort(sorter).map((moto) => moto.card));
  }

  /* --- Événements --- */
  searchInput.addEventListener('input', update);
  brandSelect.addEventListener('change', update);
  sortSelect.addEventListener('change', sortCards);

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.category;
      update();
    });
  });

  resetBtn.addEventListener('click', () => {
    searchInput.value = '';
    brandSelect.value = 'all';
    sortSelect.value = 'default';
    activeCategory = 'all';
    sortCards();
    update();
  });

  update();
});
