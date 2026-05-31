document.addEventListener('DOMContentLoaded', initCatalogPage);

const state = {
  items: [],
  query: '',
  category: 'all',
  sortBy: 'default',
  visibleCount: 4,
  perPage: 4,
  favorites: readFavorites()
};

async function initCatalogPage() {
  const catalog = document.querySelector('[data-catalog]');
  if (!catalog) return;

  initCatalogEvents();
  await loadAndRenderCatalog();
}

async function loadAndRenderCatalog() {
  try {
    showLoading(true);
    hideError();
    state.items = await loadItems();
    showLoading(false);
    applyCatalogState();
  } catch (error) {
    showLoading(false);
    showError(`Помилка: ${error.message}. Запустіть сайт через Live Server, бо fetch() не завжди працює при відкритті через file://.`);
  }
}

async function loadItems() {
  const response = await fetch('../data/items.json');
  if (!response.ok) {
    throw new Error('не вдалося завантажити data/items.json');
  }
  return response.json();
}

function initCatalogEvents() {
  document.querySelector('[data-search]')?.addEventListener('input', (event) => {
    state.query = event.target.value.trim().toLowerCase();
    state.visibleCount = state.perPage;
    applyCatalogState();
  });

  document.querySelector('[data-category]')?.addEventListener('change', (event) => {
    state.category = event.target.value;
    state.visibleCount = state.perPage;
    applyCatalogState();
  });

  document.querySelector('[data-sort]')?.addEventListener('change', (event) => {
    state.sortBy = event.target.value;
    applyCatalogState();
  });

  document.querySelector('[data-load-more]')?.addEventListener('click', () => {
    state.visibleCount += state.perPage;
    applyCatalogState();
  });

  document.querySelector('[data-catalog]')?.addEventListener('click', (event) => {
    const favoriteButton = event.target.closest('[data-favorite-id]');
    const detailsButton = event.target.closest('[data-details-id]');

    if (favoriteButton) {
      toggleFavorite(Number(favoriteButton.dataset.favoriteId));
      applyCatalogState();
    }

    if (detailsButton) {
      openDetailsModal(Number(detailsButton.dataset.detailsId));
    }
  });

  document.querySelectorAll('[data-close-details]').forEach((button) => {
    button.addEventListener('click', closeDetailsModal);
  });
}

function applyCatalogState() {
  const filtered = filterItems(state.items, state.query, state.category);
  const sorted = sortItems(filtered, state.sortBy);
  const visibleItems = sorted.slice(0, state.visibleCount);

  renderCards(visibleItems);
  renderResultInfo(sorted.length);
  renderEmptyState(sorted.length === 0);
  renderLoadMoreButton(sorted.length);
}

function filterItems(items, query, category) {
  return items.filter((item) => {
    const text = `${item.title} ${item.description}`.toLowerCase();
    const matchesQuery = !query || text.includes(query);
    const matchesCategory = category === 'all' || item.category === category;
    return matchesQuery && matchesCategory;
  });
}

function sortItems(items, sortBy) {
  const copy = [...items];

  if (sortBy === 'title-asc') {
    copy.sort((a, b) => a.title.localeCompare(b.title));
  }

  if (sortBy === 'rating-desc') {
    copy.sort((a, b) => b.rating - a.rating);
  }

  if (sortBy === 'price-asc') {
    copy.sort((a, b) => a.price - b.price);
  }

  if (sortBy === 'price-desc') {
    copy.sort((a, b) => b.price - a.price);
  }

  return copy;
}

function renderCards(items) {
  const catalog = document.querySelector('[data-catalog]');
  if (!catalog) return;

  catalog.innerHTML = items.map((item) => {
    const isFavorite = state.favorites.includes(item.id);

    return `
      <article class="catalog-card">
        <span class="catalog-badge">${item.category}</span>
        <h3>${item.title}</h3>
        <p>${item.description}</p>
        <div class="catalog-meta">
          <span>⭐ ${item.rating}</span>
          <span>${item.price} грн</span>
        </div>
        <p><strong>Рівень:</strong> ${item.level}</p>
        <div class="catalog-actions">
          <button type="button" data-details-id="${item.id}">Деталі</button>
          <button class="favorite-btn ${isFavorite ? 'is-favorite' : ''}" type="button" data-favorite-id="${item.id}">
            ${isFavorite ? 'В обраному' : 'В обране'}
          </button>
        </div>
      </article>
    `;
  }).join('');
}

function renderResultInfo(total) {
  const element = document.querySelector('[data-result-count]');
  if (!element) return;
  const favoriteCount = state.favorites.length;
  element.textContent = `Знайдено: ${total}. Обраних: ${favoriteCount}.`;
}

function renderEmptyState(isEmpty) {
  const empty = document.querySelector('[data-empty]');
  if (empty) empty.hidden = !isEmpty;
}

function renderLoadMoreButton(total) {
  const button = document.querySelector('[data-load-more]');
  if (!button) return;
  button.hidden = state.visibleCount >= total || total === 0;
}

function toggleFavorite(id) {
  if (state.favorites.includes(id)) {
    state.favorites = state.favorites.filter((itemId) => itemId !== id);
  } else {
    state.favorites.push(id);
  }

  saveFavorites(state.favorites);
}

function readFavorites() {
  return JSON.parse(localStorage.getItem('catalogFavorites') || '[]');
}

function saveFavorites(ids) {
  localStorage.setItem('catalogFavorites', JSON.stringify(ids));
}

function openDetailsModal(id) {
  const modal = document.querySelector('[data-details-modal]');
  const content = document.querySelector('[data-details-content]');
  const item = state.items.find((currentItem) => currentItem.id === id);

  if (!modal || !content || !item) return;

  content.innerHTML = `
    <h2 id="details-title">${item.title}</h2>
    <p><strong>Категорія:</strong> ${item.category}</p>
    <p><strong>Опис:</strong> ${item.description}</p>
    <p><strong>Рівень:</strong> ${item.level}</p>
    <p><strong>Рейтинг:</strong> ${item.rating}</p>
    <p><strong>Ціна:</strong> ${item.price} грн</p>
    <p><strong>Рекомендовано:</strong> ${item.featured ? 'Так' : 'Ні'}</p>
  `;

  modal.hidden = false;
}

function closeDetailsModal() {
  const modal = document.querySelector('[data-details-modal]');
  if (modal) modal.hidden = true;
}

function showLoading(isVisible) {
  const loading = document.querySelector('[data-loading]');
  if (loading) loading.hidden = !isVisible;
}

function showError(message) {
  const error = document.querySelector('[data-error]');
  if (!error) return;
  error.textContent = message;
  error.hidden = false;
}

function hideError() {
  const error = document.querySelector('[data-error]');
  if (error) error.hidden = true;
}
