const express = require('express');

const requireAuth = require('../middlewares/requireAuth');
const requireRole = require('../middlewares/requireRole');
const storeController = require('../controllers/store.controller');

const router = express.Router();

// Toutes les routes magasin sont protégées.
router.use(requireAuth, requireRole('MAGASIN'));

// Catalogue du magasin connecté.
router.get('/me/catalog', storeController.getMyCatalog);

// Saisie des stocks du jour (ou date fournie).
router.post('/me/stocks', storeController.upsertMyStocks);

// Consultation des stocks pour une date.
router.get('/me/stocks', storeController.getMyStocksByDate);

module.exports = router;
