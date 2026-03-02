const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');

/**
 * POST /api/auth/login
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const result = await authService.login({
    email,
    password,
  });

  res.status(200).json({
    success: true,
    message: 'Login OK',
    data: result,
  });
});

/**
 * GET /api/auth/me
 */
const me = asyncHandler(async (req, res) => {
  const profile = await authService.getMe(req.user.userId);

  res.status(200).json({
    success: true,
    data: profile,
  });
});

/**
 * POST /api/auth/forgot-password
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword({
    email: req.body?.email,
  });

  res.status(200).json({
    success: true,
    message: result.message,
  });
});

/**
 * POST /api/auth/reset-password
 */
const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword({
    token: req.body?.token,
    password: req.body?.password,
  });

  res.status(200).json({
    success: true,
    message: result.message,
  });
});

module.exports = {
  login,
  me,
  forgotPassword,
  resetPassword,
};
