import { demoEngine } from './demoEngine';

const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '';
const IS_DEMO = !API_BASE || import.meta.env.VITE_DEMO_MODE === 'true';

export function isDemoMode() {
  return IS_DEMO;
}

async function request(path, options = {}) {
  const token = localStorage.getItem('hl_token');
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/auth/login') {
    localStorage.removeItem('hl_token');
    localStorage.removeItem('hl_user');
  }
  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

function currentDemoUser() {
  const raw = localStorage.getItem('hl_user');
  return raw ? JSON.parse(raw) : null;
}

export const api = {
  async login(email, password) {
    if (IS_DEMO) return demoEngine.login(email, password);
    return request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  },
  async register(payload) {
    if (IS_DEMO) return demoEngine.register(payload);
    return request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
  },
  async me() {
    if (IS_DEMO) {
      const u = currentDemoUser();
      return { user: u ? demoEngine.getUser(u.id) : null };
    }
    return request('/auth/me');
  },
  async updateProfile(payload) {
    if (IS_DEMO) return { user: demoEngine.updateProfile(currentDemoUser().id, payload) };
    return request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) });
  },
  async addAddress(payload) {
    if (IS_DEMO) return { address: demoEngine.addAddress(currentDemoUser().id, payload) };
    return request('/addresses', { method: 'POST', body: JSON.stringify(payload) });
  },
  async deleteAddress(id) {
    if (IS_DEMO) { demoEngine.deleteAddress(currentDemoUser().id, id); return { ok: true }; }
    return request(`/addresses/${id}`, { method: 'DELETE' });
  },
  async getCategories() {
    if (IS_DEMO) return { categories: demoEngine.getCategories() };
    return request('/categories');
  },
  async getNearbyStores(lat, lng) {
    if (IS_DEMO) return { stores: demoEngine.getNearbyStores(lat, lng), max_radius_km: 15 };
    const qs = lat != null && lng != null ? `?lat=${lat}&lng=${lng}` : '';
    return request(`/stores/nearby${qs}`);
  },
  async getProducts(lat, lng, filters = {}) {
    if (IS_DEMO) return { products: demoEngine.getProducts(lat, lng, filters) };
    const params = new URLSearchParams();
    if (lat != null && lng != null) { params.set('lat', lat); params.set('lng', lng); }
    if (filters.categoryId) params.set('category_id', filters.categoryId);
    if (filters.q) params.set('q', filters.q);
    return request(`/products?${params.toString()}`);
  },
  async getProductDetail(id, lat, lng) {
    if (IS_DEMO) return demoEngine.getProductDetail(id, lat, lng);
    const qs = lat != null && lng != null ? `?lat=${lat}&lng=${lng}` : '';
    return request(`/products/${id}${qs}`);
  },
  async getCart() {
    if (IS_DEMO) {
      const u = currentDemoUser();
      return u ? demoEngine.getCart(u.id) : { items: [], subtotal: 0 };
    }
    return request('/cart');
  },
  async addToCart(productId, quantity = 1) {
    if (IS_DEMO) return demoEngine.addToCart(currentDemoUser().id, productId, quantity);
    return request('/cart', { method: 'POST', body: JSON.stringify({ product_id: productId, quantity }) });
  },
  async updateCart(cartItemOrProductId, quantity) {
    if (IS_DEMO) return demoEngine.updateCartQty(currentDemoUser().id, cartItemOrProductId, quantity);
    return request(`/cart/${cartItemOrProductId}`, { method: 'PUT', body: JSON.stringify({ quantity }) });
  },
  async removeCart(cartItemOrProductId) {
    if (IS_DEMO) return demoEngine.removeFromCart(currentDemoUser().id, cartItemOrProductId);
    return request(`/cart/${cartItemOrProductId}`, { method: 'DELETE' });
  },
  async previewStore(addressId) {
    if (IS_DEMO) return demoEngine.findNearestEligibleStore(currentDemoUser().id, addressId);
    return request('/orders/preview-store', { method: 'POST', body: JSON.stringify({ address_id: addressId }) });
  },
  async checkout(addressId, paymentMethod) {
    if (IS_DEMO) return { order: demoEngine.checkout(currentDemoUser().id, { addressId, paymentMethod }) };
    return request('/orders/checkout', { method: 'POST', body: JSON.stringify({ address_id: addressId, payment_method: paymentMethod }) });
  },
  async getOrders() {
    if (IS_DEMO) return { orders: demoEngine.getOrdersForUser(currentDemoUser().id) };
    return request('/orders');
  },
  async getOrderDetail(id) {
    if (IS_DEMO) return { order: demoEngine.getOrderDetail(id) };
    return request(`/orders/${id}`);
  },
  async cancelOrder(id) {
    if (IS_DEMO) return { order: demoEngine.cancelOrder(currentDemoUser().id, id) };
    return request(`/orders/${id}/cancel`, { method: 'POST' });
  },
  async getDashboard() {
    if (IS_DEMO) return demoEngine.getDashboard(currentDemoUser());
    return request('/manage/dashboard');
  },
  async getManagedStores() {
    if (IS_DEMO) return { stores: demoEngine.getManagedStores(currentDemoUser()) };
    return request('/manage/stores');
  },
  async toggleStoreOpen(storeId) {
    if (IS_DEMO) return { store: demoEngine.toggleStoreOpen(currentDemoUser(), storeId) };
    return request(`/manage/stores/${storeId}/toggle-open`, { method: 'POST' });
  },
  async addStore(payload) {
    if (IS_DEMO) return { store: demoEngine.addStore(currentDemoUser(), payload) };
    return request('/admin/stores', { method: 'POST', body: JSON.stringify(payload) });
  },
  async addCategory(payload) {
    if (IS_DEMO) return { category: demoEngine.addCategory(currentDemoUser(), payload) };
    return request('/admin/categories', { method: 'POST', body: JSON.stringify(payload) });
  },
  async addProduct(payload) {
    if (IS_DEMO) return { product: demoEngine.addProduct(currentDemoUser(), payload) };
    return request('/admin/products', { method: 'POST', body: JSON.stringify(payload) });
  },
  async getInventory(storeId = '') {
    if (IS_DEMO) return { inventory: demoEngine.getInventory(currentDemoUser(), storeId) };
    return request(`/manage/inventory${storeId ? `?store_id=${storeId}` : ''}`);
  },
  async updateStock(id, stock, threshold) {
    if (IS_DEMO) return { store_product: demoEngine.updateStock(currentDemoUser(), id, stock, threshold) };
    return request(`/manage/inventory/${id}`, { method: 'PUT', body: JSON.stringify({ stock, low_stock_threshold: threshold }) });
  },
  async getManagedOrders() {
    if (IS_DEMO) return { orders: demoEngine.getManagedOrders(currentDemoUser()) };
    return request('/manage/orders');
  },
  async updateOrderStatus(orderId, payload) {
    if (IS_DEMO) return { order: demoEngine.updateOrderStatus(currentDemoUser(), orderId, payload) };
    return request(`/manage/orders/${orderId}/status`, { method: 'PUT', body: JSON.stringify(payload) });
  },
  async getCustomers() {
    if (IS_DEMO) return { customers: demoEngine.getCustomers(currentDemoUser()) };
    return request('/admin/customers');
  },
  async getAuditLogs() {
    if (IS_DEMO) return { audit_logs: demoEngine.getAuditLogs(currentDemoUser()) };
    return request('/admin/audit-logs');
  },
};
