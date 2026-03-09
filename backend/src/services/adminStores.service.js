const AppError = require('../utils/AppError');
const adminStoresRepo = require('../repositories/adminStores.repo');
const adminUsersService = require('./adminUsers.service');

const listStores = async ({ includeInactive = false }) =>
  adminStoresRepo.findAll({ includeInactive });

const getStoreById = async (id) => {
  const store = await adminStoresRepo.findById(id);

  if (!store) {
    throw new AppError('Magasin introuvable', 404);
  }

  return store;
};

const createStore = async (payload = {}) => {
  const { name, city, active = 1 } = payload;

  if (!name || !city) {
    throw new AppError('name et city sont requis', 400);
  }

  const existingStore = await adminStoresRepo.findByNameCity(name, city);
  if (existingStore) {
    throw new AppError('Magasin déjà existant (name + city)', 409);
  }

  return adminStoresRepo.create({
    name,
    city,
    active: Number(active) ? 1 : 0,
  });
};

const updateStore = async (id, payload = {}) => {
  const currentStore = await adminStoresRepo.findById(id);
  if (!currentStore) {
    throw new AppError('Magasin introuvable', 404);
  }

  const nextName = payload.name ?? currentStore.name;
  const nextCity = payload.city ?? currentStore.city;

  if (nextName !== currentStore.name || nextCity !== currentStore.city) {
    const existingStore = await adminStoresRepo.findByNameCity(nextName, nextCity);
    if (existingStore && existingStore.id !== Number(id)) {
      throw new AppError('Magasin déjà existant (name + city)', 409);
    }
  }

  return adminStoresRepo.update(id, {
    name: nextName,
    city: nextCity,
    active: payload.active !== undefined ? (Number(payload.active) ? 1 : 0) : currentStore.active,
  });
};

const deleteStore = async (id) => {
  const store = await adminStoresRepo.findById(id);
  if (!store) {
    throw new AppError('Magasin introuvable', 404);
  }

  const updated = await adminStoresRepo.softDelete(id);

  return updated;
};

const deleteStorePermanently = async (id) => {
  const store = await adminStoresRepo.findById(id);
  if (!store) {
    throw new AppError('Magasin introuvable', 404);
  }

  await adminStoresRepo.hardDelete(id);

  return { id };
};

const createStoreAccount = async (id, payload = {}) => {
  const store = await adminStoresRepo.findById(id);
  if (!store) {
    throw new AppError('Magasin introuvable', 404);
  }

  const existingAccount = await adminStoresRepo.findMagasinAccountByStoreId(id);
  if (existingAccount) {
    throw new AppError('Ce magasin a déjà un compte MAGASIN', 409);
  }

  const normalizedName = String(payload.name || `Magasin ${store.name} #${id}`).trim();
  const normalizedEmail = String(payload.email || `magasin${id}@tonny.com`).trim().toLowerCase();
  const normalizedPassword = String(payload.password || 'Magasin123').trim();

  if (!normalizedEmail || !normalizedPassword || !normalizedName) {
    throw new AppError('name, email et password sont requis', 400);
  }

  const user = await adminUsersService.createUser({
    name: normalizedName,
    email: normalizedEmail,
    password: normalizedPassword,
    role: 'MAGASIN',
    store_id: id,
    active: 1,
  });

  return user;
};

module.exports = {
  listStores,
  getStoreById,
  createStore,
  updateStore,
  deleteStore,
  deleteStorePermanently,
  createStoreAccount,
};
