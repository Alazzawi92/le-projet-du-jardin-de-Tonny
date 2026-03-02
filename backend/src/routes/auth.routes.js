const express = require('express');

const authController = require('../controllers/auth.controller');
const requireAuth = require('../middlewares/requireAuth');

const router = express.Router();

// Connexion utilisateur
router.post('/login', authController.login);

// Forgot / Reset password
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// Profil utilisateur connecté
router.get('/me', requireAuth, authController.me);

module.exports = router;
