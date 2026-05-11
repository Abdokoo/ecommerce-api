const { v4: uuidv4 } = require('uuid');

const users = new Map();
const products = new Map();
const orders = new Map();

const now = () => new Date().toISOString();

const userStore = {
  create(data) {
    const user = { id: uuidv4(), createdAt: now(), ...data };
    users.set(user.id, user);
    return user;
  },
  findById(id) {
    return users.get(id) || null;
  },
  findByEmail(email) {
    for (const u of users.values()) {
      if (u.email === email) return u;
    }
    return null;
  },
};

const productStore = {
  create(data) {
    const product = {
      id: uuidv4(),
      createdAt: now(),
      updatedAt: now(),
      ...data,
    };
    products.set(product.id, product);
    return product;
  },
  findById(id) {
    return products.get(id) || null;
  },
  findAll({ category, minPrice, maxPrice, page = 1, limit = 20 } = {}) {
    let items = Array.from(products.values()).filter((p) => !p.deleted);

    if (category) items = items.filter((p) => p.category === category);
    if (minPrice !== undefined) items = items.filter((p) => p.price >= minPrice);
    if (maxPrice !== undefined) items = items.filter((p) => p.price <= maxPrice);

    const total = items.length;
    const start = (page - 1) * limit;
    const data = items.slice(start, start + limit);

    return { data, total, page: Number(page), limit: Number(limit) };
  },
  update(id, data) {
    const product = products.get(id);
    if (!product || product.deleted) return null;
    const updated = { ...product, ...data, id, updatedAt: now() };
    products.set(id, updated);
    return updated;
  },
  delete(id) {
    const product = products.get(id);
    if (!product) return false;
    products.set(id, { ...product, deleted: true, updatedAt: now() });
    return true;
  },
};

const orderStore = {
  create(data) {
    const order = {
      id: uuidv4(),
      status: 'pending',
      createdAt: now(),
      updatedAt: now(),
      ...data,
    };
    orders.set(order.id, order);
    return order;
  },
  findById(id) {
    return orders.get(id) || null;
  },
  findByUser(userId) {
    return Array.from(orders.values()).filter((o) => o.userId === userId);
  },
  findAll() {
    return Array.from(orders.values());
  },
  update(id, data) {
    const order = orders.get(id);
    if (!order) return null;
    const updated = { ...order, ...data, id, updatedAt: now() };
    orders.set(id, updated);
    return updated;
  },
};

module.exports = { userStore, productStore, orderStore };