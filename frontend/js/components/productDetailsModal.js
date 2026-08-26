/**
 * Product Details Modal Component
 */

import { state } from '../state.js';
import { showToast } from './toast.js';

export function renderProductDetailsModal() {
  const container = document.getElementById('product-details-modal-container');
  if (!container) return;

  container.innerHTML = `
    <div id="product-details-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm hidden transition-all">
      <div class="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden fade-in flex flex-col md:flex-row max-h-[90vh]">
        
        <!-- Image Box -->
        <div class="w-full md:w-1/2 bg-slate-50 p-6 flex items-center justify-center relative">
          <img id="detail-prod-img" src="" alt="" class="max-h-72 w-full object-contain rounded-2xl" />
          
          <button id="detail-close-btn" class="absolute top-4 left-4 md:hidden w-8 h-8 rounded-full bg-white/90 shadow flex items-center justify-center text-slate-500">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <!-- Info Area -->
        <div class="w-full md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto">
          <div>
            <div class="flex items-center justify-between gap-2 mb-2">
              <span id="detail-prod-category" class="text-xs font-bold text-violet-700 bg-violet-50 border border-violet-100/60 px-2.5 py-1 rounded-md"></span>
              <button id="detail-close-btn-desktop" class="hidden md:flex w-8 h-8 rounded-full bg-slate-100 items-center justify-center text-slate-500 hover:bg-slate-200">
                <i data-lucide="x" class="w-4 h-4"></i>
              </button>
            </div>

            <h3 id="detail-prod-title" class="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug mb-2"></h3>
            
            <p id="detail-prod-desc" class="text-xs text-slate-500 leading-relaxed mb-4"></p>

            <div class="flex items-center gap-3 mb-4">
              <span class="text-xs text-slate-400 font-semibold">Наличие:</span>
              <span id="detail-prod-stock" class="text-xs font-bold px-2 py-0.5 rounded-md"></span>
            </div>

            <div class="badge-installment p-2.5 rounded-xl mb-4 text-xs font-bold flex items-center gap-2">
              <i data-lucide="zap" class="w-4 h-4 text-amber-500 fill-amber-500"></i>
              <span id="detail-prod-installment"></span>
            </div>
          </div>

          <!-- Bottom Price & Cart Actions -->
          <div class="pt-4 border-t border-slate-100">
            <div class="flex items-baseline gap-1 mb-3">
              <span id="detail-prod-price" class="text-2xl font-black text-slate-900"></span>
              <span class="text-sm font-bold text-slate-500">сом</span>
            </div>

            <div class="flex items-center gap-2">
              <button 
                id="detail-add-cart-btn" 
                class="flex-1 py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white font-bold text-sm shadow-md shadow-violet-600/25 flex items-center justify-center gap-2"
              >
                <i data-lucide="shopping-bag" class="w-4 h-4"></i>
                <span>В корзину</span>
              </button>

              <button 
                id="detail-wishlist-btn" 
                class="p-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
                title="В избранное"
              >
                <i data-lucide="heart" class="w-5 h-5"></i>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  `;

  initDetailsEvents();
  if (window.lucide) window.lucide.createIcons({ root: container });
}

function initDetailsEvents() {
  const modal = document.getElementById('product-details-modal');
  const closeBtnMob = document.getElementById('detail-close-btn');
  const closeBtnDesk = document.getElementById('detail-close-btn-desktop');
  const addCartBtn = document.getElementById('detail-add-cart-btn');
  const wishlistBtn = document.getElementById('detail-wishlist-btn');

  const closeModal = () => state.closeModal();

  closeBtnMob?.addEventListener('click', closeModal);
  closeBtnDesk?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  addCartBtn?.addEventListener('click', () => {
    const product = state.modalData?.product;
    if (product) {
      const success = state.addToCart(product, 1);
      if (success) {
        showToast(`«${product.name}» добавлен в корзину`, 'success');
        closeModal();
      }
    }
  });

  wishlistBtn?.addEventListener('click', () => {
    const product = state.modalData?.product;
    if (product) {
      const added = state.toggleWishlist(product);
      showToast(added ? 'Добавлено в избранное ❤️' : 'Удалено из избранного', added ? 'success' : 'info');
      updateWishlistIcon(product.id);
    }
  });

  function updateWishlistIcon(productId) {
    const isWishlisted = state.isInWishlist(productId);
    const heartIcon = wishlistBtn?.querySelector('i');
    if (heartIcon) {
      if (isWishlisted) {
        heartIcon.className = 'w-5 h-5 text-rose-500 fill-rose-500';
      } else {
        heartIcon.className = 'w-5 h-5 text-slate-700';
      }
      if (window.lucide) window.lucide.createIcons({ root: wishlistBtn });
    }
  }

  // Listen to modal state
  state.subscribe('modal_changed', ({ modal: activeModal, data }) => {
    if (activeModal === 'productDetails' && data) {
      const { product, categoryName, imageUrl, monthlyPrice } = data;

      document.getElementById('detail-prod-img').src = imageUrl;
      document.getElementById('detail-prod-category').textContent = categoryName;
      document.getElementById('detail-prod-title').textContent = product.name;
      document.getElementById('detail-prod-desc').textContent = product.description || 'Высококачественный товар с официальной гарантией от продавца.';
      document.getElementById('detail-prod-price').textContent = product.price.toLocaleString();
      document.getElementById('detail-prod-installment').textContent = `В рассрочку от ${monthlyPrice.toLocaleString()} сом / месяц на 12 месяцев`;

      const stockEl = document.getElementById('detail-prod-stock');
      if (product.stock > 0) {
        stockEl.textContent = `В наличии: ${product.stock} шт.`;
        stockEl.className = 'text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md';
        addCartBtn.disabled = false;
        addCartBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      } else {
        stockEl.textContent = 'Нет в наличии';
        stockEl.className = 'text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-md';
        addCartBtn.disabled = true;
        addCartBtn.classList.add('opacity-50', 'cursor-not-allowed');
      }

      updateWishlistIcon(product.id);
      modal?.classList.remove('hidden');
    } else {
      modal?.classList.add('hidden');
    }
  });
}
