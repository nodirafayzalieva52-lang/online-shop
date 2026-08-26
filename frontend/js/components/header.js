/**
 * Header Component (Navigation, Search, Badges, Profile Menu)
 */

import { state } from '../state.js';

export function renderHeader() {
  const container = document.getElementById('header-container');
  if (!container) return;

  const isAuth = state.isAuthenticated;
  const user = state.user;
  const cartCount = state.cartCount;
  const cartTotal = state.cartTotal;
  const wishlistCount = state.wishlistCount;
  const isSeller = state.isSeller;
  const currentView = state.currentView;

  container.innerHTML = `
    <!-- Top Announcement Bar -->
    <div class="bg-slate-900 text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
      <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-4">
          <span class="flex items-center gap-1.5 text-violet-400 font-medium">
            <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
            Рассрочка 0-0-12 на все товары без переплат
          </span>
          <span class="hidden md:inline text-slate-600">|</span>
          <span class="hidden md:flex items-center gap-1 text-slate-400">
            <i data-lucide="map-pin" class="w-3.5 h-3.5"></i>
            Доставка по всей стране
          </span>
        </div>
        <div class="flex items-center gap-4 text-slate-400">
          <span class="hover:text-white transition-colors cursor-pointer">Поддержка 24/7</span>
          <span class="text-slate-600">•</span>
          <span class="hover:text-white transition-colors cursor-pointer">+992 (48) 888-08-08</span>
        </div>
      </div>
    </div>

    <!-- Main Navigation Bar -->
    <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all duration-200 shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-20 gap-4">
          
          <!-- Brand Logo -->
          <div class="flex items-center gap-6">
            <button id="nav-logo" class="flex items-center gap-2.5 group text-left">
              <div class="w-10 h-10 rounded-2xl bg-gradient-to-tr from-violet-700 via-purple-600 to-indigo-600 text-white flex items-center justify-center font-black text-xl shadow-md shadow-violet-600/30 group-hover:scale-105 transition-transform">
                N
              </div>
              <div class="flex flex-col">
                <span class="text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-0.5">
                  NEXO<span class="text-violet-600">.Shop</span>
                </span>
                <span class="text-[10px] font-semibold text-slate-400 uppercase tracking-widest -mt-1">маркетплейс</span>
              </div>
            </button>

            <!-- Catalog Dropdown Button -->
            <button id="catalog-btn" class="hidden md:flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-50 text-violet-700 hover:bg-violet-100 font-bold text-sm transition-all active:scale-95 border border-violet-200/40">
              <i data-lucide="layout-grid" class="w-4 h-4 text-violet-600"></i>
              <span>Каталог</span>
            </button>
          </div>

          <!-- Search Bar -->
          <div class="flex-1 max-w-2xl relative mx-2">
            <div class="relative flex items-center">
              <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none"></i>
              <input 
                type="text" 
                id="search-input" 
                value="${state.searchQuery || ''}"
                placeholder="Искать смартфоны, электронику, одежду, продукты..." 
                class="w-full pl-11 pr-10 py-3 rounded-2xl bg-slate-100/90 border border-slate-200/80 text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
              />
              ${state.searchQuery ? `
                <button id="clear-search-btn" class="absolute right-3.5 text-slate-400 hover:text-slate-600">
                  <i data-lucide="x" class="w-4 h-4"></i>
                </button>
              ` : ''}
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex items-center gap-2 sm:gap-3">
            
            <!-- Seller Mode / Be Seller Button -->
            ${isAuth && isSeller ? `
              <button 
                id="nav-seller-btn" 
                class="flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                  currentView === 'seller' 
                    ? 'bg-slate-900 text-white shadow-md' 
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }"
              >
                <i data-lucide="store" class="w-4 h-4 text-violet-500"></i>
                <span class="hidden sm:inline">Кабинет продавца</span>
              </button>
            ` : isAuth && !isSeller ? `
              <button 
                id="nav-become-seller-btn" 
                class="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl text-violet-700 bg-violet-50 hover:bg-violet-100 text-xs font-bold transition-all border border-violet-200/50"
              >
                <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i>
                <span>Стать продавцом</span>
              </button>
            ` : ''}

            <!-- Wishlist Button -->
            <button id="nav-wishlist-btn" class="relative p-2.5 sm:px-3 sm:py-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-all flex items-center gap-2">
              <i data-lucide="heart" class="w-5 h-5 ${wishlistCount > 0 ? 'text-rose-500 fill-rose-500' : 'text-slate-600'}"></i>
              <span class="hidden md:inline text-xs font-semibold text-slate-700">Избранное</span>
              ${wishlistCount > 0 ? `
                <span class="absolute -top-1 -right-1 md:top-1.5 md:right-1 bg-rose-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                  ${wishlistCount}
                </span>
              ` : ''}
            </button>

            <!-- Cart Button -->
            <button id="nav-cart-btn" class="relative flex items-center gap-2.5 py-2 px-3 sm:px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-600/25 active:scale-95 transition-all">
              <div class="relative">
                <i data-lucide="shopping-bag" class="w-5 h-5"></i>
                ${cartCount > 0 ? `
                  <span class="absolute -top-2 -right-2 bg-amber-400 text-slate-900 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    ${cartCount}
                  </span>
                ` : ''}
              </div>
              <div class="hidden sm:flex flex-col text-left leading-tight">
                <span class="text-[10px] text-violet-200 font-medium">Корзина</span>
                <span class="text-xs font-bold">${cartTotal.toLocaleString()} сом</span>
              </div>
            </button>

            <!-- User Profile / Auth Button -->
            <div class="relative">
              ${isAuth ? `
                <div class="relative">
                  <button id="user-menu-btn" class="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-all">
                    <div class="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold uppercase">
                      ${user.email.substring(0, 2)}
                    </div>
                    <i data-lucide="chevron-down" class="w-4 h-4 text-slate-500"></i>
                  </button>

                  <!-- User Menu Dropdown -->
                  <div id="user-dropdown" class="hidden absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 fade-in">
                    <div class="px-3 py-2.5 border-b border-slate-100">
                      <p class="text-xs font-bold text-slate-900 truncate">${user.email}</p>
                      <span class="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                        user.role === 'seller' ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-700'
                      }">
                        ${user.role === 'admin' ? 'Администратор' : user.role === 'seller' ? 'Продавец' : 'Покупатель'}
                      </span>
                    </div>

                    <div class="py-1">
                      <button id="menu-orders-btn" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-violet-600 transition-colors text-left">
                        <i data-lucide="package" class="w-4 h-4 text-slate-400"></i>
                        <span>Мои заказы</span>
                      </button>

                      ${isSeller ? `
                        <button id="menu-seller-btn" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-violet-600 transition-colors text-left">
                          <i data-lucide="store" class="w-4 h-4 text-violet-600"></i>
                          <span>Панель управления магазином</span>
                        </button>
                      ` : `
                        <button id="menu-become-seller-btn" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-violet-700 hover:bg-violet-50 transition-colors text-left">
                          <i data-lucide="plus-circle" class="w-4 h-4 text-violet-600"></i>
                          <span>Открыть магазин</span>
                        </button>
                      `}
                    </div>

                    <div class="pt-1 border-t border-slate-100">
                      <button id="menu-logout-btn" class="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors text-left">
                        <i data-lucide="log-out" class="w-4 h-4 text-rose-500"></i>
                        <span>Выйти</span>
                      </button>
                    </div>
                  </div>
                </div>
              ` : `
                <button id="login-btn" class="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 hover:border-violet-500 hover:text-violet-600 font-bold text-xs sm:text-sm transition-all active:scale-95">
                  <i data-lucide="user" class="w-4 h-4"></i>
                  <span>Войти</span>
                </button>
              `}
            </div>

          </div>

        </div>
      </div>
    </header>
  `;

  initHeaderEvents();
  if (window.lucide) window.lucide.createIcons({ root: container });
}

function initHeaderEvents() {
  const logo = document.getElementById('nav-logo');
  const catalogBtn = document.getElementById('catalog-btn');
  const searchInput = document.getElementById('search-input');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  const wishlistBtn = document.getElementById('nav-wishlist-btn');
  const cartBtn = document.getElementById('nav-cart-btn');
  const loginBtn = document.getElementById('login-btn');
  const userMenuBtn = document.getElementById('user-menu-btn');
  const userDropdown = document.getElementById('user-dropdown');
  const sellerBtn = document.getElementById('nav-seller-btn');
  const becomeSellerBtn = document.getElementById('nav-become-seller-btn');
  const menuOrdersBtn = document.getElementById('menu-orders-btn');
  const menuSellerBtn = document.getElementById('menu-seller-btn');
  const menuBecomeSellerBtn = document.getElementById('menu-become-seller-btn');
  const menuLogoutBtn = document.getElementById('menu-logout-btn');

  // Logo navigation to catalog
  logo?.addEventListener('click', () => {
    state.setSelectedCategory(null);
    state.setSearchQuery('');
    state.setView('catalog');
  });

  // Catalog toggle button
  catalogBtn?.addEventListener('click', () => {
    state.setView('catalog');
    const categoryNav = document.getElementById('category-pills-section');
    categoryNav?.scrollIntoView({ behavior: 'smooth' });
  });

  // Search input debounced
  let searchTimeout;
  searchInput?.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      state.setSearchQuery(e.target.value.trim());
      if (state.currentView !== 'catalog') {
        state.setView('catalog');
      }
    }, 250);
  });

  clearSearchBtn?.addEventListener('click', () => {
    searchInput.value = '';
    state.setSearchQuery('');
  });

  // Wishlist drawer
  wishlistBtn?.addEventListener('click', () => {
    state.setModal('wishlist');
  });

  // Cart drawer
  cartBtn?.addEventListener('click', () => {
    state.setModal('cart');
  });

  // Auth modal
  loginBtn?.addEventListener('click', () => {
    state.setModal('auth');
  });

  // User Dropdown toggle
  userMenuBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    userDropdown?.classList.toggle('hidden');
  });

  document.addEventListener('click', (e) => {
    if (!userDropdown?.contains(e.target) && e.target !== userMenuBtn) {
      userDropdown?.classList.add('hidden');
    }
  });

  // Seller Dashboard switch
  sellerBtn?.addEventListener('click', () => {
    state.setView(state.currentView === 'seller' ? 'catalog' : 'seller');
  });

  menuSellerBtn?.addEventListener('click', () => {
    userDropdown?.classList.add('hidden');
    state.setView('seller');
  });

  // Orders switch
  menuOrdersBtn?.addEventListener('click', () => {
    userDropdown?.classList.add('hidden');
    state.setView('orders');
  });

  // Become seller
  const handleBecomeSeller = () => {
    userDropdown?.classList.add('hidden');
    state.setModal('createStore');
  };
  becomeSellerBtn?.addEventListener('click', handleBecomeSeller);
  menuBecomeSellerBtn?.addEventListener('click', handleBecomeSeller);

  // Logout
  menuLogoutBtn?.addEventListener('click', () => {
    userDropdown?.classList.add('hidden');
    state.logout();
  });
}
