/**
 * Cart Drawer & Checkout Component
 */

import { state } from '../state.js';
import { api } from '../api.js';
import { showToast } from './toast.js';
import { getProductImage } from './productCard.js';

export function renderCartDrawer() {
  const container = document.getElementById('cart-drawer-container');
  if (!container) return;

  const cart = state.cart;
  const cartCount = state.cartCount;
  const cartTotal = state.cartTotal;
  const monthlyTotal = Math.max(1, Math.ceil(cartTotal / 12));

  container.innerHTML = `
    <div id="cart-drawer" class="fixed inset-0 z-50 overflow-hidden hidden">
      <!-- Backdrop -->
      <div id="cart-backdrop" class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"></div>

      <div class="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div class="w-screen max-w-md bg-white shadow-2xl flex flex-col slide-in-right">
          
          <!-- Header -->
          <div class="p-6 border-b border-slate-100 flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <i data-lucide="shopping-bag" class="w-5 h-5"></i>
              </div>
              <div>
                <h3 class="text-base font-bold text-slate-900">Корзина</h3>
                <p class="text-xs text-slate-500">${cartCount} товар(ов)</p>
              </div>
            </div>
            <button id="close-cart-btn" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center transition-colors">
              <i data-lucide="x" class="w-4 h-4"></i>
            </button>
          </div>

          <!-- Items List -->
          <div class="flex-1 overflow-y-auto p-6 space-y-4">
            ${cart.length === 0 ? `
              <div class="h-full flex flex-col items-center justify-center text-center py-12">
                <div class="w-20 h-20 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
                  <i data-lucide="shopping-cart" class="w-10 h-10"></i>
                </div>
                <h4 class="text-base font-bold text-slate-800 mb-1">Корзина пуста</h4>
                <p class="text-xs text-slate-500 max-w-xs mb-6">
                  Загляните в каталог, чтобы найти выгодные предложения и товары в рассрочку!
                </p>
                <button id="cart-go-catalog-btn" class="px-5 py-2.5 rounded-xl bg-violet-600 text-white font-bold text-xs hover:bg-violet-700 shadow-md shadow-violet-600/20">
                  Перейти к покупкам
                </button>
              </div>
            ` : `
              ${cart.map(item => {
                const img = getProductImage(item.product);
                return `
                  <div class="flex gap-3.5 p-3 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors" data-product-id="${item.product.id}">
                    <img 
                      src="${img}" 
                      alt="${item.product.name}" 
                      class="w-16 h-16 rounded-xl object-cover bg-white border border-slate-100 shrink-0"
                    />

                    <div class="flex-1 flex flex-col justify-between">
                      <div>
                        <div class="flex items-start justify-between gap-2">
                          <h5 class="text-xs font-bold text-slate-800 line-clamp-1">${item.product.name}</h5>
                          <button class="cart-remove-item-btn text-slate-400 hover:text-rose-500 transition-colors" data-id="${item.product.id}">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                          </button>
                        </div>
                        <span class="text-[11px] text-violet-700 font-semibold">
                          ${item.product.price.toLocaleString()} сом / шт.
                        </span>
                      </div>

                      <div class="flex items-center justify-between pt-2">
                        <!-- Stepper -->
                        <div class="flex items-center bg-white border border-slate-200 rounded-lg p-0.5 shadow-sm">
                          <button class="cart-stepper-minus w-6 h-6 rounded flex items-center justify-center text-slate-600 hover:bg-slate-100" data-id="${item.product.id}">
                            <i data-lucide="minus" class="w-3 h-3"></i>
                          </button>
                          <span class="text-xs font-bold text-slate-800 px-2.5">${item.quantity}</span>
                          <button class="cart-stepper-plus w-6 h-6 rounded flex items-center justify-center text-slate-600 hover:bg-slate-100 ${item.quantity >= item.product.stock ? 'opacity-40 cursor-not-allowed' : ''}" data-id="${item.product.id}">
                            <i data-lucide="plus" class="w-3 h-3"></i>
                          </button>
                        </div>

                        <!-- Subtotal -->
                        <span class="text-xs font-extrabold text-slate-900">
                          ${(item.product.price * item.quantity).toLocaleString()} сом
                        </span>
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            `}
          </div>

          <!-- Footer & Checkout -->
          ${cart.length > 0 ? `
            <div class="p-6 border-t border-slate-100 bg-slate-50 space-y-4">
              <!-- Summary -->
              <div class="space-y-2 text-xs">
                <div class="flex justify-between text-slate-500">
                  <span>Стоимость товаров</span>
                  <span class="font-semibold text-slate-800">${cartTotal.toLocaleString()} сом</span>
                </div>
                <div class="flex justify-between text-slate-500">
                  <span>Доставка NEXO Express</span>
                  <span class="font-bold text-violet-600">Бесплатно</span>
                </div>
                <div class="flex justify-between items-center pt-2 border-t border-slate-200 text-sm">
                  <span class="font-bold text-slate-900">Итого к оплате</span>
                  <span class="text-lg font-black text-slate-900">${cartTotal.toLocaleString()} сом</span>
                </div>
                <div class="badge-installment p-2 rounded-xl text-center text-xs font-bold flex items-center justify-center gap-1.5">
                  <i data-lucide="zap" class="w-4 h-4 text-amber-500 fill-amber-500"></i>
                  <span>Или в рассрочку от ${monthlyTotal.toLocaleString()} сом / месяц</span>
                </div>
              </div>

              <!-- Checkout Button -->
              <button 
                id="checkout-btn" 
                class="w-full py-3.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white font-bold text-sm shadow-lg shadow-violet-600/25 transition-all flex items-center justify-center gap-2"
              >
                <span>Оформить заказ</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </div>
          ` : ''}

        </div>
      </div>
    </div>
  `;

  initCartDrawerEvents();
  if (window.lucide) window.lucide.createIcons({ root: container });
}

function initCartDrawerEvents() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  const closeBtn = document.getElementById('close-cart-btn');
  const goCatalogBtn = document.getElementById('cart-go-catalog-btn');
  const checkoutBtn = document.getElementById('checkout-btn');

  const closeCart = () => state.closeModal();

  closeBtn?.addEventListener('click', closeCart);
  backdrop?.addEventListener('click', closeCart);
  goCatalogBtn?.addEventListener('click', () => {
    closeCart();
    state.setView('catalog');
  });

  // Steppers & Remove
  document.querySelectorAll('.cart-stepper-plus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const item = state.getCartItem(id);
      if (item && item.quantity < item.product.stock) {
        state.updateCartQuantity(id, item.quantity + 1);
      } else {
        showToast('Достигнут лимит наличия на складе', 'error');
      }
    });
  });

  document.querySelectorAll('.cart-stepper-minus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const item = state.getCartItem(id);
      if (item) {
        state.updateCartQuantity(id, item.quantity - 1);
      }
    });
  });

  document.querySelectorAll('.cart-remove-item-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      state.removeFromCart(id);
      showToast('Товар удален из корзины', 'info');
    });
  });

  // Checkout
  checkoutBtn?.addEventListener('click', async () => {
    if (!state.isAuthenticated) {
      showToast('Пожалуйста, войдите в аккаунт для оформления заказа', 'info');
      state.setModal('auth');
      return;
    }

    const cart = state.cart;
    if (cart.length === 0) return;

    checkoutBtn.disabled = true;
    checkoutBtn.innerHTML = '<span>Оформление...</span>';

    try {
      // Group items by store_id as required by the backend
      const storeMap = new Map();
      cart.forEach(item => {
        const sId = item.product.store_id || 1;
        if (!storeMap.has(sId)) {
          storeMap.set(sId, []);
        }
        storeMap.get(sId).push({
          product_id: item.product.id,
          quantity: item.quantity,
        });
      });

      for (const [storeId, items] of storeMap.entries()) {
        await api.createOrder({
          store_id: storeId,
          items,
        });
      }

      state.clearCart();
      state.closeModal();
      showToast('🎉 Заказ успешно оформлен! Спасибо за покупку в NEXO.Shop!', 'success', 5000);

      // Refresh products from backend to get updated stocks
      const products = await api.getProducts();
      state.setProducts(products);

      // Switch to orders view
      state.setView('orders');
    } catch (err) {
      showToast(err.message || 'Ошибка оформления заказа. Попробуйте еще раз.', 'error');
    } finally {
      if (checkoutBtn) {
        checkoutBtn.disabled = false;
        checkoutBtn.innerHTML = '<span>Оформить заказ</span><i data-lucide="arrow-right" class="w-4 h-4"></i>';
        if (window.lucide) window.lucide.createIcons({ root: checkoutBtn });
      }
    }
  });

  // Listen to state modal
  state.subscribe('modal_changed', ({ modal }) => {
    if (modal === 'cart') {
      drawer?.classList.remove('hidden');
    } else {
      drawer?.classList.add('hidden');
    }
  });
}
