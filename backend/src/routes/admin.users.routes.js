const express = require('express');

const requireAuth = require('../middlewares/requireAuth');
const requireRole = require('../middlewares/requireRole');
const adminUsersController = require('../controllers/adminUsers.controller');

const router = express.Router();

// Toutes les routes users admin sont protégées.
router.use(requireAuth, requireRole('ADMIN'));

router.get('/', adminUsersController.listUsers);
router.get('/:id', adminUsersController.getUserById);
router.post('/', adminUsersController.createUser);
router.put('/:id', adminUsersController.updateUser);
router.delete('/:id', adminUsersController.deleteUser);
router.delete('/:id/permanent', adminUsersController.deleteUserPermanently);

module.exports = router;
