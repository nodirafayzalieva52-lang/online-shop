/**
 * Product Card Component (Alif Shop Style)
 */

import { state } from '../state.js';
import { showToast } from './toast.js';

// High quality curated demo images matched by category/keywords
export function getProductImage(product, categoryName = '') {
  const text = `${product.name} ${product.description} ${categoryName}`.toLowerCase();
  
  if (text.includes('iphone') || text.includes('телефон') || text.includes('смартфон')) {
    return 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&auto=format&fit=crop&q=80';
  }
  if (text.includes('macbook') || text.includes('ноутбук') || text.includes('laptop')) {
    return 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80';
  }
  if (text.includes('наушник') || text.includes('airpods') || text.includes('headphone')) {
    return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80';
  }
  if (text.includes('watch') || text.includes('часы')) {
    return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';
  }
  if (text.includes('фрукт') || text.includes('яблок') || text.includes('банан') || text.includes('апельсин')) {
    return 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=600&auto=format&fit=crop&q=80';
  }
  if (text.includes('овощ') || text.includes('помидор') || text.includes('огур')) {
    return 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80';
  }
  if (text.includes('сладост') || text.includes('шоколад') || text.includes('торт') || text.includes('печенье')) {
    return 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=600&auto=format&fit=crop&q=80';
  }
  if (text.includes('одежд') || text.includes('футболк') || text.includes('куртк') || text.includes('худи')) {
    return 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80';
  }
  if (text.includes('кроссовк') || text.includes('обувь') || text.includes('nike')) {
    return 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80';
  }
  
  // Default elegant e-commerce product image
  return 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop&q=80';
}

export function createProductCard(product, categories = []) {
  const category = categories.find(c => c.id === product.category_id);
  const categoryName = category ? category.name : 'Каталог';
  const imageUrl = getProductImage(product, categoryName);
  const isWishlisted = state.isInWishlist(product.id);
  const cartItem = state.getCartItem(product.id);
  const inCartQty = cartItem ? cartItem.quantity : 0;
  const isOutOfStock = product.stock <= 0;

  // NEXO.Shop installment calculation (e.g. 12 months)
  const monthlyPrice = Math.max(1, Math.ceil(product.price / 12));

  const card = document.createElement('div');
  card.className = 'group bg-white rounded-3xl p-3 sm:p-4 border border-slate-100 shadow-sm card-hover-effect flex flex-col justify-between relative overflow-hidden';
  card.dataset.productId = product.id;

  card.innerHTML = `
    <!-- Top Image Container -->
    <div class="relative w-full aspect-square rounded-2xl bg-slate-50 overflow-hidden mb-3.5 flex items-center justify-center cursor-pointer product-preview-trigger">
      <img 
        src="${imageUrl}" 
        alt="${product.name}" 
        loading="lazy"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        onerror="this.src='https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop&q=80'"
      />

      <!-- Installment Badge -->
      <div class="absolute top-2.5 left-2.5 badge-installment px-2.5 py-1 rounded-full text-[11px] font-extrabold flex items-center gap-1 shadow-sm">
        <i data-lucide="zap" class="w-3 h-3 text-amber-500 fill-amber-500"></i>
        <span>${monthlyPrice.toLocaleString()} с/мес</span>
      </div>

      <!-- Wishlist Heart Button -->
      <button 
        class="wishlist-toggle-btn absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-md transition-all active:scale-90 hover:bg-white"
        title="${isWishlisted ? 'Удалить из избранного' : 'Добавить в избранное'}"
      >
        <i data-lucide="heart" class="w-4 h-4 ${isWishlisted ? 'text-rose-500 fill-rose-500 heart-pop' : 'text-slate-400 hover:text-rose-500'}"></i>
      </button>

      <!-- Out of Stock Overlay -->
      ${isOutOfStock ? `
        <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center">
          <span class="bg-rose-600 text-white font-bold text-xs px-3 py-1.5 rounded-full shadow-lg">
            Нет в наличии
          </span>
        </div>
      ` : ''}
    </div>

    <!-- Product Info -->
    <div class="flex-1 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-1 mb-1">
          <span class="text-[11px] font-bold text-violet-700 bg-violet-50 border border-violet-100/60 px-2 py-0.5 rounded-md truncate max-w-[140px]">
            ${categoryName}
          </span>
          <span class="text-[10px] text-slate-400 font-medium">
            Склад: ${product.stock} шт.
          </span>
        </div>

        <h4 class="text-sm font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-violet-700 transition-colors cursor-pointer product-preview-trigger">
          ${product.name}
        </h4>
      </div>

      <!-- Price & Cart Actions -->
      <div class="pt-3 mt-2 border-t border-slate-100">
        <div class="flex items-baseline gap-1.5 mb-2.5">
          <span class="text-lg font-black text-slate-900">
            ${product.price.toLocaleString()}
          </span>
          <span class="text-xs font-bold text-slate-500">сом</span>
        </div>

        <!-- Add to Cart / Quantity Stepper -->
        <div class="cart-action-container">
          ${isOutOfStock ? `
            <button disabled class="w-full py-2.5 rounded-xl bg-slate-100 text-slate-400 font-bold text-xs cursor-not-allowed text-center">
              Раскуплено
            </button>
          ` : inCartQty > 0 ? `
            <div class="flex items-center justify-between bg-violet-50 border border-violet-200 rounded-xl p-1">
              <button class="cart-minus-btn w-8 h-8 rounded-lg bg-white text-violet-700 hover:bg-violet-100 flex items-center justify-center font-black transition-colors shadow-sm">
                <i data-lucide="minus" class="w-3.5 h-3.5"></i>
              </button>
              <span class="font-extrabold text-sm text-violet-900 px-2">
                ${inCartQty}
              </span>
              <button class="cart-plus-btn w-8 h-8 rounded-lg bg-violet-600 text-white hover:bg-violet-700 flex items-center justify-center font-black transition-colors shadow-sm ${inCartQty >= product.stock ? 'opacity-50 cursor-not-allowed' : ''}">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          ` : `
            <button class="add-to-cart-btn w-full py-2.5 px-3 rounded-xl bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white font-bold text-xs shadow-md shadow-violet-600/25 transition-all flex items-center justify-center gap-1.5">
              <i data-lucide="shopping-bag" class="w-3.5 h-3.5"></i>
              <span>В корзину</span>
            </button>
          `}
        </div>
      </div>

    </div>
  `;

  // Attach event listeners
  const wishlistBtn = card.querySelector('.wishlist-toggle-btn');
  wishlistBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const added = state.toggleWishlist(product);
    showToast(added ? 'Товар добавлен в избранное ❤️' : 'Товар удален из избранного', added ? 'success' : 'info');
  });

  const addToCartBtn = card.querySelector('.add-to-cart-btn');
  addToCartBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const success = state.addToCart(product, 1);
    if (success) {
      showToast(`«${product.name}» добавлен в корзину`, 'success');
    }
  });

  const plusBtn = card.querySelector('.cart-plus-btn');
  plusBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (inCartQty < product.stock) {
      state.updateCartQuantity(product.id, inCartQty + 1);
    } else {
      showToast('Достигнут лимит наличия на складе', 'error');
    }
  });

  const minusBtn = card.querySelector('.cart-minus-btn');
  minusBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    state.updateCartQuantity(product.id, inCartQty - 1);
  });

  const previewTriggers = card.querySelectorAll('.product-preview-trigger');
  previewTriggers.forEach(el => {
    el.addEventListener('click', () => {
      state.setModal('productDetails', { product, categoryName, imageUrl, monthlyPrice });
    });
  });

  if (window.lucide) window.lucide.createIcons({ root: card });
  return card;
}
