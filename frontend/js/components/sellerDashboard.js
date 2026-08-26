/**
 * Seller & Admin Dashboard Component
 * Full store management, product CRUD, and orders processing.
 */

import { state } from '../state.js';
import { api } from '../api.js';
import { showToast } from './toast.js';
import { getProductImage } from './productCard.js';

export async function renderSellerDashboard() {
  const container = document.getElementById('seller-dashboard-view');
  if (!container) return;

  const isAuth = state.isAuthenticated;
  const user = state.user;

  if (!isAuth) {
    container.innerHTML = `
      <div class="py-16 px-4 text-center bg-white rounded-3xl border border-slate-200">
        <div class="w-16 h-16 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center mx-auto mb-4">
          <i data-lucide="lock" class="w-8 h-8"></i>
        </div>
        <h3 class="text-xl font-bold text-slate-900 mb-2">Требуется авторизация</h3>
        <p class="text-xs text-slate-500 max-w-sm mx-auto mb-6">
          Войдите в систему или зарегистрируйтесь, чтобы получить доступ к панели продавца.
        </p>
        <button id="seller-login-prompt-btn" class="px-6 py-3 rounded-xl bg-violet-600 text-white font-bold text-sm hover:bg-violet-700 shadow-md">
          Войти в аккаунт
        </button>
      </div>
    `;
    document.getElementById('seller-login-prompt-btn')?.addEventListener('click', () => state.setModal('auth'));
    if (window.lucide) window.lucide.createIcons({ root: container });
    return;
  }

  // Load seller store
  let store = state.sellerStore;
  if (!store && (user.role === 'seller' || user.role === 'admin')) {
    store = await state.loadSellerStore();
  }

  // If user has no store yet, show Store Creation screen
  if (!store) {
    container.innerHTML = `
      <div class="max-w-xl mx-auto py-12 px-6 bg-white rounded-3xl border border-slate-200 shadow-sm text-center">
        <div class="w-16 h-16 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center mx-auto mb-4">
          <i data-lucide="store" class="w-8 h-8"></i>
        </div>
        <h3 class="text-2xl font-extrabold text-slate-900 mb-2">Откройте свой магазин в NEXO.Shop</h3>
        <p class="text-xs text-slate-500 mb-8 max-w-md mx-auto">
          Начните продавать товары миллионам покупателей прямо сейчас. Создайте витрину и загрузите первые товары!
        </p>

        <form id="create-store-form" class="space-y-4 text-left">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1.5">Название магазина</label>
            <input 
              type="text" 
              id="store-name-input" 
              required 
              placeholder="Например: Galaxy Electronics, NEXO Store" 
              class="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1.5">Описание магазина</label>
            <textarea 
              id="store-desc-input" 
              rows="3" 
              placeholder="Расскажите о вашем магазине, гарантиях и товарах..." 
              class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            ></textarea>
          </div>

          <button 
            type="submit" 
            id="store-submit-btn" 
            class="w-full py-3.5 rounded-xl bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white font-bold text-sm shadow-md shadow-violet-600/25 flex items-center justify-center gap-2"
          >
            <i data-lucide="plus-circle" class="w-4 h-4"></i>
            <span>Создать магазин и начать продажи</span>
          </button>
        </form>
      </div>
    `;

    const form = document.getElementById('create-store-form');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('store-name-input').value.trim();
      const desc = document.getElementById('store-desc-input').value.trim();
      const btn = document.getElementById('store-submit-btn');

      btn.disabled = true;
      btn.textContent = 'Создание...';

      try {
        await api.createStore(name, desc);
        showToast('Магазин успешно создан! Добро пожаловать!', 'success');
        await state.initAuth();
        await renderSellerDashboard();
      } catch (err) {
        showToast(err.message || 'Ошибка создания магазина', 'error');
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    if (window.lucide) window.lucide.createIcons({ root: container });
    return;
  }

  // Load store products
  let storeProducts = [];
  try {
    storeProducts = await api.getStoreProducts(store.id);
  } catch (e) {
    console.error('Failed to load store products:', e);
  }

  const categories = state.categories;

  container.innerHTML = `
    <div class="space-y-8">
      
      <!-- Top Store Info Banner -->
      <div class="bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-purple-600 text-white flex items-center justify-center font-black text-2xl shadow-lg shadow-violet-600/30 shrink-0">
            ${store.name.substring(0, 1).toUpperCase()}
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h2 class="text-xl sm:text-2xl font-extrabold">${store.name}</h2>
              <span class="px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 text-[10px] font-bold uppercase border border-violet-400/30">
                Верифицирован
              </span>
            </div>
            <p class="text-xs text-slate-300 mt-1 max-w-xl">${store.description || 'Официальный магазин на маркетплейсе NEXO.Shop.'}</p>
            <span class="text-[11px] text-slate-400 mt-1 block">ID магазина: #${store.id} • Владелец: ${user.email}</span>
          </div>
        </div>

        <div class="flex items-center gap-3 w-full md:w-auto">
          <button id="add-product-btn" class="flex-1 md:flex-none px-5 py-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-violet-600/30 transition-all active:scale-95">
            <i data-lucide="plus" class="w-4 h-4"></i>
            <span>Добавить товар</span>
          </button>
          <button id="manage-cats-btn" class="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs sm:text-sm flex items-center gap-2 transition-all">
            <i data-lucide="folder-plus" class="w-4 h-4 text-violet-400"></i>
            <span>Категории</span>
          </button>
        </div>
      </div>

      <!-- Stats Counters -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div class="bg-white p-5 rounded-2xl border border-slate-200/80">
          <div class="text-xs font-semibold text-slate-500 mb-1">Всего товаров</div>
          <div class="text-2xl font-black text-slate-900">${storeProducts.length}</div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200/80">
          <div class="text-xs font-semibold text-slate-500 mb-1">Общий остаток</div>
          <div class="text-2xl font-black text-violet-600">
            ${storeProducts.reduce((sum, p) => sum + (p.stock || 0), 0)} шт.
          </div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200/80">
          <div class="text-xs font-semibold text-slate-500 mb-1">Оценка магазина</div>
          <div class="text-2xl font-black text-amber-500 flex items-center gap-1">
            <span>5.0</span>
            <i data-lucide="star" class="w-4 h-4 fill-amber-400 text-amber-400"></i>
          </div>
        </div>
        <div class="bg-white p-5 rounded-2xl border border-slate-200/80">
          <div class="text-xs font-semibold text-slate-500 mb-1">Статус витрины</div>
          <div class="text-xs font-extrabold text-violet-700 bg-violet-50 px-2.5 py-1 rounded-lg inline-block border border-violet-200/50">
            Активна
          </div>
        </div>
      </div>

      <!-- Products Management Section -->
      <div class="bg-white rounded-3xl border border-slate-200/80 p-6">
        <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h3 class="text-lg font-bold text-slate-900">Товары магазина</h3>
            <p class="text-xs text-slate-500">Управляйте каталогом, обновляйте остатки и цены</p>
          </div>
          <div class="text-xs font-semibold text-slate-400">
            Показано товаров: ${storeProducts.length}
          </div>
        </div>

        ${storeProducts.length === 0 ? `
          <div class="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <div class="w-12 h-12 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center mx-auto mb-3">
              <i data-lucide="package-plus" class="w-6 h-6"></i>
            </div>
            <h4 class="text-sm font-bold text-slate-800 mb-1">У вас пока нет товаров</h4>
            <p class="text-xs text-slate-500 max-w-xs mx-auto mb-4">
              Нажмите кнопку ниже, чтобы опубликовать ваш первый товар в NEXO.Shop!
            </p>
            <button id="add-first-product-btn" class="px-4 py-2 rounded-xl bg-violet-600 text-white font-bold text-xs hover:bg-violet-700 shadow-md shadow-violet-600/20">
              + Добавить первый товар
            </button>
          </div>
        ` : `
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-400">
                  <th class="py-3 px-4">Товар</th>
                  <th class="py-3 px-4">Категория</th>
                  <th class="py-3 px-4">Цена</th>
                  <th class="py-3 px-4">На складе</th>
                  <th class="py-3 px-4 text-right">Действия</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-sm">
                ${storeProducts.map(p => {
                  const cat = categories.find(c => c.id === p.category_id);
                  const img = getProductImage(p, cat?.name || '');
                  return `
                    <tr class="hover:bg-slate-50/70 transition-colors">
                      <td class="py-3 px-4 flex items-center gap-3">
                        <img src="${img}" alt="${p.name}" class="w-10 h-10 rounded-xl object-cover border border-slate-100 shrink-0" />
                        <div>
                          <div class="font-bold text-slate-900 text-xs sm:text-sm line-clamp-1">${p.name}</div>
                          <div class="text-[11px] text-slate-400 line-clamp-1">${p.description || 'Без описания'}</div>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <span class="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                          ${cat ? cat.name : 'Без категории'}
                        </span>
                      </td>
                      <td class="py-3 px-4 font-black text-slate-900 text-sm">
                        ${p.price.toLocaleString()} сом
                      </td>
                      <td class="py-3 px-4">
                        <span class="text-xs font-bold ${p.stock <= 0 ? 'text-rose-600 bg-rose-50' : 'text-violet-700 bg-violet-50'} px-2 py-0.5 rounded-md">
                          ${p.stock} шт.
                        </span>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-2">
                          <button class="edit-prod-btn p-2 rounded-xl text-slate-500 hover:text-violet-600 hover:bg-violet-50 transition-colors" data-id="${p.id}" title="Редактировать">
                            <i data-lucide="pencil" class="w-4 h-4"></i>
                          </button>
                          <button class="delete-prod-btn p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors" data-id="${p.id}" data-name="${p.name}" title="Удалить">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>

    </div>
  `;

  initSellerEvents(store);
  if (window.lucide) window.lucide.createIcons({ root: container });
}

function initSellerEvents(store) {
  const addBtn = document.getElementById('add-product-btn');
  const addFirstBtn = document.getElementById('add-first-product-btn');
  const manageCatsBtn = document.getElementById('manage-cats-btn');

  const openAddModal = () => {
    state.setModal('productForm', { mode: 'create', storeId: store.id });
  };

  addBtn?.addEventListener('click', openAddModal);
  addFirstBtn?.addEventListener('click', openAddModal);
  manageCatsBtn?.addEventListener('click', () => {
    state.setModal('categoryModal');
  });

  // Edit product
  document.querySelectorAll('.edit-prod-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = Number(btn.dataset.id);
      try {
        const product = await api.getProduct(id);
        state.setModal('productForm', { mode: 'edit', storeId: store.id, product });
      } catch (err) {
        showToast('Не удалось загрузить данные товара', 'error');
      }
    });
  });

  // Delete product with confirmation
  document.querySelectorAll('.delete-prod-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = Number(btn.dataset.id);
      const name = btn.dataset.name;
      if (confirm(`Вы уверены, что хотите удалить товар «${name}»?`)) {
        try {
          await api.deleteProduct(id);
          showToast(`Товар «${name}» успешно удален`, 'success');
          
          // Refresh global products & re-render dashboard
          const allProds = await api.getProducts();
          state.setProducts(allProds);
          await renderSellerDashboard();
        } catch (err) {
          showToast(err.message || 'Ошибка удаления товара', 'error');
        }
      }
    });
  });
}
