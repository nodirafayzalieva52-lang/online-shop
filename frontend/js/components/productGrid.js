/**
 * Product Grid & Catalog Component (Hero Banner, Categories, Filters, Grid)
 */

import { state } from '../state.js';
import { createProductCard } from './productCard.js';

export function renderProductGrid() {
  const container = document.getElementById('main-catalog-view');
  if (!container) return;

  const categories = state.categories;
  const allProducts = state.products;
  const selectedCategory = state.selectedCategory;
  const searchQuery = state.searchQuery.toLowerCase();
  const sortBy = state.state.sortBy;

  // Filter products
  let filtered = allProducts.filter(product => {
    // Category match
    if (selectedCategory !== null && product.category_id !== selectedCategory) {
      return false;
    }
    // Search query match
    if (searchQuery) {
      const matchName = product.name.toLowerCase().includes(searchQuery);
      const matchDesc = (product.description || '').toLowerCase().includes(searchQuery);
      return matchName || matchDesc;
    }
    return true;
  });

  // Sort products
  if (sortBy === 'price_asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price_desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    // Default newest first
    filtered.sort((a, b) => (b.id || 0) - (a.id || 0));
  }

  container.innerHTML = `
    <!-- Hero Banner (NEXO.Shop Promo) -->
    ${!searchQuery && selectedCategory === null ? `
      <section class="mb-8">
        <div class="relative rounded-3xl overflow-hidden bg-gradient-to-r from-violet-950 via-purple-900 to-indigo-950 text-white shadow-xl shadow-purple-950/20 p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div class="max-w-xl z-10">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-900/80 text-violet-200 text-xs font-extrabold uppercase tracking-wider mb-4 border border-violet-500/30">
              <i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-300"></i>
              Специальное предложение
            </span>
            <h2 class="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-3">
              Рассрочка <span class="text-amber-300">0-0-12</span> на тысячи товаров в NEXO.Shop
            </h2>
            <p class="text-sm sm:text-base text-violet-100/90 mb-6 font-normal">
              Покупайте смартфоны, технику, продукты и одежду прямо сейчас. 0 сомони первый взнос, 0% переплат.
            </p>
            <div class="flex flex-wrap items-center gap-3">
              <button id="hero-promo-btn" class="px-6 py-3 rounded-2xl bg-white text-purple-950 font-bold text-sm hover:bg-violet-50 shadow-lg transition-all active:scale-95">
                Смотреть каталог
              </button>
              <div class="flex items-center gap-2 text-xs font-semibold text-violet-200 px-3">
                <i data-lucide="shield-check" class="w-4 h-4 text-violet-300"></i>
                Гарантия качества и быстрая доставка
              </div>
            </div>
          </div>

          <div class="relative flex items-center justify-center">
            <div class="w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-white/10 backdrop-blur-xl flex items-center justify-center p-6 border border-white/20 shadow-2xl">
              <div class="text-center">
                <span class="text-5xl sm:text-6xl font-black text-amber-300 block drop-shadow-md">0%</span>
                <span class="text-xs sm:text-sm font-bold uppercase tracking-wider text-violet-100 block mt-1">переплат на 12 мес</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    ` : ''}

    <!-- Categories Horizontal Pills -->
    <section id="category-pills-section" class="mb-8">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span>Категории товаров</span>
          <span class="text-xs font-semibold text-slate-400">(${categories.length})</span>
        </h3>
        ${selectedCategory !== null ? `
          <button id="reset-cat-btn" class="text-xs font-bold text-violet-600 hover:text-violet-700 flex items-center gap-1">
            <span>Показать все</span>
            <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
          </button>
        ` : ''}
      </div>

      <div class="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
        <button 
          class="category-pill shrink-0 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 flex items-center gap-2 ${
            selectedCategory === null 
              ? 'bg-violet-600 text-white shadow-md shadow-violet-600/25' 
              : 'bg-white text-slate-700 hover:bg-violet-50/60 hover:text-violet-700 border border-slate-200/80'
          }"
          data-category-id="all"
        >
          <i data-lucide="grid" class="w-4 h-4"></i>
          <span>Все категории</span>
        </button>

        ${categories.map(cat => {
          const isSelected = selectedCategory === cat.id;
          return `
            <button 
              class="category-pill shrink-0 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 flex items-center gap-2 ${
                isSelected 
                  ? 'bg-violet-600 text-white shadow-md shadow-violet-600/25' 
                  : 'bg-white text-slate-700 hover:bg-violet-50/60 hover:text-violet-700 border border-slate-200/80'
              }"
              data-category-id="${cat.id}"
            >
              <span>${cat.name}</span>
            </button>
          `;
        }).join('')}
      </div>
    </section>

    <!-- Filter & Sort Bar -->
    <section class="mb-6 flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80">
      <div class="flex items-center gap-2">
        <span class="text-sm font-bold text-slate-900">
          ${searchQuery ? `Поиск: «${searchQuery}»` : selectedCategory !== null ? categories.find(c => c.id === selectedCategory)?.name : 'Каталог товаров'}
        </span>
        <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
          Найдено: ${filtered.length}
        </span>
      </div>

      <div class="flex items-center gap-3">
        <label class="text-xs font-semibold text-slate-500">Сортировка:</label>
        <select id="sort-select" class="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500/20">
          <option value="default" ${sortBy === 'default' ? 'selected' : ''}>Сначала новинки</option>
          <option value="price_asc" ${sortBy === 'price_asc' ? 'selected' : ''}>Сначала дешевле</option>
          <option value="price_desc" ${sortBy === 'price_desc' ? 'selected' : ''}>Сначала дороже</option>
          <option value="name" ${sortBy === 'name' ? 'selected' : ''}>По названию (А-Я)</option>
        </select>
      </div>
    </section>

    <!-- Product Cards Grid -->
    <section id="products-grid-container" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-5 mb-12">
      <!-- Injected dynamically -->
    </section>

    <!-- Empty State -->
    ${filtered.length === 0 ? `
      <div class="py-16 px-4 text-center bg-white rounded-3xl border border-slate-100 mb-12">
        <div class="w-16 h-16 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center mx-auto mb-4">
          <i data-lucide="package-open" class="w-8 h-8"></i>
        </div>
        <h4 class="text-lg font-bold text-slate-900 mb-1">Товары не найдены</h4>
        <p class="text-xs text-slate-500 max-w-sm mx-auto mb-6">
          Попробуйте изменить категорию или поисковый запрос, либо сбросить фильтры.
        </p>
        <button id="empty-reset-btn" class="px-5 py-2.5 rounded-xl bg-violet-600 text-white font-bold text-xs hover:bg-violet-700 shadow-md shadow-violet-600/20">
          Сбросить фильтры
        </button>
      </div>
    ` : ''}
  `;

  // Render product cards into grid
  const gridContainer = container.querySelector('#products-grid-container');
  if (gridContainer && filtered.length > 0) {
    filtered.forEach(prod => {
      const card = createProductCard(prod, categories);
      gridContainer.appendChild(card);
    });
  }

  initProductGridEvents();
  if (window.lucide) window.lucide.createIcons({ root: container });
}

function initProductGridEvents() {
  // Category Pills Click
  const pills = document.querySelectorAll('.category-pill');
  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      const catId = pill.dataset.categoryId;
      state.setSelectedCategory(catId === 'all' ? null : Number(catId));
    });
  });

  // Reset category
  document.getElementById('reset-cat-btn')?.addEventListener('click', () => {
    state.setSelectedCategory(null);
  });

  // Empty state reset
  document.getElementById('empty-reset-btn')?.addEventListener('click', () => {
    state.setSelectedCategory(null);
    state.setSearchQuery('');
  });

  // Hero promo button
  document.getElementById('hero-promo-btn')?.addEventListener('click', () => {
    const grid = document.getElementById('products-grid-container');
    grid?.scrollIntoView({ behavior: 'smooth' });
  });

  // Sort dropdown
  const sortSelect = document.getElementById('sort-select');
  sortSelect?.addEventListener('change', (e) => {
    state.setSortBy(e.target.value);
  });
}
