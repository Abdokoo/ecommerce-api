const { orderStore } = require('../models/store');
const productService = require('./product.service');

const VALID_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

class OrderService {
  async placeOrder(userId, items) {
    if (!items || items.length === 0) {
      const err = new Error('Order must contain at least one item');
      err.statusCode = 422;
      throw err;
    }

    const enriched = items.map(({ productId, quantity }) => {
      const product = productService.getById(productId);
      if (quantity < 1) {
        const err = new Error('Quantity must be at least 1');
        err.statusCode = 422;
        throw err;
      }
      if (product.stock < quantity) {
        const err = new Error(`Insufficient stock for "${product.name}"`);
        err.statusCode = 409;
        throw err;
      }
      return { productId, quantity, unitPrice: product.price, name: product.name };
    });

    enriched.forEach(({ productId, quantity }) => {
      productService.decrementStock(productId, quantity);
    });

    const totalAmount = enriched.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );

    const order = orderStore.create({ userId, items: enriched, totalAmount });
    return order;
  }

  list(userId, role) {
    if (role === 'admin') return orderStore.findAll();
    return orderStore.findByUser(userId);
  }

  getById(id, userId, role) {
    const order = orderStore.findById(id);
    if (!order) {
      const err = new Error('Order not found');
      err.statusCode = 404;
      throw err;
    }
    if (role !== 'admin' && order.userId !== userId) {
      const err = new Error('Forbidden');
      err.statusCode = 403;
      throw err;
    }
    return order;
  }

  updateStatus(id, newStatus, userId, role) {
    const order = this.getById(id, userId, role);

    const allowed = VALID_TRANSITIONS[order.status] || [];
    if (!allowed.includes(newStatus)) {
      const err = new Error(
        `Cannot transition order from "${order.status}" to "${newStatus}"`
      );
      err.statusCode = 422;
      throw err;
    }

    if (role !== 'admin' && newStatus !== 'cancelled') {
      const err = new Error('Customers may only cancel their own orders');
      err.statusCode = 403;
      throw err;
    }

    return orderStore.update(id, { status: newStatus });
  }
}

module.exports = new OrderService();