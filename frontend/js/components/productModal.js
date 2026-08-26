/**
 * Product & Category Modals (Create / Edit Product & Create Category)
 */

import { state } from '../state.js';
import { api } from '../api.js';
import { showToast } from './toast.js';
import { renderSellerDashboard } from './sellerDashboard.js';

export function renderProductModals() {
  const container = document.getElementById('product-modals-container');
  if (!container) return;

  container.innerHTML = `
    <!-- Product Form Modal (Create / Edit) -->
    <div id="product-form-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm hidden transition-all">
      <div class="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden fade-in">
        
        <div class="p-6 pb-4 border-b border-slate-100 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <i data-lucide="package-plus" class="w-5 h-5"></i>
            </div>
            <div>
              <h3 id="product-modal-title" class="text-base font-bold text-slate-900">Добавить новый товар</h3>
              <p class="text-xs text-slate-500">Заполните информацию о товаре</p>
            </div>
          </div>
          <button id="close-product-modal-btn" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <form id="product-form" class="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div id="product-form-error" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"></div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Название товара *</label>
            <input 
              type="text" 
              id="prod-name-input" 
              required 
              placeholder="Например: Смартфон Galaxy S24 Ultra 512GB" 
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Категория *</label>
              <select 
                id="prod-category-select" 
                required 
                class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
              >
                <!-- Populated dynamically -->
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Остаток на складе (шт) *</label>
              <input 
                type="number" 
                id="prod-stock-input" 
                required 
                min="0" 
                value="10" 
                placeholder="10" 
                class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Цена (в сомони) *</label>
            <div class="relative">
              <input 
                type="number" 
                id="prod-price-input" 
                required 
                min="1" 
                step="0.01" 
                placeholder="2500" 
                class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
              />
              <span class="absolute right-4 top-2.5 text-xs font-bold text-slate-400">сом</span>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Описание товара</label>
            <textarea 
              id="prod-desc-input" 
              rows="3" 
              placeholder="Характеристики, гарантия, особенности товара..." 
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            ></textarea>
          </div>

          <button 
            type="submit" 
            id="prod-submit-btn" 
            class="w-full py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white font-bold text-sm shadow-md shadow-violet-600/25 flex items-center justify-center gap-2 mt-4"
          >
            <i data-lucide="check" class="w-4 h-4"></i>
            <span id="prod-submit-btn-text">Сохранить товар</span>
          </button>
        </form>

      </div>
    </div>

    <!-- Category Modal -->
    <div id="category-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm hidden transition-all">
      <div class="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 fade-in">
        <div class="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
          <h4 class="text-base font-bold text-slate-900">Создать категорию</h4>
          <button id="close-cat-modal-btn" class="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <form id="category-form" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Название категории</label>
            <input 
              type="text" 
              id="cat-name-input" 
              required 
              placeholder="Например: Смартфоны, Одежда, Фрукты" 
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            />
          </div>

          <button 
            type="submit" 
            class="w-full py-2.5 rounded-xl bg-violet-600 text-white font-bold text-xs hover:bg-violet-700 shadow-md shadow-violet-600/20 flex items-center justify-center gap-2"
          >
            <span>Добавить категорию</span>
          </button>
        </form>
      </div>
    </div>
  `;

  initProductModalsEvents();
  if (window.lucide) window.lucide.createIcons({ root: container });
}

function initProductModalsEvents() {
  const prodModal = document.getElementById('product-form-modal');
  const catModal = document.getElementById('category-modal');
  const closeProdBtn = document.getElementById('close-product-modal-btn');
  const closeCatBtn = document.getElementById('close-cat-modal-btn');
  const prodForm = document.getElementById('product-form');
  const catForm = document.getElementById('category-form');
  const errorBox = document.getElementById('product-form-error');

  closeProdBtn?.addEventListener('click', () => state.closeModal());
  closeCatBtn?.addEventListener('click', () => state.closeModal());

  // Category creation form
  catForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('cat-name-input').value.trim();
    if (!name) return;

    try {
      await api.createCategory(name);
      showToast(`Категория «${name}» успешно создана!`, 'success');
      
      const newCats = await api.getCategories();
      state.setCategories(newCats);
      state.closeModal();
    } catch (err) {
      showToast(err.message || 'Ошибка создания категории', 'error');
    }
  });

  // Product form submission
  prodForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.classList.add('hidden');

    const modalData = state.modalData || {};
    const mode = modalData.mode || 'create';
    const storeId = modalData.storeId;
    const product = modalData.product;

    const name = document.getElementById('prod-name-input').value.trim();
    const categoryId = Number(document.getElementById('prod-category-select').value);
    const stock = Number(document.getElementById('prod-stock-input').value);
    const price = Number(document.getElementById('prod-price-input').value);
    const description = document.getElementById('prod-desc-input').value.trim();

    const submitBtn = document.getElementById('prod-submit-btn');
    submitBtn.disabled = true;

    try {
      if (mode === 'create') {
        await api.createProduct({
          store_id: storeId,
          category_id: categoryId,
          name,
          description,
          price,
          stock,
        });
        showToast(`Товар «${name}» успешно добавлен!`, 'success');
      } else {
        await api.updateProduct(product.id, {
          category_id: categoryId,
          name,
          description,
          price,
          stock,
        });
        showToast(`Товар «${name}» успешно обновлен!`, 'success');
      }

      state.closeModal();

      // Refresh products & reload seller dashboard
      const allProds = await api.getProducts();
      state.setProducts(allProds);
      await renderSellerDashboard();
    } catch (err) {
      errorBox.textContent = err.message || 'Ошибка при сохранении товара';
      errorBox.classList.remove('hidden');
    } finally {
      submitBtn.disabled = false;
    }
  });

  // Listen to modal state
  state.subscribe('modal_changed', ({ modal, data }) => {
    if (modal === 'productForm') {
      const mode = data?.mode || 'create';
      const prod = data?.product;

      document.getElementById('product-modal-title').textContent = mode === 'create' ? 'Добавить новый товар' : 'Редактировать товар';
      document.getElementById('prod-submit-btn-text').textContent = mode === 'create' ? 'Опубликовать товар' : 'Сохранить изменения';

      // Populate categories select
      const catSelect = document.getElementById('prod-category-select');
      catSelect.innerHTML = state.categories.map(c => `
        <option value="${c.id}" ${prod && prod.category_id === c.id ? 'selected' : ''}>${c.name}</option>
      `).join('');

      // Fill form values if edit mode
      document.getElementById('prod-name-input').value = prod ? prod.name : '';
      document.getElementById('prod-price-input').value = prod ? prod.price : '';
      document.getElementById('prod-stock-input').value = prod ? prod.stock : '10';
      document.getElementById('prod-desc-input').value = prod ? prod.description || '' : '';

      prodModal?.classList.remove('hidden');
    } else {
      prodModal?.classList.add('hidden');
    }

    if (modal === 'categoryModal') {
      catModal?.classList.remove('hidden');
    } else {
      catModal?.classList.add('hidden');
    }
  });
}
