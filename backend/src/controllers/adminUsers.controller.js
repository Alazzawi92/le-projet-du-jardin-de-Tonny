const asyncHandler = require('../utils/asyncHandler');
const adminUsersService = require('../services/adminUsers.service');

const listUsers = asyncHandler(async (req, res) => {
  const includeInactive = req.query.includeInactive === '1';

  const users = await adminUsersService.listUsers({ includeInactive });

  res.status(200).json({
    success: true,
    message: 'Liste des utilisateurs',
    data: users,
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await adminUsersService.getUserById(Number(req.params.id));

  res.status(200).json({
    success: true,
    message: 'Détail utilisateur',
    data: user,
  });
});

const createUser = asyncHandler(async (req, res) => {
  const user = await adminUsersService.createUser(req.body);

  res.status(201).json({
    success: true,
    message: 'Utilisateur créé',
    data: user,
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await adminUsersService.updateUser(Number(req.params.id), req.body);

  res.status(200).json({
    success: true,
    message: 'Utilisateur mis à jour',
    data: user,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await adminUsersService.deleteUser(Number(req.params.id));

  res.status(200).json({
    success: true,
    message: 'Utilisateur désactivé',
    data: user,
  });
});

const deleteUserPermanently = asyncHandler(async (req, res) => {
  const result = await adminUsersService.deleteUserPermanently(Number(req.params.id));

  res.status(200).json({
    success: true,
    message: 'Utilisateur supprimé définitivement',
    data: result,
  });
});

module.exports = {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  deleteUserPermanently,
};
