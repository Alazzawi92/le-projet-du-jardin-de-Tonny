const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const env = require('../config/env');
const AppError = require('../utils/AppError');
const userRepo = require('../repositories/user.repo');
const passwordResetRepo = require('../repositories/passwordReset.repo');
const mailService = require('./mail.service');

/**
 * Authentifie un utilisateur via email + mot de passe.
 * Retourne un token JWT + infos utilisateur publiques.
 */
const login = async ({ email, password }) => {
  if (!email || !password) {
    throw new AppError('Email et mot de passe requis', 400);
  }

  const user = await userRepo.findByEmail(email);

  if (!user) {
    throw new AppError('Utilisateur introuvable', 401);
  }

  if (!user.active) {
    throw new AppError('Compte utilisateur inactif', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);

  if (!isPasswordValid) {
    throw new AppError('Identifiants invalides', 401);
  }

  const payload = {
    userId: user.id,
    role: user.role,
    storeId: user.role === 'MAGASIN' ? user.store_id : null,
  };

  const token = jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      storeId: payload.storeId,
    },
  };
};

/**
 * Retourne le profil de l'utilisateur connecté.
 */
const getMe = async (userId) => {
  const user = await userRepo.findById(userId);

  if (!user || !user.active) {
    throw new AppError('Utilisateur introuvable', 404);
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    storeId: user.role === 'MAGASIN' ? user.store_id : null,
  };
};

const forgotPassword = async ({ email }) => {
  if (!email) {
    throw new AppError('Email requis', 400);
  }

  await passwordResetRepo.purgeExpired();

  const user = await userRepo.findByEmail(String(email).trim().toLowerCase());

  if (user && user.active) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + env.passwordReset.expiresMinutes * 60 * 1000);

    await passwordResetRepo.createResetToken({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    const resetUrl = `${env.frontendUrl}/reset-password?token=${rawToken}`;
    await mailService.sendPasswordResetEmail({
      to: user.email,
      resetUrl,
    });
  }

  return {
    message: 'Si un compte existe avec cet email, un lien de réinitialisation a été envoyé.',
  };
};

const resetPassword = async ({ token, password }) => {
  if (!token || !password) {
    throw new AppError('token et password sont requis', 400);
  }

  if (String(password).length < 8) {
    throw new AppError('Le mot de passe doit contenir au moins 8 caractères', 400);
  }

  const tokenHash = crypto.createHash('sha256').update(String(token)).digest('hex');
  const resetRow = await passwordResetRepo.findValidByTokenHash(tokenHash);

  if (!resetRow) {
    throw new AppError('Token invalide ou expiré', 400);
  }

  const user = await userRepo.findById(resetRow.user_id);
  if (!user || !user.active) {
    throw new AppError('Utilisateur introuvable', 404);
  }

  const newPasswordHash = await bcrypt.hash(String(password), env.bcryptSaltRounds);

  await userRepo.updatePasswordHash(user.id, newPasswordHash);
  await passwordResetRepo.markUsedById(resetRow.id);
  await passwordResetRepo.invalidateAllForUser(user.id);

  return {
    message: 'Mot de passe réinitialisé avec succès.',
  };
};

module.exports = {
  login,
  getMe,
  forgotPassword,
  resetPassword,
};
