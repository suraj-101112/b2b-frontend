const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081').replace(/\/+$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (res.status === 204) {
    return null;
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    throw new Error(data?.error || data?.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  baseUrl: API_BASE,
  health: () => request('/api/health'),
  login: (username, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  // Products
  getProducts: () => request('/api/products'),
  createProduct: (body) => request('/api/products', { method: 'POST', body: JSON.stringify(body) }),
  updateProduct: (id, body) => request(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteProduct: (id) => request(`/api/products/${id}`, { method: 'DELETE' }),

  // Suppliers
  getSuppliers: () => request('/api/suppliers'),
  createSupplier: (body) => request('/api/suppliers', { method: 'POST', body: JSON.stringify(body) }),
  updateSupplier: (id, body) => request(`/api/suppliers/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteSupplier: (id) => request(`/api/suppliers/${id}`, { method: 'DELETE' }),

  // Retailers
  getRetailers: () => request('/api/retailers'),
  createRetailer: (body) => request('/api/retailers', { method: 'POST', body: JSON.stringify(body) }),
  updateRetailer: (id, body) => request(`/api/retailers/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteRetailer: (id) => request(`/api/retailers/${id}`, { method: 'DELETE' }),

  // Inventory
  getInventory: () => request('/api/inventory'),
  addStock: (productId, quantity) =>
    request('/api/inventory/add-stock', {
      method: 'POST',
      body: JSON.stringify({ productId: Number(productId), quantity: Number(quantity) }),
    }),
  updateStock: (productId, quantity) =>
    request(`/api/inventory/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity: Number(quantity) }),
    }),
  deleteInventory: (inventoryId) => request(`/api/inventory/${inventoryId}`, { method: 'DELETE' }),

  // Orders
  getOrders: () => request('/api/orders'),
  createOrder: (body) => request('/api/orders', { method: 'POST', body: JSON.stringify(body) }),
  updateOrderStatus: (id, orderStatus) =>
    request(`/api/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ orderStatus }),
    }),
  deleteOrder: (id) => request(`/api/orders/${id}`, { method: 'DELETE' }),

  // Payments
  getPayments: () => request('/api/payments'),
  createPayment: (body) => request('/api/payments', { method: 'POST', body: JSON.stringify(body) }),
  updatePaymentStatus: (id, paymentStatus) =>
    request(`/api/payments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ paymentStatus }),
    }),
  deletePayment: (id) => request(`/api/payments/${id}`, { method: 'DELETE' }),

  // Reports
  getReportsSummary: () => request('/api/reports/summary'),
};
