const orderService = require('../services/order.service');

const create = async (req, res, next) => {
  try {
    const order = await orderService.placeOrder(req.user.id, req.body.items);
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

const list = (req, res, next) => {
  try {
    const orders = orderService.list(req.user.id, req.user.role);
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

const getOne = (req, res, next) => {
  try {
    const order = orderService.getById(req.params.id, req.user.id, req.user.role);
    res.json(order);
  } catch (err) {
    next(err);
  }
};

const updateStatus = (req, res, next) => {
  try {
    const order = orderService.updateStatus(
      req.params.id,
      req.body.status,
      req.user.id,
      req.user.role
    );
    res.json(order);
  } catch (err) {
    next(err);
  }
};

module.exports = { create, list, getOne, updateStatus };