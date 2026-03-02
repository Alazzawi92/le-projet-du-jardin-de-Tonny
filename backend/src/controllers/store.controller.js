const asyncHandler = require('../utils/asyncHandler');
const storeService = require('../services/store.service');

/**
 * GET /api/store/me/catalog
 */
const getMyCatalog = asyncHandler(async (req, res) => {
  const catalog = await storeService.getMyCatalog(req.user.storeId);

  res.status(200).json({
    success: true,
    message: 'Catalogue du magasin',
    data: catalog,
  });
});

/**
 * POST /api/store/me/stocks
 */
const upsertMyStocks = asyncHandler(async (req, res) => {
  const stocks = await storeService.upsertMyStocks(req.user.storeId, req.body);

  res.status(200).json({
    success: true,
    message: 'Stocks journaliers enregistrés',
    data: stocks,
  });
});

/**
 * GET /api/store/me/stocks?date=YYYY-MM-DD
 */
const getMyStocksByDate = asyncHandler(async (req, res) => {
  const stocks = await storeService.getMyStocksByDate(req.user.storeId, req.query.date);

  res.status(200).json({
    success: true,
    message: 'Stocks du magasin pour la date demandée',
    data: stocks,
  });
});

module.exports = {
  getMyCatalog,
  upsertMyStocks,
  getMyStocksByDate,
};
