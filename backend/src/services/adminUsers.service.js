const bcrypt = require('bcrypt');

const AppError = require('../utils/AppError');
const env = require('../config/env');
const adminUsersRepo = require('../repositories/adminUsers.repo');

const ALLOWED_ROLES = ['ADMIN', 'VENDEUR', 'MAGASIN'];

const normalizeNullableStoreId = (storeId) => {
  if (storeId === undefined || storeId === null || storeId === '') {
    return null;
  }

  const value = Number(storeId);
  if (Number.isNaN(value) || value <= 0) {
    return null;
  }

  return value;
};

const listUsers = async ({ includeInactive = false }) =>
  adminUsersRepo.findAll({ includeInactive });

const getUserById = async (id) => {
  const user = await adminUsersRepo.findById(id);

  if (!user) {
    throw new AppError('Utilisateur introuvable', 404);
  }

  return user;
};

const createUser = async (payload = {}) => {
  const {
    name,
    email,
    password,
    role,
    store_id,
    active = 1,
  } = payload;

  if (!name || !email || !password || !role) {
    throw new AppError('name, email, password et role sont requis', 400);
  }

  if (!ALLOWED_ROLES.includes(role)) {
    throw new AppError('Rôle invalide', 400);
  }

  const normalizedStoreId = normalizeNullableStoreId(store_id);
  if (role === 'MAGASIN' && !normalizedStoreId) {
    throw new AppError('store_id obligatoire pour un utilisateur MAGASIN', 400);
  }

  const existingUser = await adminUsersRepo.findByEmail(email);
  if (existingUser) {
    throw new AppError('Email déjà utilisé', 409);
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptSaltRounds);

  return adminUsersRepo.create({
    name,
    email,
    passwordHash,
    role,
    storeId: normalizedStoreId,
    active: Number(active) ? 1 : 0,
  });
};

const updateUser = async (id, payload = {}) => {
  const currentUser = await adminUsersRepo.findById(id);

  if (!currentUser) {
    throw new AppError('Utilisateur introuvable', 404);
  }

  const nextRole = payload.role ?? currentUser.role;
  if (!ALLOWED_ROLES.includes(nextRole)) {
    throw new AppError('Rôle invalide', 400);
  }

  const nextEmail = payload.email ?? currentUser.email;
  if (nextEmail !== currentUser.email) {
    const existingUser = await adminUsersRepo.findByEmail(nextEmail);
    if (existingUser && existingUser.id !== Number(id)) {
      throw new AppError('Email déjà utilisé', 409);
    }
  }

  const nextStoreId =
    payload.store_id !== undefined
      ? normalizeNullableStoreId(payload.store_id)
      : currentUser.store_id;

  if (nextRole === 'MAGASIN' && !nextStoreId) {
    throw new AppError('store_id obligatoire pour un utilisateur MAGASIN', 400);
  }

  let passwordHash;
  if (payload.password) {
    passwordHash = await bcrypt.hash(payload.password, env.bcryptSaltRounds);
  } else {
    const withPassword = await adminUsersRepo.findByEmail(currentUser.email);
    passwordHash = withPassword.password_hash;
  }

  return adminUsersRepo.update(id, {
    name: payload.name ?? currentUser.name,
    email: nextEmail,
    passwordHash,
    role: nextRole,
    storeId: nextStoreId,
    active: payload.active !== undefined ? (Number(payload.active) ? 1 : 0) : currentUser.active,
  });
};

const deleteUser = async (id) => {
  const user = await adminUsersRepo.findById(id);
  if (!user) {
    throw new AppError('Utilisateur introuvable', 404);
  }

  const updated = await adminUsersRepo.softDelete(id);

  return updated;
};

const deleteUserPermanently = async (id) => {
  const user = await adminUsersRepo.findById(id);
  if (!user) {
    throw new AppError('Utilisateur introuvable', 404);
  }

  await adminUsersRepo.hardDelete(id);

  return { id };
};

module.exports = {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  deleteUserPermanently,
};
