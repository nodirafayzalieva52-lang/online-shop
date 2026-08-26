/**
 * Alif Shop State Management
 * Reactive state store with event subscription and LocalStorage persistence.
 */

import { api } from './api.js';

const CART_KEY = 'alifshop_cart_items';
const WISHLIST_KEY = 'alifshop_wishlist_items';

class StateStore {
  constructor() {
    this.listeners = new Map();

    this.state = {
      user: null,
      token: api.getToken(),
      sellerStore: null,
      categories: [],
      products: [],
      cart: this.loadFromStorage(CART_KEY, []),
      wishlist: this.loadFromStorage(WISHLIST_KEY, []),
      selectedCategory: null,
      searchQuery: '',
      currentView: 'catalog', // 'catalog' | 'seller' | 'orders' | 'favorites'
      sortBy: 'default', // 'default' | 'price_asc' | 'price_desc' | 'name'
      isServerOnline: true,
      activeModal: null, // 'auth' | 'cart' | 'wishlist' | 'addProduct' | 'editProduct' | 'createStore' | null
      modalData: null,
    };
  }

  loadFromStorage(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  saveToStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }

  subscribe(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);

    return () => {
      this.listeners.get(event).delete(callback);
    };
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(cb => {
        try {
          cb(data, this.state);
        } catch (err) {
          console.error(`Error in subscriber for ${event}:`, err);
        }
      });
    }
    if (event !== '*') {
      this.emit('*', { event, data });
    }
  }

  // ========== GETTERS ==========
  get user() { return this.state.user; }
  get token() { return this.state.token; }
  get isAuthenticated() { return !!this.state.token && !!this.state.user; }
  get isSeller() { return this.state.user?.role === 'seller' || this.state.user?.role === 'admin'; }
  get isAdmin() { return this.state.user?.role === 'admin'; }
  get cart() { return this.state.cart; }
  get wishlist() { return this.state.wishlist; }
  get categories() { return this.state.categories; }
  get products() { return this.state.products; }
  get currentView() { return this.state.currentView; }
  get selectedCategory() { return this.state.selectedCategory; }
  get searchQuery() { return this.state.searchQuery; }
  get sellerStore() { return this.state.sellerStore; }
  get activeModal() { return this.state.activeModal; }
  get modalData() { return this.state.modalData; }

  get cartCount() {
    return this.state.cart.reduce((total, item) => total + (item.quantity || 1), 0);
  }

  get cartTotal() {
    return this.state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  }

  get wishlistCount() {
    return this.state.wishlist.length;
  }

  // ========== AUTH ACTIONS ==========
  async initAuth() {
    const token = api.getToken();
    if (!token) {
      this.state.user = null;
      this.state.sellerStore = null;
      this.emit('auth_changed', null);
      return;
    }

    try {
      const user = await api.getMe();
      this.state.user = user;
      if (user.role === 'seller' || user.role === 'admin') {
        await this.loadSellerStore();
      }
      this.emit('auth_changed', user);
    } catch (err) {
      console.warn('Session expired or invalid token:', err);
      this.logout();
    }
  }

  async login(email, password) {
    const res = await api.login(email, password);
    this.state.token = res.token;
    const user = await api.getMe();
    this.state.user = user;
    if (user.role === 'seller' || user.role === 'admin') {
      await this.loadSellerStore();
    }
    this.emit('auth_changed', user);
    return user;
  }

  async register(email, password, asSeller = false) {
    await api.register(email, password);
    const res = await api.login(email, password);
    this.state.token = res.token;
    let user = await api.getMe();
    this.state.user = user;

    // If user registered as seller, we automatically prompt store creation or promote them
    if (asSeller && user.role === 'customer') {
      // User will create their store in the next step
    }

    this.emit('auth_changed', user);
    return user;
  }

  logout() {
    api.clearToken();
    this.state.token = null;
    this.state.user = null;
    this.state.sellerStore = null;
    if (this.state.currentView === 'seller' || this.state.currentView === 'orders') {
      this.state.currentView = 'catalog';
    }
    this.emit('auth_changed', null);
    this.emit('view_changed', this.state.currentView);
  }

  async loadSellerStore() {
    try {
      const store = await api.getSellerStore();
      this.state.sellerStore = store;
      this.emit('store_updated', store);
      return store;
    } catch (e) {
      this.state.sellerStore = null;
      return null;
    }
  }

  // ========== CART ACTIONS ==========
  addToCart(product, quantity = 1) {
    if (!product || product.stock <= 0) return false;

    const existingIndex = this.state.cart.findIndex(i => i.product.id === product.id);
    let newCart;

    if (existingIndex > -1) {
      newCart = [...this.state.cart];
      const newQty = Math.min(newCart[existingIndex].quantity + quantity, product.stock);
      newCart[existingIndex] = {
        ...newCart[existingIndex],
        quantity: newQty,
      };
    } else {
      newCart = [
        ...this.state.cart,
        {
          product,
          quantity: Math.min(quantity, product.stock),
          store_id: product.store_id,
        },
      ];
    }

    this.state.cart = newCart;
    this.saveToStorage(CART_KEY, newCart);
    this.emit('cart_updated', newCart);
    return true;
  }

  updateCartQuantity(productId, quantity) {
    let newCart;
    if (quantity <= 0) {
      newCart = this.state.cart.filter(i => i.product.id !== productId);
    } else {
      newCart = this.state.cart.map(item => {
        if (item.product.id === productId) {
          const validQty = Math.min(quantity, item.product.stock);
          return { ...item, quantity: validQty };
        }
        return item;
      });
    }

    this.state.cart = newCart;
    this.saveToStorage(CART_KEY, newCart);
    this.emit('cart_updated', newCart);
  }

  removeFromCart(productId) {
    const newCart = this.state.cart.filter(i => i.product.id !== productId);
    this.state.cart = newCart;
    this.saveToStorage(CART_KEY, newCart);
    this.emit('cart_updated', newCart);
  }

  clearCart() {
    this.state.cart = [];
    this.saveToStorage(CART_KEY, []);
    this.emit('cart_updated', []);
  }

  getCartItem(productId) {
    return this.state.cart.find(i => i.product.id === productId);
  }

  // ========== WISHLIST ACTIONS ==========
  toggleWishlist(product) {
    if (!product) return;
    const exists = this.state.wishlist.some(i => i.id === product.id);
    let newWishlist;

    if (exists) {
      newWishlist = this.state.wishlist.filter(i => i.id !== product.id);
    } else {
      newWishlist = [...this.state.wishlist, product];
    }

    this.state.wishlist = newWishlist;
    this.saveToStorage(WISHLIST_KEY, newWishlist);
    this.emit('wishlist_updated', newWishlist);
    return !exists;
  }

  isInWishlist(productId) {
    return this.state.wishlist.some(i => i.id === productId);
  }

  removeFromWishlist(productId) {
    const newWishlist = this.state.wishlist.filter(i => i.id !== productId);
    this.state.wishlist = newWishlist;
    this.saveToStorage(WISHLIST_KEY, newWishlist);
    this.emit('wishlist_updated', newWishlist);
  }

  // ========== NAVIGATION & FILTERS ==========
  setView(view) {
    this.state.currentView = view;
    this.emit('view_changed', view);
  }

  setSelectedCategory(categoryId) {
    this.state.selectedCategory = categoryId;
    this.emit('category_changed', categoryId);
  }

  setSearchQuery(query) {
    this.state.searchQuery = query;
    this.emit('search_changed', query);
  }

  setSortBy(sort) {
    this.state.sortBy = sort;
    this.emit('sort_changed', sort);
  }

  setModal(modalName, data = null) {
    this.state.activeModal = modalName;
    this.state.modalData = data;
    this.emit('modal_changed', { modal: modalName, data });
  }

  closeModal() {
    this.state.activeModal = null;
    this.state.modalData = null;
    this.emit('modal_changed', { modal: null, data: null });
  }

  // ========== DATA SYNC ==========
  setCategories(categories) {
    this.state.categories = categories;
    this.emit('categories_loaded', categories);
  }

  setProducts(products) {
    this.state.products = products;
    this.emit('products_loaded', products);
  }
}

export const state = new StateStore();
