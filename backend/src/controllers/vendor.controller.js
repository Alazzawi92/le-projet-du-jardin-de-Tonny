const asyncHandler = require('../utils/asyncHandler');
const vendorService = require('../services/vendor.service');

/**
 * GET /api/vendor/products
 */
const getProducts = asyncHandler(async (req, res) => {
  void req;

  const products = await vendorService.listProducts();

  res.status(200).json({
    success: true,
    message: 'Liste des produits actifs',
    data: products,
  });
});

/**
 * GET /api/vendor/stores
 */
const getStores = asyncHandler(async (req, res) => {
  void req;

  const stores = await vendorService.listStores();

  res.status(200).json({
    success: true,
    message: 'Liste des magasins actifs',
    data: stores,
  });
});

/**
 * GET /api/vendor/stores/:storeId/catalog
 */
const getStoreCatalog = asyncHandler(async (req, res) => {
  const catalog = await vendorService.getStoreCatalog(req.params.storeId);

  res.status(200).json({
    success: true,
    message: 'Catalogue du magasin',
    data: catalog,
  });
});

/**
 * GET /api/vendor/stores/:storeId/stocks?date=YYYY-MM-DD
 */
const getStoreStocks = asyncHandler(async (req, res) => {
  const stocks = await vendorService.getStoreStocks(req.params.storeId, req.query.date);

  res.status(200).json({
    success: true,
    message: 'Historique des stocks du magasin',
    data: stocks,
  });
});

/**
 * POST /api/vendor/stores/:storeId/catalog
 */
const upsertCatalog = asyncHandler(async (req, res) => {
  const result = await vendorService.upsertStoreCatalog(req.params.storeId, req.body);

  res.status(200).json({
    success: true,
    message: 'Catalogue magasin mis à jour',
    data: result,
  });
});

module.exports = {
  getProducts,
  getStores,
  getStoreCatalog,
  getStoreStocks,
  upsertCatalog,
};
