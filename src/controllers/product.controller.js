const productService = require('../services/product.service');

const create = (req, res, next) => {
  try {
    const product = productService.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

const list = (req, res, next) => {
  try {
    const { category, minPrice, maxPrice, page, limit } = req.query;
    const result = productService.list({
      category,
      minPrice: minPrice !== undefined ? Number(minPrice) : undefined,
      maxPrice: maxPrice !== undefined ? Number(maxPrice) : undefined,
      page: Number(page) || 1,
      limit: Number(limit) || 20,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const getOne = (req, res, next) => {
  try {
    const product = productService.getById(req.params.id);
    res.json(product);
  } catch (err) {
    next(err);
  }
};

const update = (req, res, next) => {
  try {
    const product = productService.update(req.params.id, req.body);
    res.json(product);
  } catch (err) {
    next(err);
  }
};

const remove = (req, res, next) => {
  try {
    productService.remove(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = { create, list, getOne, update, remove };