/**
 * Wishlist Drawer Component (Favorites)
 */

import { state } from '../state.js';
import { showToast } from './toast.js';
import { getProductImage } from './productCard.js';

export function renderWishlistDrawer() {
  const container = document.getElementById('wishlist-drawer-container');
  if (!container) return;

  const wishlist = state.wishlist;
  const count = wishlist.length;

  container.innerHTML = `
    <div id="wishlist-drawer" class="fixed inset-0 z-50 overflow-hidden hidden">
      <!-- Backdrop -->
      <div id="wishlist-backdrop" class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"></div>

      <div class="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div class="w-screen max-w-md bg-white shadow-2xl flex flex-col slide-in-right">
          
          <!-- Header -->
          <div class="p-6 border-b border-slate-100 flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
                <i data-lucide="heart" class="w-5 h-5 fill-rose-500"></i>
              </div>
              <div>
                <h3 class="text-base font-bold text-slate-900">Избранное</h3>
                <p class="text-xs text-slate-500">${count} сохраненных товаров</p>
              </div>
            </div>
            <button id="close-wishlist-btn" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center transition-colors">
              <i data-lucide="x" class="w-4 h-4"></i>
            </button>
          </div>

          <!-- Items List -->
          <div class="flex-1 overflow-y-auto p-6 space-y-4">
            ${wishlist.length === 0 ? `
              <div class="h-full flex flex-col items-center justify-center text-center py-12">
                <div class="w-20 h-20 rounded-full bg-rose-50 text-rose-300 flex items-center justify-center mb-4">
                  <i data-lucide="heart-off" class="w-10 h-10"></i>
                </div>
                <h4 class="text-base font-bold text-slate-800 mb-1">Список пуст</h4>
                <p class="text-xs text-slate-500 max-w-xs mb-6">
                  Нажимайте на сердечко на карточке любого товара, чтобы сохранить его в избранное!
                </p>
                <button id="wishlist-go-catalog-btn" class="px-5 py-2.5 rounded-xl bg-violet-600 text-white font-bold text-xs hover:bg-violet-700 shadow-md shadow-violet-600/20">
                  Перейти в каталог
                </button>
              </div>
            ` : `
              ${wishlist.map(product => {
                const img = getProductImage(product);
                const isOutOfStock = product.stock <= 0;
                return `
                  <div class="flex gap-3.5 p-3 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors" data-product-id="${product.id}">
                    <img 
                      src="${img}" 
                      alt="${product.name}" 
                      class="w-16 h-16 rounded-xl object-cover bg-white border border-slate-100 shrink-0"
                    />

                    <div class="flex-1 flex flex-col justify-between">
                      <div>
                        <div class="flex items-start justify-between gap-2">
                          <h5 class="text-xs font-bold text-slate-800 line-clamp-1">${product.name}</h5>
                          <button class="wishlist-remove-item-btn text-slate-400 hover:text-rose-500 transition-colors" data-id="${product.id}">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                          </button>
                        </div>
                        <div class="flex items-baseline gap-1 mt-0.5">
                          <span class="text-xs font-extrabold text-slate-900">${product.price.toLocaleString()}</span>
                          <span class="text-[10px] font-bold text-slate-500">сом</span>
                        </div>
                      </div>

                      <div class="pt-2">
                        ${isOutOfStock ? `
                          <span class="text-[10px] text-rose-500 font-bold">Нет в наличии</span>
                        ` : `
                          <button class="wishlist-move-to-cart-btn w-full py-1.5 px-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 shadow-sm" data-id="${product.id}">
                            <i data-lucide="shopping-bag" class="w-3 h-3"></i>
                            <span>В корзину</span>
                          </button>
                        `}
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            `}
          </div>

        </div>
      </div>
    </div>
  `;

  initWishlistDrawerEvents();
  if (window.lucide) window.lucide.createIcons({ root: container });
}

function initWishlistDrawerEvents() {
  const drawer = document.getElementById('wishlist-drawer');
  const backdrop = document.getElementById('wishlist-backdrop');
  const closeBtn = document.getElementById('close-wishlist-btn');
  const goCatalogBtn = document.getElementById('wishlist-go-catalog-btn');

  const closeWishlist = () => state.closeModal();

  closeBtn?.addEventListener('click', closeWishlist);
  backdrop?.addEventListener('click', closeWishlist);
  goCatalogBtn?.addEventListener('click', () => {
    closeWishlist();
    state.setView('catalog');
  });

  document.querySelectorAll('.wishlist-remove-item-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      state.removeFromWishlist(id);
      showToast('Товар удален из избранного', 'info');
    });
  });

  document.querySelectorAll('.wishlist-move-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const product = state.wishlist.find(p => p.id === id);
      if (product) {
        state.addToCart(product, 1);
        state.removeFromWishlist(id);
        showToast(`«${product.name}» перемещен в корзину`, 'success');
      }
    });
  });

  // Listen to modal state
  state.subscribe('modal_changed', ({ modal }) => {
    if (modal === 'wishlist') {
      drawer?.classList.remove('hidden');
    } else {
      drawer?.classList.add('hidden');
    }
  });
}
