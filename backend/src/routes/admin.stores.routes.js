const express = require('express');

const requireAuth = require('../middlewares/requireAuth');
const requireRole = require('../middlewares/requireRole');
const adminStoresController = require('../controllers/adminStores.controller');

const router = express.Router();

// Toutes les routes stores admin sont protégées.
router.use(requireAuth, requireRole('ADMIN'));

router.get('/', adminStoresController.listStores);
router.get('/:id', adminStoresController.getStoreById);
router.post('/', adminStoresController.createStore);
router.put('/:id', adminStoresController.updateStore);
router.post('/:id/account', adminStoresController.createStoreAccount);
router.delete('/:id', adminStoresController.deleteStore);
router.delete('/:id/permanent', adminStoresController.deleteStorePermanently);

module.exports = router;
