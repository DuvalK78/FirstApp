document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('search-input');
  const brandSelect = document.getElementById('brand-select');
  const sortSelect = document.getElementById('sort-select');
  const resetBtn = document.getElementById('reset-filters-btn');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const motoGrid = document.getElementById('moto-grid');
  const cards = Array.from(document.querySelectorAll('.card'));
  const noResultsMsg = document.getElementById('no-results');
  const scrollTopBtn = document.getElementById('scroll-top-btn');

  // Sauvegarde de l'ordre initial
  cards.forEach((card, index) => {
    card.dataset.originalIndex = index;
  });

  // Éléments des compteurs
  const countTotal = document.getElementById('count-total');
  const categoryCounters = {
    sportive: document.getElementById('count-sportive'),
    roadster: document.getElementById('count-roadster'),
    adventure: document.getElementById('count-adventure'),
    sportgt: document.getElementById('count-sportgt')
  };
  const brandCounters = {
    aprilia: document.getElementById('count-aprilia'),
    bmw: document.getElementById('count-bmw'),
    ducati: document.getElementById('count-ducati'),
    honda: document.getElementById('count-honda'),
    kawasaki: document.getElementById('count-kawasaki'),
    suzuki: document.getElementById('count-suzuki'),
    yamaha: document.getElementById('count-yamaha')
  };

  let activeCategory = 'all';

  // Extrait une valeur numérique depuis les specs d'une carte (ex: "Puissance :" -> 220)
  function getSpecValue(card, label) {
    const items = card.querySelectorAll('.specs li');
    for (const item of items) {
      if (item.textContent.includes(label)) {
        const match = item.textContent.replace(label, '').match(/[\d.]+/);
        return match ? parseFloat(match[0]) : 0;
      }
    }
    return 0;
  }

  function sortCards() {
    const sortValue = sortSelect.value;

    const sorted = [...cards].sort((a, b) => {
      if (sortValue === 'default') {
        return Number(a.dataset.originalIndex) - Number(b.dataset.originalIndex);
      }
      if (sortValue === 'power-desc') {
        return getSpecValue(b, 'Puissance :') - getSpecValue(a, 'Puissance :');
      }
      if (sortValue === 'power-asc') {
        return getSpecValue(a, 'Puissance :') - getSpecValue(b, 'Puissance :');
      }
      if (sortValue === 'weight-asc') {
        return getSpecValue(a, 'Poids :') - getSpecValue(b, 'Poids :');
      }
      if (sortValue === 'cc-desc') {
        return getSpecValue(b, 'Cylindrée :') - getSpecValue(a, 'Cylindrée :');
      }
      return 0;
    });

    sorted.forEach(card => motoGrid.appendChild(card));
  }

  function filterAndCount() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedBrand = brandSelect.value.toLowerCase();

    let visibleTotal = 0;
    const catCounts = { sportive: 0, roadster: 0, adventure: 0, sportgt: 0 };
    const brandCounts = {
      aprilia: 0, bmw: 0, ducati: 0, honda: 0,
      kawasaki: 0, suzuki: 0, yamaha: 0
    };

    cards.forEach(card => {
      const category = card.getAttribute('data-category') || '';
      const brand = card.getAttribute('data-brand') || '';
      const cardText = card.textContent.toLowerCase();

      const matchesSearch = cardText.includes(searchTerm);
      const matchesCategory = (activeCategory === 'all' || category === activeCategory);
      const matchesBrand = (selectedBrand === 'all' || brand === selectedBrand);

      if (matchesSearch && matchesCategory && matchesBrand) {
        card.style.display = 'flex';
        visibleTotal++;
        if (category in catCounts) catCounts[category]++;
        if (brand in brandCounts) brandCounts[brand]++;
      } else {
        card.style.display = 'none';
      }
    });

    countTotal.textContent = visibleTotal;
    Object.keys(categoryCounters).forEach(key => {
      categoryCounters[key].textContent = catCounts[key];
    });
    Object.keys(brandCounters).forEach(key => {
      brandCounters[key].textContent = brandCounts[key];
    });

    noResultsMsg.hidden = visibleTotal > 0;
  }

  function resetAllFilters() {
    searchInput.value = '';
    brandSelect.value = 'all';
    sortSelect.value = 'default';
    activeCategory = 'all';

    filterButtons.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-category') === 'all');
    });

    sortCards();
    filterAndCount();
  }

  // Événements de filtrage et tri
  searchInput.addEventListener('input', filterAndCount);
  brandSelect.addEventListener('change', filterAndCount);
  sortSelect.addEventListener('change', sortCards);
  resetBtn.addEventListener('click', resetAllFilters);

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      activeCategory = button.getAttribute('data-category');
      filterAndCount();
    });
  });

  // Bouton retour en haut
  window.addEventListener('scroll', () => {
    scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
  });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  filterAndCount();
});
