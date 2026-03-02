const express = require('express');

const requireAuth = require('../middlewares/requireAuth');
const requireRole = require('../middlewares/requireRole');
const adminProductsController = require('../controllers/adminProducts.controller');

const router = express.Router();

// Toutes les routes products admin sont protégées.
router.use(requireAuth, requireRole('ADMIN'));

router.get('/', adminProductsController.listProducts);
router.get('/:id', adminProductsController.getProductById);
router.post('/', adminProductsController.createProduct);
router.put('/:id', adminProductsController.updateProduct);
router.delete('/:id', adminProductsController.deleteProduct);
router.delete('/:id/permanent', adminProductsController.deleteProductPermanently);

module.exports = router;
