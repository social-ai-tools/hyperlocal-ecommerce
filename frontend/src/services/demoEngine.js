import { haversineKm, MAX_DELIVERY_RADIUS_KM } from '../utils/geo';

const STORAGE_KEY = 'hyperlocal_demo_db_v1';

const INITIAL_DB = {
  users: [
    { id: 1, name: 'Platform Admin', email: 'admin@hyperlocal.test', phone: '9876500001', role: 'admin', password: 'Admin@1234', failed_attempts: 0, locked_until: null, created_at: '2026-01-10' },
    { id: 2, name: 'Ramesh Sharma (Owner)', email: 'owner1@hyperlocal.test', phone: '9876500002', role: 'store_owner', password: 'Owner@1234', failed_attempts: 0, locked_until: null, created_at: '2026-01-10' },
    { id: 3, name: 'Aarav Verma', email: 'customer@hyperlocal.test', phone: '9876500003', role: 'customer', password: 'Customer@1234', failed_attempts: 0, locked_until: null, created_at: '2026-01-12' },
  ],
  addresses: [
    { id: 1, user_id: 3, label: 'Home (MI Road)', street: '42 Panch Batti, MI Road', city: 'Jaipur', pincode: '302001', latitude: 26.9124, longitude: 75.7873, is_default: true },
    { id: 2, user_id: 3, label: 'Office (Malviya Nagar)', street: '18 Gaurav Tower Road', city: 'Jaipur', pincode: '302017', latitude: 26.8549, longitude: 75.8243, is_default: false },
  ],
  categories: [
    { id: 1, name: 'Groceries & Staples', slug: 'groceries-staples', description: 'Rice, flour, pulses, and cooking oils', is_active: true },
    { id: 2, name: 'Dairy & Bakery', slug: 'dairy-bakery', description: 'Fresh milk, paneer, bread, and butter', is_active: true },
    { id: 3, name: 'Fresh Produce', slug: 'fresh-produce', description: 'Daily vegetables and seasonal fruits', is_active: true },
    { id: 4, name: 'Household Care', slug: 'household-care', description: 'Dishwash, detergent, and cleaning supplies', is_active: true },
  ],
  products: [
    { id: 1, category_id: 1, name: 'Basmati Rice Premium', unit: '5 kg', price: 420, mrp: 495, image_url: '/assets/basmati-rice.svg', description: 'Aged long-grain aromatic basmati rice', is_active: true },
    { id: 2, category_id: 1, name: 'Whole Wheat Chakki Atta', unit: '5 kg', price: 245, mrp: 280, image_url: '/assets/wheat-atta.svg', description: 'Stone-ground fresh whole wheat flour', is_active: true },
    { id: 3, category_id: 2, name: 'Fresh Toned Milk', unit: '1 L', price: 56, mrp: 60, image_url: '/assets/toned-milk.svg', description: 'Pasteurized daily milk pouch', is_active: true },
    { id: 4, category_id: 2, name: 'Multigrain Sandwich Bread', unit: '400 g', price: 48, mrp: 55, image_url: '/assets/multigrain-bread.svg', description: 'Soft freshly baked multigrain loaf', is_active: true },
    { id: 5, category_id: 3, name: 'Farm Fresh Tomatoes', unit: '1 kg', price: 38, mrp: 50, image_url: '/assets/fresh-tomatoes.svg', description: 'Ripe local farm tomatoes', is_active: true },
    { id: 6, category_id: 4, name: 'Liquid Dishwash Gel', unit: '750 ml', price: 155, mrp: 190, image_url: '/assets/dishwash-gel.svg', description: 'Concentrated lemon dishwash gel', is_active: true },
    { id: 7, category_id: 1, name: 'Cold Pressed Mustard Oil', unit: '1 L', price: 185, mrp: 215, image_url: '/assets/mustard-oil.svg', description: 'Pure kachi ghani mustard oil', is_active: true },
    { id: 8, category_id: 2, name: 'Fresh Malai Paneer', unit: '200 g', price: 92, mrp: 110, image_url: '/assets/malai-paneer.svg', description: 'Soft cottage cheese pack', is_active: true },
  ],
  stores: [
    { id: 1, owner_id: 2, name: 'FreshMart Local (C-Scheme)', phone: '9829011101', address: '14 Ahinsa Circle, C-Scheme', city: 'Jaipur', pincode: '302001', latitude: 26.9089, longitude: 75.8005, is_open: true },
    { id: 2, owner_id: 2, name: 'GreenBasket Express (Vaishali)', phone: '9829011102', address: '88 Amrapali Marg, Vaishali Nagar', city: 'Jaipur', pincode: '302019', latitude: 26.9116, longitude: 75.7445, is_open: true },
    { id: 3, owner_id: 1, name: 'CityCorner Kirana (Malviya Nagar)', phone: '9829011104', address: 'Sector 4, Malviya Nagar', city: 'Jaipur', pincode: '302017', latitude: 26.8580, longitude: 75.8180, is_open: true },
    { id: 4, owner_id: 1, name: 'Highway Mega Mart (Outskirts >15 km)', phone: '9829011103', address: 'Sitapura Industrial Area', city: 'Jaipur', pincode: '302022', latitude: 26.7620, longitude: 75.8590, is_open: true },
  ],
  store_products: [
    { id: 1, store_id: 1, product_id: 1, stock: 24, low_stock_threshold: 5, is_available: true },
    { id: 2, store_id: 1, product_id: 2, stock: 18, low_stock_threshold: 5, is_available: true },
    { id: 3, store_id: 1, product_id: 3, stock: 30, low_stock_threshold: 5, is_available: true },
    { id: 4, store_id: 1, product_id: 4, stock: 4, low_stock_threshold: 5, is_available: true },
    { id: 5, store_id: 1, product_id: 5, stock: 15, low_stock_threshold: 5, is_available: true },
    { id: 6, store_id: 1, product_id: 6, stock: 3, low_stock_threshold: 5, is_available: true },
    { id: 7, store_id: 1, product_id: 7, stock: 12, low_stock_threshold: 5, is_available: true },
    { id: 8, store_id: 1, product_id: 8, stock: 0, low_stock_threshold: 5, is_available: true },
    { id: 9, store_id: 2, product_id: 1, stock: 16, low_stock_threshold: 5, is_available: true },
    { id: 10, store_id: 2, product_id: 2, stock: 22, low_stock_threshold: 5, is_available: true },
    { id: 11, store_id: 2, product_id: 3, stock: 25, low_stock_threshold: 5, is_available: true },
    { id: 12, store_id: 2, product_id: 4, stock: 14, low_stock_threshold: 5, is_available: true },
    { id: 13, store_id: 2, product_id: 5, stock: 19, low_stock_threshold: 5, is_available: true },
    { id: 14, store_id: 2, product_id: 6, stock: 11, low_stock_threshold: 5, is_available: true },
    { id: 15, store_id: 2, product_id: 7, stock: 9, low_stock_threshold: 5, is_available: true },
    { id: 16, store_id: 2, product_id: 8, stock: 10, low_stock_threshold: 5, is_available: true },
    { id: 17, store_id: 3, product_id: 1, stock: 12, low_stock_threshold: 5, is_available: true },
    { id: 18, store_id: 3, product_id: 3, stock: 20, low_stock_threshold: 5, is_available: true },
    { id: 19, store_id: 3, product_id: 5, stock: 14, low_stock_threshold: 5, is_available: true },
    { id: 20, store_id: 3, product_id: 8, stock: 8, low_stock_threshold: 5, is_available: true },
  ],
  carts: {},
  orders: [
    {
      id: 101,
      order_number: 'HL-DEMO101',
      user_id: 3,
      store_id: 1,
      address_id: 1,
      distance_km: 1.37,
      subtotal: 476,
      delivery_fee: 20,
      total_amount: 496,
      status: 'delivered',
      created_at: '2026-12-06T10:15:00Z',
      items: [
        { id: 1, product_id: 1, product_name: 'Basmati Rice Premium', quantity: 1, unit_price: 420, line_total: 420 },
        { id: 2, product_id: 3, product_name: 'Fresh Toned Milk', quantity: 1, unit_price: 56, line_total: 56 },
      ],
      payment: { method: 'online_simulated', status: 'paid', transaction_ref: 'SIM-TXN-88412A', amount: 496, paid_at: '2026-12-06T10:15:05Z' },
      delivery: { delivery_person_name: 'Vikram Singh', delivery_person_phone: '9829099112', status: 'delivered', delivered_at: '2026-12-06T10:42:00Z' },
    },
  ],
  audit_logs: [
    { id: 1, user_id: 1, user_email: 'admin@hyperlocal.test', action: 'system_boot', details: 'Seeded demo database with 12 relational models', ip_address: '127.0.0.1', created_at: '2026-12-06T09:00:00Z' },
    { id: 2, user_id: 3, user_email: 'customer@hyperlocal.test', action: 'order_created', details: 'Order HL-DEMO101 assigned to FreshMart Local (1.37 km)', ip_address: '127.0.0.1', created_at: '2026-12-06T10:15:00Z' },
  ],
};

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage parse failure
  }
  const copy = JSON.parse(JSON.stringify(INITIAL_DB));
  saveDb(copy);
  return copy;
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore quota errors
  }
}

function logAudit(db, userId, action, details) {
  const user = db.users.find((u) => u.id === userId);
  db.audit_logs.unshift({
    id: Date.now() + Math.floor(Math.random() * 100),
    user_id: userId || null,
    user_email: user?.email || 'guest',
    action,
    details,
    ip_address: '127.0.0.1',
    created_at: new Date().toISOString(),
  });
  db.audit_logs = db.audit_logs.slice(0, 120);
}

export function resetDemoDb() {
  const copy = JSON.parse(JSON.stringify(INITIAL_DB));
  saveDb(copy);
  return copy;
}

export const demoEngine = {
  login(email, password) {
    const db = loadDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (user && user.locked_until && new Date(user.locked_until) > new Date()) {
      const mins = Math.max(1, Math.ceil((new Date(user.locked_until) - new Date()) / 60000));
      throw new Error(`Your account is temporarily locked for ${mins} minute(s) due to 5 failed login attempts.`);
    }
    if (!user || user.password !== password) {
      if (user) {
        user.failed_attempts = (user.failed_attempts || 0) + 1;
        if (user.failed_attempts >= 5) {
          user.locked_until = new Date(Date.now() + 15 * 60000).toISOString();
          logAudit(db, user.id, 'account_locked', 'Locked 15 min after 5 failed logins');
        } else {
          logAudit(db, user.id, 'login_failed', `Attempt ${user.failed_attempts} failed`);
        }
        saveDb(db);
      } else {
        logAudit(db, null, 'login_failed', `Unknown email: ${email}`);
        saveDb(db);
      }
      throw new Error('Invalid email or password.');
    }
    user.failed_attempts = 0;
    user.locked_until = null;
    logAudit(db, user.id, 'login_success', `Logged in as ${user.role}`);
    saveDb(db);
    return { user: { ...user, addresses: db.addresses.filter((a) => a.user_id === user.id) }, token: `demo-sanctum-${user.id}-${Date.now()}` };
  },

  register({ name, email, phone, password }) {
    const db = loadDb();
    if (db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }
    const strong = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!strong.test(password)) {
      throw new Error('Password must be 8+ chars with uppercase, lowercase, number, and symbol.');
    }
    const user = {
      id: Math.max(0, ...db.users.map((u) => u.id)) + 1,
      name,
      email: email.trim().toLowerCase(),
      phone,
      role: 'customer',
      password,
      failed_attempts: 0,
      locked_until: null,
      created_at: new Date().toISOString().slice(0, 10),
    };
    db.users.push(user);
    logAudit(db, user.id, 'user_registered', `Customer registered: ${user.email}`);
    saveDb(db);
    return { user: { ...user, addresses: [] }, token: `demo-sanctum-${user.id}-${Date.now()}` };
  },

  getUser(userId) {
    const db = loadDb();
    const user = db.users.find((u) => u.id === userId);
    if (!user) return null;
    return { ...user, addresses: db.addresses.filter((a) => a.user_id === userId) };
  },

  updateProfile(userId, { name, phone }) {
    const db = loadDb();
    const user = db.users.find((u) => u.id === userId);
    if (!user) throw new Error('User not found.');
    user.name = name;
    user.phone = phone;
    logAudit(db, userId, 'profile_updated', 'Profile details updated');
    saveDb(db);
    return this.getUser(userId);
  },

  addAddress(userId, addr) {
    const db = loadDb();
    if (addr.is_default) {
      db.addresses.filter((a) => a.user_id === userId).forEach((a) => { a.is_default = false; });
    }
    const row = {
      id: Math.max(0, ...db.addresses.map((a) => a.id)) + 1,
      user_id: userId,
      ...addr,
      latitude: Number(addr.latitude),
      longitude: Number(addr.longitude),
    };
    db.addresses.push(row);
    saveDb(db);
    return row;
  },

  deleteAddress(userId, addressId) {
    const db = loadDb();
    db.addresses = db.addresses.filter((a) => !(a.id === addressId && a.user_id === userId));
    saveDb(db);
  },

  getCategories() {
    return loadDb().categories.filter((c) => c.is_active);
  },

  getNearbyStores(lat, lng) {
    const db = loadDb();
    return db.stores
      .map((s) => {
        const d = lat != null && lng != null ? haversineKm(lat, lng, s.latitude, s.longitude) : null;
        return { ...s, distance_km: d, within_radius: d === null ? true : d <= MAX_DELIVERY_RADIUS_KM };
      })
      .sort((a, b) => (a.distance_km ?? 0) - (b.distance_km ?? 0));
  },

  getProducts(lat, lng, { categoryId = '', q = '', onlyInStock = false } = {}) {
    const db = loadDb();
    const openNearbyIds = new Set(
      db.stores
        .filter((s) => s.is_open && (lat == null || lng == null || haversineKm(lat, lng, s.latitude, s.longitude) <= MAX_DELIVERY_RADIUS_KM))
        .map((s) => s.id)
    );
    return db.products
      .filter((p) => p.is_active)
      .filter((p) => !categoryId || String(p.category_id) === String(categoryId))
      .filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()) || p.description.toLowerCase().includes(q.toLowerCase()))
      .map((p) => {
        const category = db.categories.find((c) => c.id === p.category_id);
        const nearbyCount = db.store_products.filter(
          (sp) => sp.product_id === p.id && sp.is_available && sp.stock > 0 && openNearbyIds.has(sp.store_id)
        ).length;
        return { ...p, category, nearby_store_count: nearbyCount };
      })
      .filter((p) => !onlyInStock || p.nearby_store_count > 0);
  },

  getProductDetail(productId, lat, lng) {
    const db = loadDb();
    const product = db.products.find((p) => p.id === Number(productId));
    if (!product) return null;
    const category = db.categories.find((c) => c.id === product.category_id);
    const availability = db.store_products
      .filter((sp) => sp.product_id === product.id)
      .map((sp) => {
        const store = db.stores.find((s) => s.id === sp.store_id);
        const distance_km = lat != null && lng != null ? haversineKm(lat, lng, store.latitude, store.longitude) : null;
        return { store_id: store.id, store_name: store.name, is_open: store.is_open, stock: sp.stock, distance_km };
      })
      .filter((r) => r.distance_km === null || r.distance_km <= MAX_DELIVERY_RADIUS_KM)
      .sort((a, b) => (a.distance_km ?? 0) - (b.distance_km ?? 0));
    return { product: { ...product, category }, store_availability: availability };
  },

  getCart(userId) {
    const db = loadDb();
    const raw = db.carts[userId] || [];
    const items = raw
      .map((row) => ({ ...row, product: db.products.find((p) => p.id === row.product_id) }))
      .filter((row) => row.product);
    const subtotal = items.reduce((sum, i) => sum + i.quantity * i.product.price, 0);
    return { items, subtotal: Number(subtotal.toFixed(2)) };
  },

  addToCart(userId, productId, quantity = 1) {
    const db = loadDb();
    const list = db.carts[userId] || [];
    const existing = list.find((i) => i.product_id === Number(productId));
    if (existing) existing.quantity = Math.min(50, existing.quantity + quantity);
    else list.push({ id: Date.now(), product_id: Number(productId), quantity });
    db.carts[userId] = list;
    saveDb(db);
    return this.getCart(userId);
  },

  updateCartQty(userId, productId, quantity) {
    const db = loadDb();
    const list = db.carts[userId] || [];
    const item = list.find((i) => i.product_id === Number(productId));
    if (item) item.quantity = Math.max(1, Math.min(50, Number(quantity)));
    saveDb(db);
    return this.getCart(userId);
  },

  removeFromCart(userId, productId) {
    const db = loadDb();
    db.carts[userId] = (db.carts[userId] || []).filter((i) => i.product_id !== Number(productId));
    saveDb(db);
    return this.getCart(userId);
  },

  findNearestEligibleStore(userId, addressId) {
    const db = loadDb();
    const address = db.addresses.find((a) => a.id === Number(addressId) && a.user_id === userId);
    if (!address) throw new Error('Please choose a delivery address.');
    const cart = this.getCart(userId);
    if (!cart.items.length) throw new Error('Your cart is empty.');

    const candidates = db.stores
      .filter((s) => s.is_open)
      .map((s) => ({ store: s, distance_km: haversineKm(address.latitude, address.longitude, s.latitude, s.longitude) }))
      .filter((c) => c.distance_km <= MAX_DELIVERY_RADIUS_KM)
      .sort((a, b) => a.distance_km - b.distance_km);

    for (const c of candidates) {
      const ok = cart.items.every((item) => {
        const sp = db.store_products.find((row) => row.store_id === c.store.id && row.product_id === item.product_id && row.is_available);
        return sp && sp.stock >= item.quantity;
      });
      if (ok) return { eligible: true, store: c.store, distance_km: c.distance_km };
    }

    return {
      eligible: false,
      message: 'No open store within 15 km currently holds stock for all items in your cart.',
    };
  },

  checkout(userId, { addressId, paymentMethod }) {
    const db = loadDb();
    const match = this.findNearestEligibleStore(userId, addressId);
    if (!match.eligible) throw new Error(match.message);

    const cart = this.getCart(userId);
    const deliveryFee = 20;
    const total = Number((cart.subtotal + deliveryFee).toFixed(2));
    const isOnline = paymentMethod === 'online_simulated';

    const order = {
      id: Math.max(100, ...db.orders.map((o) => o.id)) + 1,
      order_number: `HL-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      user_id: userId,
      store_id: match.store.id,
      address_id: Number(addressId),
      distance_km: match.distance_km,
      subtotal: cart.subtotal,
      delivery_fee: deliveryFee,
      total_amount: total,
      status: 'pending',
      created_at: new Date().toISOString(),
      items: cart.items.map((i, idx) => ({
        id: idx + 1,
        product_id: i.product_id,
        product_name: i.product.name,
        quantity: i.quantity,
        unit_price: i.product.price,
        line_total: Number((i.quantity * i.product.price).toFixed(2)),
      })),
      payment: {
        method: paymentMethod,
        status: isOnline ? 'paid' : 'pending',
        transaction_ref: isOnline ? `SIM-TXN-${Math.random().toString(36).slice(2, 10).toUpperCase()}` : null,
        amount: total,
        paid_at: isOnline ? new Date().toISOString() : null,
      },
      delivery: {
        delivery_person_name: null,
        delivery_person_phone: null,
        status: 'pending',
        delivered_at: null,
      },
    };

    for (const item of cart.items) {
      const sp = db.store_products.find((row) => row.store_id === match.store.id && row.product_id === item.product_id);
      if (sp) sp.stock -= item.quantity;
    }

    db.orders.unshift(order);
    db.carts[userId] = [];
    logAudit(db, userId, 'order_created', `Order ${order.order_number} assigned to ${match.store.name} (${match.distance_km} km)`);
    saveDb(db);
    return this.hydrateOrder(db, order);
  },

  hydrateOrder(db, order) {
    return {
      ...order,
      store: db.stores.find((s) => s.id === order.store_id),
      address: db.addresses.find((a) => a.id === order.address_id),
      user: db.users.find((u) => u.id === order.user_id),
    };
  },

  getOrdersForUser(userId) {
    const db = loadDb();
    return db.orders.filter((o) => o.user_id === userId).map((o) => this.hydrateOrder(db, o));
  },

  getOrderDetail(orderId) {
    const db = loadDb();
    const order = db.orders.find((o) => o.id === Number(orderId));
    return order ? this.hydrateOrder(db, order) : null;
  },

  cancelOrder(userId, orderId) {
    const db = loadDb();
    const order = db.orders.find((o) => o.id === Number(orderId) && o.user_id === userId);
    if (!order) throw new Error('Order not found.');
    if (!['pending', 'confirmed'].includes(order.status)) {
      throw new Error('Order can no longer be canceled after packing starts.');
    }
    order.items.forEach((item) => {
      const sp = db.store_products.find((r) => r.store_id === order.store_id && r.product_id === item.product_id);
      if (sp) sp.stock += item.quantity;
    });
    order.status = 'canceled';
    order.delivery.status = 'canceled';
    if (order.payment.status === 'paid') order.payment.status = 'refunded';
    logAudit(db, userId, 'order_canceled', `Canceled order ${order.order_number}`);
    saveDb(db);
    return this.hydrateOrder(db, order);
  },

  // Admin & Store Owner operations
  getDashboard(user) {
    const db = loadDb();
    const scopedStoreIds = user.role === 'store_owner'
      ? new Set(db.stores.filter((s) => s.owner_id === user.id).map((s) => s.id))
      : new Set(db.stores.map((s) => s.id));
    const orders = db.orders.filter((o) => scopedStoreIds.has(o.store_id));
    const lowStock = db.store_products.filter((sp) => scopedStoreIds.has(sp.store_id) && sp.stock <= sp.low_stock_threshold).length;
    return {
      kpis: {
        total_customers: db.users.filter((u) => u.role === 'customer').length,
        total_stores: db.stores.length,
        open_stores: db.stores.filter((s) => s.is_open).length,
        total_products: db.products.length,
        total_orders: orders.length,
        total_revenue: Number(orders.filter((o) => o.status !== 'canceled').reduce((s, o) => s + o.total_amount, 0).toFixed(2)),
        low_stock_alerts: lowStock,
      },
      recent_orders: orders.slice(0, 5).map((o) => this.hydrateOrder(db, o)),
    };
  },

  getManagedStores(user) {
    const db = loadDb();
    return db.stores
      .filter((s) => user.role === 'admin' || s.owner_id === user.id)
      .map((s) => ({ ...s, owner: db.users.find((u) => u.id === s.owner_id) }));
  },

  toggleStoreOpen(user, storeId) {
    const db = loadDb();
    const store = db.stores.find((s) => s.id === Number(storeId));
    if (!store) throw new Error('Store not found.');
    if (user.role === 'store_owner' && store.owner_id !== user.id) throw new Error('Forbidden');
    store.is_open = !store.is_open;
    logAudit(db, user.id, 'store_toggled', `${store.name} open=${store.is_open}`);
    saveDb(db);
    return store;
  },

  addStore(user, payload) {
    const db = loadDb();
    if (user.role !== 'admin') throw new Error('Forbidden');
    const store = {
      id: Math.max(0, ...db.stores.map((s) => s.id)) + 1,
      owner_id: Number(payload.owner_id || 2),
      name: payload.name,
      phone: payload.phone,
      address: payload.address,
      city: payload.city,
      pincode: payload.pincode,
      latitude: Number(payload.latitude),
      longitude: Number(payload.longitude),
      is_open: true,
    };
    db.stores.push(store);
    logAudit(db, user.id, 'store_created', `Added store: ${store.name}`);
    saveDb(db);
    return store;
  },

  addCategory(user, { name, description }) {
    const db = loadDb();
    if (user.role !== 'admin') throw new Error('Forbidden');
    const cat = { id: Math.max(0, ...db.categories.map((c) => c.id)) + 1, name, slug: name.toLowerCase().replace(/\s+/g, '-'), description, is_active: true };
    db.categories.push(cat);
    saveDb(db);
    return cat;
  },

  addProduct(user, payload) {
    const db = loadDb();
    if (user.role !== 'admin') throw new Error('Forbidden');
    const prod = {
      id: Math.max(0, ...db.products.map((p) => p.id)) + 1,
      category_id: Number(payload.category_id),
      name: payload.name,
      unit: payload.unit,
      price: Number(payload.price),
      description: payload.description || '',
      is_active: true,
    };
    db.products.push(prod);
    db.stores.forEach((s) => {
      db.store_products.push({
        id: Math.max(0, ...db.store_products.map((sp) => sp.id)) + 1,
        store_id: s.id,
        product_id: prod.id,
        stock: 15,
        low_stock_threshold: 5,
        is_available: true,
      });
    });
    logAudit(db, user.id, 'product_created', `Created product: ${prod.name}`);
    saveDb(db);
    return prod;
  },

  getInventory(user, storeId = '') {
    const db = loadDb();
    const allowedIds = user.role === 'store_owner'
      ? new Set(db.stores.filter((s) => s.owner_id === user.id).map((s) => s.id))
      : new Set(db.stores.map((s) => s.id));
    return db.store_products
      .filter((sp) => allowedIds.has(sp.store_id) && (!storeId || String(sp.store_id) === String(storeId)))
      .map((sp) => ({
        ...sp,
        store: db.stores.find((s) => s.id === sp.store_id),
        product: db.products.find((p) => p.id === sp.product_id),
      }));
  },

  updateStock(user, spId, stock, threshold) {
    const db = loadDb();
    const sp = db.store_products.find((r) => r.id === Number(spId));
    if (!sp) throw new Error('Inventory row not found.');
    const store = db.stores.find((s) => s.id === sp.store_id);
    if (user.role === 'store_owner' && store.owner_id !== user.id) throw new Error('Forbidden');
    sp.stock = Math.max(0, Number(stock));
    if (threshold != null) sp.low_stock_threshold = Math.max(1, Number(threshold));
    const product = db.products.find((p) => p.id === sp.product_id);
    logAudit(db, user.id, 'stock_updated', `${product?.name} at ${store?.name} set to ${sp.stock}`);
    saveDb(db);
    return sp;
  },

  getManagedOrders(user) {
    const db = loadDb();
    const allowedIds = user.role === 'store_owner'
      ? new Set(db.stores.filter((s) => s.owner_id === user.id).map((s) => s.id))
      : new Set(db.stores.map((s) => s.id));
    return db.orders.filter((o) => allowedIds.has(o.store_id)).map((o) => this.hydrateOrder(db, o));
  },

  updateOrderStatus(user, orderId, { status, delivery_person_name, delivery_person_phone }) {
    const db = loadDb();
    const order = db.orders.find((o) => o.id === Number(orderId));
    if (!order) throw new Error('Order not found.');
    order.status = status;
    if (delivery_person_name) order.delivery.delivery_person_name = delivery_person_name;
    if (delivery_person_phone) order.delivery.delivery_person_phone = delivery_person_phone;
    if (status === 'out_for_delivery') order.delivery.status = 'in_transit';
    else if (status === 'delivered') {
      order.delivery.status = 'delivered';
      order.delivery.delivered_at = new Date().toISOString();
      if (order.payment.method === 'cod') {
        order.payment.status = 'paid';
        order.payment.paid_at = new Date().toISOString();
      }
    } else if (status === 'canceled') {
      order.delivery.status = 'canceled';
      if (order.payment.status === 'paid') order.payment.status = 'refunded';
    } else if (delivery_person_name) {
      order.delivery.status = 'assigned';
    }
    logAudit(db, user.id, 'order_status_updated', `${order.order_number} -> ${status}`);
    saveDb(db);
    return this.hydrateOrder(db, order);
  },

  getCustomers(user) {
    if (user.role !== 'admin') throw new Error('Forbidden');
    const db = loadDb();
    return db.users
      .filter((u) => u.role === 'customer')
      .map((u) => ({
        ...u,
        orders_count: db.orders.filter((o) => o.user_id === u.id).length,
      }));
  },

  getAuditLogs(user) {
    if (user.role !== 'admin') throw new Error('Forbidden');
    return loadDb().audit_logs;
  },
};
