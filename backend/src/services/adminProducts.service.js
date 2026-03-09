const AppError = require('../utils/AppError');
const adminProductsRepo = require('../repositories/adminProducts.repo');

const ALLOWED_UNITS = ['kg', 'piece', 'bunch', 'tray'];

const listProducts = async ({ includeInactive = false }) =>
  adminProductsRepo.findAll({ includeInactive });

const getProductById = async (id) => {
  const product = await adminProductsRepo.findById(id);

  if (!product) {
    throw new AppError('Produit introuvable', 404);
  }

  return product;
};

const createProduct = async (payload = {}) => {
  const { name, unit = 'piece', active = 1 } = payload;

  if (!name) {
    throw new AppError('name est requis', 400);
  }

  if (!ALLOWED_UNITS.includes(unit)) {
    throw new AppError('unit invalide (kg, piece, bunch, tray)', 400);
  }

  const existingProduct = await adminProductsRepo.findByName(name);
  if (existingProduct) {
    throw new AppError('Produit déjà existant (name)', 409);
  }

  return adminProductsRepo.create({
    name,
    unit,
    active: Number(active) ? 1 : 0,
  });
};

const updateProduct = async (id, payload = {}) => {
  const currentProduct = await adminProductsRepo.findById(id);
  if (!currentProduct) {
    throw new AppError('Produit introuvable', 404);
  }

  const nextName = payload.name ?? currentProduct.name;
  if (nextName !== currentProduct.name) {
    const existingProduct = await adminProductsRepo.findByName(nextName);
    if (existingProduct && existingProduct.id !== Number(id)) {
      throw new AppError('Produit déjà existant (name)', 409);
    }
  }

  const nextUnit = payload.unit ?? currentProduct.unit;
  if (!ALLOWED_UNITS.includes(nextUnit)) {
    throw new AppError('unit invalide (kg, piece, bunch, tray)', 400);
  }

  const nextActive = payload.active !== undefined ? (Number(payload.active) ? 1 : 0) : currentProduct.active;

  return adminProductsRepo.update(id, {
    name: nextName,
    unit: nextUnit,
    active: nextActive,
  });
};

const deleteProduct = async (id) => {
  const product = await adminProductsRepo.findById(id);
  if (!product) {
    throw new AppError('Produit introuvable', 404);
  }

  const updated = await adminProductsRepo.softDelete(id);
  return updated;
};

const deleteProductPermanently = async (id) => {
  const product = await adminProductsRepo.findById(id);
  if (!product) {
    throw new AppError('Produit introuvable', 404);
  }

  await adminProductsRepo.hardDelete(id);
  return { id };
};

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  deleteProductPermanently,
};
