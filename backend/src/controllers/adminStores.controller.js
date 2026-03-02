const asyncHandler = require('../utils/asyncHandler');
const adminStoresService = require('../services/adminStores.service');

const listStores = asyncHandler(async (req, res) => {
  const includeInactive = req.query.includeInactive === '1';

  const stores = await adminStoresService.listStores({ includeInactive });

  res.status(200).json({
    success: true,
    message: 'Liste des magasins',
    data: stores,
  });
});

const getStoreById = asyncHandler(async (req, res) => {
  const store = await adminStoresService.getStoreById(Number(req.params.id));

  res.status(200).json({
    success: true,
    message: 'Détail magasin',
    data: store,
  });
});

const createStore = asyncHandler(async (req, res) => {
  const store = await adminStoresService.createStore(req.body);

  res.status(201).json({
    success: true,
    message: 'Magasin créé',
    data: store,
  });
});

const updateStore = asyncHandler(async (req, res) => {
  const store = await adminStoresService.updateStore(Number(req.params.id), req.body);

  res.status(200).json({
    success: true,
    message: 'Magasin mis à jour',
    data: store,
  });
});

const deleteStore = asyncHandler(async (req, res) => {
  const store = await adminStoresService.deleteStore(Number(req.params.id));

  res.status(200).json({
    success: true,
    message: 'Magasin désactivé',
    data: store,
  });
});

const deleteStorePermanently = asyncHandler(async (req, res) => {
  const result = await adminStoresService.deleteStorePermanently(Number(req.params.id));

  res.status(200).json({
    success: true,
    message: 'Magasin supprimé définitivement',
    data: result,
  });
});

const createStoreAccount = asyncHandler(async (req, res) => {
  const user = await adminStoresService.createStoreAccount(Number(req.params.id), req.body);

  res.status(201).json({
    success: true,
    message: 'Compte MAGASIN créé pour ce magasin',
    data: user,
  });
});

module.exports = {
  listStores,
  getStoreById,
  createStore,
  updateStore,
  deleteStore,
  deleteStorePermanently,
  createStoreAccount,
};
