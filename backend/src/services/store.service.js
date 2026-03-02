const AppError = require('../utils/AppError');
const storeRepo = require('../repositories/store.repo');

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Vérifie et normalise le storeId issu du JWT.
 */
const getStoreIdFromJwt = (jwtStoreId) => {
  const storeId = Number(jwtStoreId);

  if (Number.isNaN(storeId) || storeId <= 0) {
    throw new AppError('Compte MAGASIN mal configuré: storeId manquant', 400);
  }

  return storeId;
};

const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Normalise le body pour accepter:
 * - { date, items: [...] }
 * - [ ... ]
 */
const normalizeStocksPayload = (payload) => {
  if (Array.isArray(payload)) {
    return {
      date: undefined,
      items: payload,
    };
  }

  if (payload && Array.isArray(payload.items)) {
    return {
      date: payload.date,
      items: payload.items,
    };
  }

  throw new AppError('Body invalide: attendu { date, items } ou tableau direct', 400);
};

const getMyCatalog = async (jwtStoreId) => {
  const storeId = getStoreIdFromJwt(jwtStoreId);

  const store = await storeRepo.findStoreById(storeId);
  if (!store) {
    throw new AppError('Magasin introuvable', 404);
  }

  if (!store.active) {
    throw new AppError('Magasin inactif', 403);
  }

  return storeRepo.getCatalogByStoreId(storeId);
};

const upsertMyStocks = async (jwtStoreId, payload) => {
  const storeId = getStoreIdFromJwt(jwtStoreId);

  const store = await storeRepo.findStoreById(storeId);
  if (!store) {
    throw new AppError('Magasin introuvable', 404);
  }

  if (!store.active) {
    throw new AppError('Magasin inactif', 403);
  }

  const normalizedPayload = normalizeStocksPayload(payload);
  const normalizedDate = String(normalizedPayload.date || getTodayDateString()).trim();

  if (!DATE_REGEX.test(normalizedDate)) {
    throw new AppError('date invalide (format attendu YYYY-MM-DD)', 400);
  }

  if (!Array.isArray(normalizedPayload.items) || normalizedPayload.items.length === 0) {
    throw new AppError('items doit être un tableau non vide', 400);
  }

  const normalizedItems = normalizedPayload.items.map((item, index) => {
    const productId = Number(item.productId);
    const quantity = Number(item.quantity);

    if (Number.isNaN(productId) || productId <= 0) {
      throw new AppError(`productId invalide à l'index ${index}`, 400);
    }

    if (Number.isNaN(quantity) || quantity < 0) {
      throw new AppError(`quantity invalide à l'index ${index} (>= 0 attendu)`, 400);
    }

    return {
      productId,
      date: normalizedDate,
      quantity,
    };
  });

  // Empêche les doublons productId dans le body.
  const uniqueProductIds = [...new Set(normalizedItems.map((item) => item.productId))];
  if (uniqueProductIds.length !== normalizedItems.length) {
    throw new AppError('Chaque productId doit être unique dans items', 400);
  }

  // Tous les produits doivent être présents dans le catalogue actif du magasin.
  const activeCatalogProducts = await storeRepo.findActiveCatalogProductsByIds(storeId, uniqueProductIds);
  const allowedProductIds = new Set(activeCatalogProducts.map((row) => Number(row.product_id)));

  const forbiddenProducts = uniqueProductIds.filter((id) => !allowedProductIds.has(id));
  if (forbiddenProducts.length) {
    throw new AppError(
      `Stocks refusés: produits absents du catalogue actif du magasin (${forbiddenProducts.join(', ')})`,
      400
    );
  }

  await storeRepo.upsertDailyStocks(storeId, normalizedItems);

  return storeRepo.getStocksByStoreAndDate(storeId, normalizedDate);
};

const getMyStocksByDate = async (jwtStoreId, date) => {
  const storeId = getStoreIdFromJwt(jwtStoreId);
  const normalizedDate = String(date || '').trim();

  const store = await storeRepo.findStoreById(storeId);
  if (!store) {
    throw new AppError('Magasin introuvable', 404);
  }

  if (!store.active) {
    throw new AppError('Magasin inactif', 403);
  }

  if (!DATE_REGEX.test(normalizedDate)) {
    throw new AppError('Paramètre date obligatoire au format YYYY-MM-DD', 400);
  }

  return storeRepo.getStocksByStoreAndDate(storeId, normalizedDate);
};

module.exports = {
  getMyCatalog,
  upsertMyStocks,
  getMyStocksByDate,
};
