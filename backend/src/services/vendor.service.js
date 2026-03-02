const AppError = require('../utils/AppError');
const vendorRepo = require('../repositories/vendor.repo');

const listProducts = async () => vendorRepo.listActiveProducts();

const listStores = async () => vendorRepo.listActiveStores();

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const getStoreCatalog = async (storeIdParam) => {
  const storeId = Number(storeIdParam);

  if (Number.isNaN(storeId) || storeId <= 0) {
    throw new AppError('storeId invalide', 400);
  }

  const store = await vendorRepo.findStoreById(storeId);
  if (!store) {
    throw new AppError('Magasin introuvable', 404);
  }

  if (!store.active) {
    throw new AppError('Magasin inactif', 400);
  }

  return vendorRepo.getStoreCatalog(storeId);
};

const getStoreStocks = async (storeIdParam, dateParam) => {
  const storeId = Number(storeIdParam);

  if (Number.isNaN(storeId) || storeId <= 0) {
    throw new AppError('storeId invalide', 400);
  }

  const store = await vendorRepo.findStoreById(storeId);
  if (!store) {
    throw new AppError('Magasin introuvable', 404);
  }

  if (Number(store.active) !== 1) {
    throw new AppError('Magasin inactif', 400);
  }

  const normalizedDate = dateParam ? String(dateParam).trim() : undefined;
  if (normalizedDate && !DATE_REGEX.test(normalizedDate)) {
    throw new AppError('date invalide (format attendu YYYY-MM-DD)', 400);
  }

  return vendorRepo.getStoreStocks(storeId, normalizedDate);
};

/**
 * Accepte 2 formats de payload:
 * - { items: [...] }
 * - [...]
 */
const normalizeCatalogItems = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (payload && Array.isArray(payload.items)) {
    return payload.items;
  }

  throw new AppError('Body invalide: attendu items[] ou tableau direct', 400);
};

/**
 * Valide et met à jour le catalogue d'un magasin via UPSERT.
 */
const upsertStoreCatalog = async (storeIdParam, payload) => {
  const storeId = Number(storeIdParam);

  if (Number.isNaN(storeId) || storeId <= 0) {
    throw new AppError('storeId invalide', 400);
  }

  const catalogItems = normalizeCatalogItems(payload);

  if (!Array.isArray(catalogItems) || catalogItems.length === 0) {
    throw new AppError('items doit être un tableau non vide', 400);
  }

  const store = await vendorRepo.findStoreById(storeId);
  if (!store) {
    throw new AppError('Magasin introuvable', 404);
  }

  if (Number(store.active) !== 1) {
    throw new AppError('Magasin inactif', 400);
  }

  const normalizedItems = catalogItems.map((item, index) => {
    const productId = Number(item.productId);
    const price = Number(item.price);
    const quantity = Number(item.quantity);
    const active = item.active === undefined ? 1 : (Number(item.active) ? 1 : 0);

    if (Number.isNaN(productId) || productId <= 0) {
      throw new AppError(`productId invalide à l'index ${index}`, 400);
    }

    if (item.price === undefined || Number.isNaN(price) || price < 0) {
      throw new AppError(`price obligatoire et >= 0 à l'index ${index}`, 400);
    }

    if (item.quantity === undefined || Number.isNaN(quantity) || quantity < 0) {
      throw new AppError(`quantity obligatoire et >= 0 à l'index ${index}`, 400);
    }

    return {
      productId,
      price,
      quantity,
      active,
    };
  });

  const uniqueProductIds = [...new Set(normalizedItems.map((item) => item.productId))];

  if (uniqueProductIds.length !== normalizedItems.length) {
    throw new AppError('Chaque productId doit être unique dans le body', 400);
  }

  const existingActiveProducts = await vendorRepo.findActiveProductsByIds(uniqueProductIds);
  const existingProductIdSet = new Set(existingActiveProducts.map((product) => Number(product.id)));

  const missingIds = uniqueProductIds.filter((id) => !existingProductIdSet.has(id));
  if (missingIds.length) {
    throw new AppError(`Produit introuvable ou inactif: ${missingIds.join(', ')}`, 400);
  }

  await vendorRepo.upsertStoreCatalog(storeId, normalizedItems);

  return vendorRepo.getStoreCatalog(storeId);
};


module.exports = {
  listProducts,
  listStores,
  getStoreCatalog,
  getStoreStocks,
  upsertStoreCatalog,
};
