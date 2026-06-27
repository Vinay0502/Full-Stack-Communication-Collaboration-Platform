const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  signup, login, logout, refreshToken,
  forgotPassword, resetPassword, getMe,
} = require('./authController');
const { authMiddleware } = require('../middleware/auth');
const validate = require('../middleware/validation');
const { authLimiter } = require('../middleware/rateLimit');

// Signup
router.post('/signup',
  authLimiter,
  [
    body('username').trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 chars'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 chars'),
  ],
  validate,
  signup
);

// Login
router.post('/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);

// Logout
router.post('/logout', authMiddleware, logout);

// Refresh token
router.post('/refresh-token', refreshToken);

// Forgot password
router.post('/forgot-password',
  authLimiter,
  [body('email').isEmail().normalizeEmail().withMessage('Valid email required')],
  validate,
  forgotPassword
);

// Reset password
router.post('/reset-password/:token',
  [
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 chars'),
  ],
  validate,
  resetPassword
);

// Get current user
router.get('/me', authMiddleware, getMe);

module.exports = router;
