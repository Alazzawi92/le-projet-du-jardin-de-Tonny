const asyncHandler = require('../utils/asyncHandler');
const adminProductsService = require('../services/adminProducts.service');

const listProducts = asyncHandler(async (req, res) => {
  const includeInactive = req.query.includeInactive === '1';

  const products = await adminProductsService.listProducts({ includeInactive });

  res.status(200).json({
    success: true,
    message: 'Liste des produits',
    data: products,
  });
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await adminProductsService.getProductById(Number(req.params.id));

  res.status(200).json({
    success: true,
    message: 'Détail produit',
    data: product,
  });
});

const createProduct = asyncHandler(async (req, res) => {
  const product = await adminProductsService.createProduct(req.body);

  res.status(201).json({
    success: true,
    message: 'Produit créé',
    data: product,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await adminProductsService.updateProduct(Number(req.params.id), req.body);

  res.status(200).json({
    success: true,
    message: 'Produit mis à jour',
    data: product,
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await adminProductsService.deleteProduct(Number(req.params.id));

  res.status(200).json({
    success: true,
    message: 'Produit désactivé (soft delete)',
    data: product,
  });
});

const deleteProductPermanently = asyncHandler(async (req, res) => {
  const result = await adminProductsService.deleteProductPermanently(Number(req.params.id));

  res.status(200).json({
    success: true,
    message: 'Produit supprimé définitivement',
    data: result,
  });
});

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  deleteProductPermanently,
};
