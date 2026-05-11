const { productStore } = require('../models/store');

class ProductService {
  create({ name, description, price, category, stock, imageUrl }) {
    if (price <= 0) {
      const err = new Error('Price must be greater than zero');
      err.statusCode = 422;
      throw err;
    }
    if (stock < 0) {
      const err = new Error('Stock cannot be negative');
      err.statusCode = 422;
      throw err;
    }

    return productStore.create({ name, description, price, category, stock, imageUrl });
  }

  list(filters) {
    return productStore.findAll(filters);
  }

  getById(id) {
    const product = productStore.findById(id);
    if (!product || product.deleted) {
      const err = new Error('Product not found');
      err.statusCode = 404;
      throw err;
    }
    return product;
  }

  update(id, data) {
    const existing = this.getById(id);
    if (data.price !== undefined && data.price <= 0) {
      const err = new Error('Price must be greater than zero');
      err.statusCode = 422;
      throw err;
    }
    return productStore.update(id, data);
  }

  remove(id) {
    this.getById(id);
    productStore.delete(id);
  }

  decrementStock(id, quantity) {
    const product = this.getById(id);
    if (product.stock < quantity) {
      const err = new Error(`Insufficient stock for product "${product.name}"`);
      err.statusCode = 409;
      throw err;
    }
    return productStore.update(id, { stock: product.stock - quantity });
  }
}

module.exports = new ProductService();