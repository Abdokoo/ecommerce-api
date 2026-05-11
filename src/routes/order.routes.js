const { Router } = require('express');
const ctrl = require('../controllers/order.controller');
const { authenticate } = require('../middleware/auth.middleware');
const {
  createOrderRules,
  updateOrderStatusRules,
  idParamRules,
  validate,
} = require('../validators');

const router = Router();

router.use(authenticate);

router.post('/', createOrderRules, validate, ctrl.create);
router.get('/', ctrl.list);
router.get('/:id', idParamRules, validate, ctrl.getOne);
router.patch('/:id/status', idParamRules, updateOrderStatusRules, validate, ctrl.updateStatus);

module.exports = router;