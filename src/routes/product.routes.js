const { Router } = require('express');
const ctrl = require('../controllers/product.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const {
  createProductRules,
  updateProductRules,
  listProductRules,
  idParamRules,
  validate,
} = require('../validators');

const router = Router();

router.get('/', listProductRules, validate, ctrl.list);
router.get('/:id', idParamRules, validate, ctrl.getOne);

router.post('/', authenticate, authorize('admin'), createProductRules, validate, ctrl.create);
router.patch('/:id', authenticate, authorize('admin'), idParamRules, updateProductRules, validate, ctrl.update);
router.delete('/:id', authenticate, authorize('admin'), idParamRules, validate, ctrl.remove);

module.exports = router;