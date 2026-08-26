/**
 * Alif Shop - Main Application Entrypoint
 */

import { state } from './state.js';
import { api } from './api.js';
import { renderHeader } from './components/header.js';
import { renderProductGrid } from './components/productGrid.js';
import { renderCartDrawer } from './components/cartDrawer.js';
import { renderWishlistDrawer } from './components/wishlistDrawer.js';
import { renderAuthModal } from './components/authModal.js';
import { renderProductModals } from './components/productModal.js';
import { renderStoreModal } from './components/storeModal.js';
import { renderProductDetailsModal } from './components/productDetailsModal.js';
import { renderSellerDashboard } from './components/sellerDashboard.js';
import { renderCustomerOrders } from './components/customerOrders.js';

class App {
  async init() {
    console.log('Initializing Alif Shop Frontend...');

    // 1. Initial render of static modal wrappers & drawers
    renderHeader();
    renderCartDrawer();
    renderWishlistDrawer();
    renderAuthModal();
    renderProductModals();
    renderStoreModal();
    renderProductDetailsModal();

    // 2. Setup state subscriptions
    this.setupSubscribers();

    // 3. Initialize authentication
    await state.initAuth();

    // 4. Load initial categories and products from backend
    await this.loadInitialData();

    // 5. Check backend health
    this.checkHealth();
  }

  setupSubscribers() {
    // Re-render header when auth, cart, or wishlist changes
    state.subscribe('auth_changed', () => renderHeader());
    state.subscribe('cart_updated', () => {
      renderHeader();
      renderCartDrawer();
      if (state.currentView === 'catalog') {
        renderProductGrid();
      }
    });
    state.subscribe('wishlist_updated', () => {
      renderHeader();
      renderWishlistDrawer();
      if (state.currentView === 'catalog') {
        renderProductGrid();
      }
    });

    // View changes (Catalog / Seller / Orders)
    state.subscribe('view_changed', async (view) => {
      this.updateViewDOM(view);
      renderHeader();
    });

    // Filters and sorting changes
    state.subscribe('category_changed', () => renderProductGrid());
    state.subscribe('search_changed', () => renderProductGrid());
    state.subscribe('sort_changed', () => renderProductGrid());
    state.subscribe('products_loaded', () => renderProductGrid());
    state.subscribe('categories_loaded', () => renderProductGrid());
  }

  async updateViewDOM(view) {
    const catalogContainer = document.getElementById('main-catalog-view');
    const sellerContainer = document.getElementById('seller-dashboard-view');
    const ordersContainer = document.getElementById('orders-view');

    catalogContainer?.classList.add('hidden');
    sellerContainer?.classList.add('hidden');
    ordersContainer?.classList.add('hidden');

    if (view === 'seller') {
      sellerContainer?.classList.remove('hidden');
      await renderSellerDashboard();
    } else if (view === 'orders') {
      ordersContainer?.classList.remove('hidden');
      await renderCustomerOrders();
    } else {
      catalogContainer?.classList.remove('hidden');
      renderProductGrid();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async loadInitialData() {
    try {
      const [categories, products] = await Promise.all([
        api.getCategories().catch(() => []),
        api.getProducts().catch(() => []),
      ]);

      // If backend has no categories yet, let's suggest/prepare default categories
      if (categories.length === 0 && state.isAdmin) {
        // can create defaults if needed
      }

      state.setCategories(categories);
      state.setProducts(products);
      renderProductGrid();
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  }

  async checkHealth() {
    const health = await api.checkHealth();
    const banner = document.getElementById('backend-status-banner');
    if (!health) {
      banner?.classList.remove('hidden');
    } else {
      banner?.classList.add('hidden');
    }
  }
}

// Bootstrap application on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});
