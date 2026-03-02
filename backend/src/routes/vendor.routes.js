const express = require('express');

const requireAuth = require('../middlewares/requireAuth');
const requireRole = require('../middlewares/requireRole');
const vendorController = require('../controllers/vendor.controller');

const router = express.Router();

// Toutes les routes vendeur sont protégées.
router.use(requireAuth, requireRole('VENDEUR'));

router.get('/products', vendorController.getProducts);
router.get('/stores', vendorController.getStores);
router.get('/stores/:storeId/catalog', vendorController.getStoreCatalog);
router.get('/stores/:storeId/stocks', vendorController.getStoreStocks);
router.post('/stores/:storeId/catalog', vendorController.upsertCatalog);

module.exports = router;
