/**
 * Alif Shop API Client
 * Centralized HTTP client for backend REST API communication.
 */

const API_BASE_URL = 'http://localhost:8080';
const TOKEN_STORAGE_KEY = 'alifshop_token';

class ApiClient {
  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  getToken() {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  }

  setToken(token) {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }

  clearToken() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      // Handle 204 No Content
      if (response.status === 204) {
        return null;
      }

      let data;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        let errorMessage = 'Произошла ошибка при запросе к серверу';
        if (data && typeof data === 'object' && data.error) {
          errorMessage = data.error.message || data.error.code || JSON.stringify(data.error);
        } else if (typeof data === 'string' && data.trim()) {
          errorMessage = data;
        }

        const error = new Error(errorMessage);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (err) {
      if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
        const netErr = new Error('Бэкенд-сервер недоступен. Убедитесь, что сервер запущен на порту 8080.');
        netErr.status = 0;
        throw netErr;
      }
      throw err;
    }
  }

  // ========== HEALTH ==========
  async checkHealth() {
    try {
      return await this.request('/health', { method: 'GET' });
    } catch (e) {
      return null;
    }
  }

  // ========== AUTH & USER ==========
  async register(email, password) {
    return await this.request('/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async login(email, password) {
    const data = await this.request('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data && data.token) {
      this.setToken(data.token);
    }
    return data;
  }

  async getMe() {
    return await this.request('/users/me', { method: 'GET' });
  }

  async updateMe(userData) {
    return await this.request('/user/me', {
      method: 'PATCH',
      body: JSON.stringify(userData),
    });
  }

  // ========== STORES ==========
  async createStore(name, description) {
    return await this.request('/stores', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    });
  }

  async getSellerStore() {
    return await this.request('/stores/seller', { method: 'GET' });
  }

  async getStore(storeId) {
    return await this.request(`/stores/${storeId}`, { method: 'GET' });
  }

  async updateStore(storeId, data) {
    return await this.request(`/stores/${storeId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteStore(storeId) {
    return await this.request(`/stores/${storeId}`, { method: 'DELETE' });
  }

  // ========== CATEGORIES ==========
  async getCategories() {
    const data = await this.request('/categories', { method: 'GET' });
    return Array.isArray(data) ? data : [];
  }

  async getCategory(categoryId) {
    return await this.request(`/categories/${categoryId}`, { method: 'GET' });
  }

  async createCategory(name) {
    return await this.request('/categories', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  }

  async updateCategory(categoryId, name) {
    return await this.request(`/categories/${categoryId}`, {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    });
  }

  async deleteCategory(categoryId) {
    return await this.request(`/categories/${categoryId}`, { method: 'DELETE' });
  }

  // ========== PRODUCTS ==========
  async getProducts(limit = 100, offset = 0) {
    const data = await this.request(`/products?limit=${limit}&offset=${offset}`, { method: 'GET' });
    return Array.isArray(data) ? data : [];
  }

  async getProduct(productId) {
    return await this.request(`/products/${productId}`, { method: 'GET' });
  }

  async getStoreProducts(storeId, limit = 100, offset = 0) {
    const data = await this.request(`/stores/${storeId}/products?limit=${limit}&offset=${offset}`, { method: 'GET' });
    return Array.isArray(data) ? data : [];
  }

  async createProduct({ store_id, category_id, name, description, price, stock }) {
    return await this.request('/products', {
      method: 'POST',
      body: JSON.stringify({
        store_id: Number(store_id),
        category_id: Number(category_id),
        name,
        description: description || '',
        price: Number(price),
        stock: Number(stock),
      }),
    });
  }

  async updateProduct(productId, { category_id, name, description, price, stock }) {
    const payload = {};
    if (category_id !== undefined) payload.category_id = Number(category_id);
    if (name !== undefined) payload.name = name;
    if (description !== undefined) payload.description = description;
    if (price !== undefined) payload.price = Number(price);
    if (stock !== undefined) payload.stock = Number(stock);

    return await this.request(`/products/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  async deleteProduct(productId) {
    return await this.request(`/products/${productId}`, { method: 'DELETE' });
  }

  // ========== ORDERS ==========
  async createOrder({ store_id, items }) {
    return await this.request('/orders', {
      method: 'POST',
      body: JSON.stringify({
        store_id: Number(store_id),
        items: items.map(item => ({
          product_id: Number(item.product_id),
          store_id: Number(item.store_id || store_id),
          quantity: Number(item.quantity),
        })),
      }),
    });
  }

  async getUserOrders() {
    const data = await this.request('/orders', { method: 'GET' });
    return Array.isArray(data) ? data : [];
  }

  async getOrder(orderId) {
    return await this.request(`/orders/${orderId}`, { method: 'GET' });
  }

  async updateOrderStatus(orderId, status) {
    return await this.request(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }
}

export const api = new ApiClient();
