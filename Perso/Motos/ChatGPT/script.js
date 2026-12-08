
/* =========================================================
   MON GARAGE VIRTUEL — Recherche, filtres et statistiques
   Les fiches motos restent entièrement dans le HTML.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('search-input');
  const brandSelect = document.getElementById('brand-select');
  const resetButton = document.getElementById('reset-filters-btn');
  const filterButtons = [...document.querySelectorAll('.filter-btn')];
  const cards = [...document.querySelectorAll('.card')];

  const counters = {
    total: document.getElementById('count-total'),
    categories: {
      sportive: document.getElementById('count-sportive'),
      roadster: document.getElementById('count-roadster'),
      adventure: document.getElementById('count-adventure'),
      sportgt: document.getElementById('count-sportgt')
    },
    brands: {
      aprilia: document.getElementById('count-aprilia'),
      bmw: document.getElementById('count-bmw'),
      ducati: document.getElementById('count-ducati'),
      honda: document.getElementById('count-honda'),
      kawasaki: document.getElementById('count-kawasaki'),
      suzuki: document.getElementById('count-suzuki'),
      yamaha: document.getElementById('count-yamaha')
    }
  };

  let activeCategory = 'all';

  // Uniformise la recherche : casse et accents ne font pas de différence.
  const normalize = value => value
    .toLocaleLowerCase('fr')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  // Message affiché si aucun modèle ne correspond aux filtres.
  const emptyState = document.createElement('p');
  emptyState.className = 'empty-state';
  emptyState.textContent = 'Aucune moto ne correspond à votre recherche.';
  emptyState.hidden = true;

  const motoGrid = document.getElementById('moto-grid');
  if (motoGrid) {
    motoGrid.append(emptyState);
  } else if (cards.length > 0) {
    cards[0].parentElement?.append(emptyState);
  }

  function updateCounter(element, value) {
    if (element) element.textContent = value;
  }

  function filterAndCount() {
    const searchTerm = normalize(searchInput?.value || '');
    const selectedBrand = brandSelect?.value || 'all';

    const totals = {
      total: 0,
      categories: Object.fromEntries(
        Object.keys(counters.categories).map(key => [key, 0])
      ),
      brands: Object.fromEntries(
        Object.keys(counters.brands).map(key => [key, 0])
      )
    };

    cards.forEach(card => {
      const category = card.dataset.category || '';
      const brand = card.dataset.brand || '';
      const searchableText = normalize(card.textContent);

      const matchesSearch =
        !searchTerm || searchableText.includes(searchTerm);

      const matchesCategory =
        activeCategory === 'all' || category === activeCategory;

      const matchesBrand =
        selectedBrand === 'all' || brand === selectedBrand;

      const isVisible =
        matchesSearch && matchesCategory && matchesBrand;

      card.hidden = !isVisible;

      if (!isVisible) return;

      totals.total++;

      if (Object.hasOwn(totals.categories, category)) {
        totals.categories[category]++;
      }

      if (Object.hasOwn(totals.brands, brand)) {
        totals.brands[brand]++;
      }
    });

    updateCounter(counters.total, totals.total);

    Object.entries(counters.categories).forEach(([key, element]) => {
      updateCounter(element, totals.categories[key]);
    });

    Object.entries(counters.brands).forEach(([key, element]) => {
      updateCounter(element, totals.brands[key]);
    });

    emptyState.hidden = totals.total !== 0;
  }

  function setActiveCategory(category) {
    activeCategory = category;

    filterButtons.forEach(button => {
      const isActive = button.dataset.category === category;

      button.classList.toggle('active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
  }

  function resetAllFilters() {
    if (searchInput) searchInput.value = '';
    if (brandSelect) brandSelect.value = 'all';

    setActiveCategory('all');
    filterAndCount();

    searchInput?.focus();
  }

  searchInput?.addEventListener('input', filterAndCount);
  brandSelect?.addEventListener('change', filterAndCount);
  resetButton?.addEventListener('click', resetAllFilters);

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      setActiveCategory(button.dataset.category || 'all');
      filterAndCount();
    });
  });

  // Initialise l'état accessible des boutons et les compteurs.
  setActiveCategory('all');
  filterAndCount();
});
